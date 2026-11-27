// =============================================================================
// AMF Bowling — ESP32 F-Box Firmware v6.5.2-fixed
// Board: ESP32_Relay_X4, Active HIGH
// =============================================================================
// v6.5.2 changes (over v6.5.1):
//   FIX: Отключено авто-включение PWR при срабатывании датчиков (EMI от автомата)
//   FIX: Добавлен фильтр глитчей (MIN_SIGNAL_DURATION_US) в ISR
//   FIX: Исправлена полярность BD2 в GET_PINS и Heartbeat (используется _polBD2)
// =============================================================================
#include <WiFi.h>
#include <WiFiUdp.h>
#include <ArduinoOTA.h>
#include <WebSocketsServer.h>
#include <WebServer.h>
#include <esp_task_wdt.h>
#include <Preferences.h>
#include <ESPmDNS.h>
#include <WiFiManager.h>
#include "secrets.h"
#include "config.h"

// v6.5.0: forward declarations для polarity блока
extern Preferences prefs;
void isrBD1(); void isrBD2(); void isrFOL(); void isr2ND();

// ─── v6.5.2: Glitch filter constant ───
// Минимальная длительность легитимного сигнала от оптопары (мкс).
// Шар катится медленно, сигнал длится десятки-сотни мс. Искра/помеха — микросекунды.
#define MIN_SIGNAL_DURATION_US 500 

// ─── v6.5.0: runtime polarity (NVS) ───
int _polBD1 = PIN_BD_ACTIVE_LEVEL;
int _polBD2 = PIN_BD_ACTIVE_LEVEL;
int _polFOL = PIN_FOL_ACTIVE_LEVEL;
int _pol2ND = PIN_FOL_ACTIVE_LEVEL;
uint32_t _lastPolLog = 0;

inline int _activeLevelFor(int pin) {
    if (pin == PIN_BD1) return _polBD1;
    if (pin == PIN_BD2) return _polBD2;
    if (pin == PIN_FOL) return _polFOL;
    if (pin == PIN_2ND) return _pol2ND;
    return HIGH;
}

inline int _levelFromStr(const char* s) {
    if (!s) return -1;
    if (strcasecmp(s, "high") == 0) return HIGH;
    if (strcasecmp(s, "low") == 0) return LOW;
    return -1;
}

void _persistPolarity() {
    prefs.begin("bowsys", false);
    prefs.putInt("pol_bd1", _polBD1);
    prefs.putInt("pol_bd2", _polBD2);
    prefs.putInt("pol_fol", _polFOL);
    prefs.putInt("pol_2nd", _pol2ND);
    prefs.end();
}

void _loadPolarity() {
    prefs.begin("bowsys", true);
    _polBD1 = prefs.getInt("pol_bd1", PIN_BD_ACTIVE_LEVEL);
    _polBD2 = prefs.getInt("pol_bd2", PIN_BD_ACTIVE_LEVEL);
    _polFOL = prefs.getInt("pol_fol", PIN_FOL_ACTIVE_LEVEL);
    _pol2ND = prefs.getInt("pol_2nd", PIN_FOL_ACTIVE_LEVEL);
    prefs.end();
    Serial.printf("[POLARITY] loaded: bd1=%d bd2=%d fol=%d 2nd=%d\n",
                  _polBD1, _polBD2, _polFOL, _pol2ND);
}

void _reattachInterrupts(bool first_time = false) {
    if (!first_time) {
        detachInterrupt(digitalPinToInterrupt(PIN_BD1));
        detachInterrupt(digitalPinToInterrupt(PIN_BD2));
#if PIN_FOL >= 0
        detachInterrupt(digitalPinToInterrupt(PIN_FOL));
#endif
        detachInterrupt(digitalPinToInterrupt(PIN_2ND));
    }
    int modeBD = (_polBD1 == HIGH) ? RISING : FALLING;
    int modeFOL = (_polFOL == HIGH) ? RISING : FALLING;
    attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, modeBD);
    attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, modeBD);
#if PIN_FOL >= 0
    attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, modeFOL);
#endif
    attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, modeFOL);
}

// ---- Relay arrays (PWR/CYC/1_2 — LAMP managed separately) ----
const uint8_t relayPins[3] = { PIN_PWR, PIN_CYC, PIN_1_2 };
const char* relayNames[3]  = { "PWR", "CYC", "1_2" };

// ---- Global state ----
char laneIdBuf[24] = LANE_ID_DEFAULT;
char deviceIdBuf[17] = DEVICE_ID_DEFAULT;
Preferences prefs;
String server_ip = "";
bool serverConfigured = false;
bool staticIPConfigured = false;
IPAddress staticIP, gateway, subnet;
unsigned long lastBlink = 0;
char otaHost[32] = "amf-fbox";
bool ledState = false;
bool _wasSleeping = false;
volatile uint32_t _foulCycAt = 0;
volatile uint32_t _foulMaskUntil = 0;
volatile uint32_t _inputMaskUntil = 0;
bool _bdFaultActive = false;
bool _folStuckReported = false;
uint32_t _folStuckSince = 0;
uint32_t _idleTimeoutMs = PWR_TIMEOUT_MS;
uint32_t _bd2WaitMs      = SAFE_BD2_WAIT_MS;
uint32_t _safetyToPinsMs = SAFE_TO_PINS_MS;
uint32_t _postImpactMs   = POST_IMPACT_MS;
uint32_t _foulLockMs     = FOUL_CYC_LOCK_MS;
uint32_t _safeGuardMs    = SAFE_GUARD_MS;

// v6.1.7: отложенный ребут (вместо delay() в обработчиках)
bool     _rebootPending = false;
uint32_t _rebootAt      = 0;

// v6.1.7: счётчик выброшенных UDP-пакетов (телеметрия в HB)
uint32_t _udpDropped    = 0;

struct RelayState { bool on; uint32_t offAt; };
RelayState relays[3] = { {false,0},{false,0},{false,0} };

struct SeqState {
    bool     active;
    uint8_t  stage;
    uint8_t  pinA, pinB;
    uint32_t durA, durB, gap;
    uint32_t at;
};
SeqState _seq = { false, 0, 0, 0, 0, 0, 0, 0 };

static uint32_t _lastDiscoveryMs = 0;

volatile bool flagBD1 = false;
volatile bool flagBD2 = false;
volatile bool flagFOL = false;
volatile bool flag2ND = false;
volatile uint32_t lastBD1Trig = 0;
volatile uint32_t lastBD2Trig = 0;
volatile uint32_t lastFOLTrig = 0;
volatile uint32_t last2NDTrig = 0;

// v6.5.2: timestamps for glitch filtering in ISR
volatile uint32_t lastBD1Micros = 0;
volatile uint32_t lastBD2Micros = 0;
volatile uint32_t lastFOLMicros = 0;
volatile uint32_t last2NDMicros = 0;

struct InputState { bool bd1; bool bd2; bool fol; bool twond; };
InputState inputs = { false, false, false, false };

enum ShotState { SHOT_IDLE, SHOT_BD2_WIN, SHOT_TIMING, SHOT_READY };
ShotState shotState = SHOT_IDLE;

struct ShotInfo {
    uint32_t bd1At, bd2At, t12Ms, speedCms, toPinsMs, snapshotAt;
} shot = { 0, 0, 0, 0, 0, 0 };
uint32_t shotReadyAt = 0;

struct UdpMsg { char text[96]; };
UdpMsg udpQ[UDP_QUEUE_MAX];
size_t udpQHead = 0, udpQCount = 0;
bool wifiReady = false;
unsigned long lastActivityMs = 0;
unsigned long lastHeartbeatMs = 0;
unsigned long lastStatusBroadcast = 0;

WiFiUDP udp;
WiFiUDP udpCmd;
WebSocketsServer ws(WS_PORT);
WebServer http(HTTP_PORT);

// ---------- Forward decls ----------
void broadcastRelayState(uint8_t idx);
void broadcastInput(const char* name, bool state);
void broadcastShot();
void broadcastUdp(const char* packet);
void loadServerIP();
void loadStaticIP();
void loadLaneId();
void loadDeviceId();
void saveServerIP(const String& ip);
void saveStaticIP(const String& ip, const String& gw, const String& sn);
void saveDeviceId(const char* id);
void handleServerCommand(const char* cmd, IPAddress remote_ip, uint16_t remote_port);
void sendPongTo(IPAddress ip, uint16_t port);
void sendServerSetTo(IPAddress ip, uint16_t port);
void sendUdpQuiet(const char* s);
void sendUdpNow(const char* s);
void queueUdp(const char* s);
void buildStatusJson(char* buf, size_t sz);
void broadcastStatus();
bool startSequence(uint8_t pinA, uint32_t durA, uint32_t gap,
                   uint8_t pinB, uint32_t durB);
bool pinWrite(uint8_t pin, bool on);
bool relaySet(uint8_t idx, bool on, uint32_t durMs);
void scheduleReboot(uint32_t in_ms);
bool startMod12(uint32_t durMs);

// ---------- ISR (v6.5.2: Glitch Filter Added) ----------
void IRAM_ATTR isrBD1() {
    uint32_t nowMs = millis();
    if (nowMs < _inputMaskUntil) return;
    
    // Debounce check
    if (nowMs - lastBD1Trig <= DEBOUNCE_BD_MS) return;
    
    // v6.5.2: Glitch filter - ignore pulses shorter than MIN_SIGNAL_DURATION_US
    uint32_t nowUs = micros();
    if (nowUs - lastBD1Micros < MIN_SIGNAL_DURATION_US) return;
    
    // Verify level is still active (optional safety, prevents edge-trigger noise)
    if (digitalRead(PIN_BD1) != _polBD1) return;

    lastBD1Micros = nowUs;
    lastBD1Trig = nowMs;
    flagBD1 = true; 
}

void IRAM_ATTR isrBD2() {
    uint32_t nowMs = millis();
    if (nowMs < _inputMaskUntil) return;
    
    if (nowMs - lastBD2Trig <= DEBOUNCE_BD_MS) return;
    
    // v6.5.2: Glitch filter
    uint32_t nowUs = micros();
    if (nowUs - lastBD2Micros < MIN_SIGNAL_DURATION_US) return;
    
    if (digitalRead(PIN_BD2) != _polBD2) return;

    lastBD2Micros = nowUs;
    lastBD2Trig = nowMs;
    flagBD2 = true; 
}

void IRAM_ATTR isrFOL() {
    uint32_t nowMs = millis();
    if (nowMs < _foulMaskUntil) return;
    
    if (nowMs - lastFOLTrig <= DEBOUNCE_FOL_MS) return;

    // v6.5.2: Glitch filter
    uint32_t nowUs = micros();
    if (nowUs - lastFOLMicros < MIN_SIGNAL_DURATION_US) return;

    if (digitalRead(PIN_FOL) != _polFOL) return;

    lastFOLMicros = nowUs;
    lastFOLTrig = nowMs;
    flagFOL = true; 
}

void IRAM_ATTR isr2ND() {
    uint32_t nowMs = millis();
    if (nowMs < _inputMaskUntil) return;
    
    if (nowMs - last2NDTrig <= DEBOUNCE_2ND_MS) return;

    // v6.5.2: Glitch filter
    uint32_t nowUs = micros();
    if (nowUs - last2NDMicros < MIN_SIGNAL_DURATION_US) return;

    if (digitalRead(PIN_2ND) != _pol2ND) return;

    last2NDMicros = nowUs;
    last2NDTrig = nowMs;
    flag2ND = true; 
}

// ---------- Deferred reboot ----------
void scheduleReboot(uint32_t in_ms) {
    if (_rebootPending) return;
    _rebootPending = true;
    _rebootAt = millis() + in_ms;
    Serial.printf("[BOOT] reboot scheduled in %lums\n", (unsigned long)in_ms);
}

// ---------- NVS ----------
void loadServerIP() {
    prefs.begin("config", true);
    server_ip = prefs.getString("server_ip", "");
    prefs.end();
    serverConfigured = (server_ip.length() > 0);
    Serial.printf("[NVS] server_ip = %s\n", serverConfigured ? server_ip.c_str() : "(empty)");
}

void loadStaticIP() {
    prefs.begin("config", true);
    String ipStr = prefs.getString("static_ip", "");
    String gwStr = prefs.getString("gateway", "");
    String snStr = prefs.getString("subnet", "");
    prefs.end();
    if (ipStr.length() && gwStr.length() && snStr.length()) {
        staticIP.fromString(ipStr);
        gateway.fromString(gwStr);
        subnet.fromString(snStr);
        staticIPConfigured = true;
        Serial.printf("[NVS] static: %s / GW %s / SN %s\n",
                      ipStr.c_str(), gwStr.c_str(), snStr.c_str());
    } else {
        staticIPConfigured = false;
        Serial.println("[NVS] static IP: not set (DHCP)");
    }
}

void loadLaneId() {
    prefs.begin("config", true);
    String stored = prefs.getString("lane_id", "");
    prefs.end();
    if (stored.length() > 0 && stored.length() < sizeof(laneIdBuf)) {
        snprintf(laneIdBuf, sizeof(laneIdBuf), "%s", stored.c_str());
        Serial.printf("[NVS] lane_id = %s\n", laneIdBuf);
    } else {
        Serial.printf("[NVS] lane_id = %s (default)\n", laneIdBuf);
    }
}

void loadDeviceId() {
    prefs.begin("config", true);
    String stored = prefs.getString("device_id", "");
    prefs.end();
    if (stored.length() > 0 && stored.length() < sizeof(deviceIdBuf)) {
        snprintf(deviceIdBuf, sizeof(deviceIdBuf), "%s", stored.c_str());
        Serial.printf("[NVS] device_id = %s\n", deviceIdBuf);
    } else {
        if (DEVICE_ID_DEFAULT[0]) {
            snprintf(deviceIdBuf, sizeof(deviceIdBuf), "%s", DEVICE_ID_DEFAULT);
            Serial.printf("[NVS] device_id = %s (default)\n", deviceIdBuf);
        } else {
            Serial.println("[NVS] device_id = (empty, set via UI)");
        }
    }
}

void saveDeviceId(const char* id) {
    prefs.begin("config", false);
    if (id && id[0]) prefs.putString("device_id", id);
    else prefs.remove("device_id");
    prefs.end();
}

void saveServerIP(const String & ip) {
    prefs.begin("config", false);
    prefs.putString("server_ip", ip);
    prefs.end();
    server_ip = ip;
    serverConfigured = (ip.length() > 0);
}

void saveStaticIP(const String & ip, const String & gw, const String & sn) {
    prefs.begin("config", false);
    prefs.putString("static_ip", ip);
    prefs.putString("gateway", gw);
    prefs.putString("subnet", sn);
    prefs.end();
}

// ---------- UDP ----------
void sendUdpQuiet(const char* s) {
    if (!serverConfigured) return;
    udp.beginPacket(server_ip.c_str(), UDP_PC_PORT);
    udp.write((const uint8_t*)s, strlen(s));
    udp.endPacket();
}

void sendUdpNow(const char* s) {
    if (!serverConfigured) return;
    udp.beginPacket(server_ip.c_str(), UDP_PC_PORT);
    udp.write((const uint8_t*)s, strlen(s));
    udp.endPacket();
    Serial.printf("[UDP→] %s\n", s);
    broadcastUdp(s);
}

void queueUdp(const char* s) {
    if (wifiReady && serverConfigured) { sendUdpNow(s); return; }
    if (udpQCount >= UDP_QUEUE_MAX) {
        _udpDropped++;
        Serial.printf("[ERR] UDP queue full (drops=%lu): %s\n",
                      (unsigned long)_udpDropped, s);
        return;
    }
    size_t i = (udpQHead + udpQCount) % UDP_QUEUE_MAX;
    strncpy(udpQ[i].text, s, sizeof(udpQ[i].text)-1);
    udpQ[i].text[sizeof(udpQ[i].text)-1] = 0;
    udpQCount++;
    Serial.printf("[UDP…] queued: %s\n", s);
    broadcastUdp(s);
}

void flushUdpQueue() {
    while (udpQCount > 0 && wifiReady && serverConfigured) {
        sendUdpNow(udpQ[udpQHead].text);
        udpQHead = (udpQHead + 1) % UDP_QUEUE_MAX;
        udpQCount--;
    }
}

void sendPongTo(IPAddress ip, uint16_t port) {
    udpCmd.beginPacket(ip, port);
    udpCmd.write((const uint8_t*)"PONG", 4);
    udpCmd.endPacket();
    Serial.printf("[UDP←] PONG → %s:%u (direct)\n", ip.toString().c_str(), port);
    broadcastUdp("PONG");
}

void sendServerSetTo(IPAddress ip, uint16_t port) {
    udpCmd.beginPacket(ip, port);
    udpCmd.write((const uint8_t*)"SERVER_SET", 10);
    udpCmd.endPacket();
    Serial.printf("[UDP←] SERVER_SET → %s:%u (direct)\n", ip.toString().c_str(), port);
    broadcastUdp("SERVER_SET");
}

// ---------- Relays ----------
int activeRelayCount() {
    int n = 0;
    for (int i = 0; i < 3; i++) if (relays[i].on) n++;
    if (digitalRead(PIN_LAMP) == RELAY_ON_LEVEL) n++;
    return n;
}

bool isRelayOn(uint8_t pin) {
    if (pin == PIN_LAMP) return digitalRead(PIN_LAMP) == RELAY_ON_LEVEL;
    int idx = (pin == PIN_PWR) ? 0 : (pin == PIN_CYC) ? 1 : (pin == PIN_1_2) ? 2 : -1;
    return idx >= 0 && relays[idx].on;
}

bool relaySet(uint8_t idx, bool on, uint32_t durMs) {
    if (on && !relays[idx].on && activeRelayCount() >= MAX_ACTIVE_RELAYS) {
        Serial.printf("[RELAY] REJECT %s→1: %d active (max %d)\n",
                      relayNames[idx], activeRelayCount(), MAX_ACTIVE_RELAYS);
        return false;
    }
    uint32_t _mask = millis() + (on ? FOUL_BLANK_AFTER_ON_MS : FOUL_BLANK_AFTER_OFF_MS);
    if ((int32_t)(_mask - _foulMaskUntil) > 0) _foulMaskUntil = _mask;
    digitalWrite(relayPins[idx], on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
    relays[idx].on = on;
    relays[idx].offAt = (on && durMs > 0) ? (millis() + durMs) : 0;
    Serial.printf("[RELAY] %s → %d%s\n", relayNames[idx], on?1:0, durMs? " (pulse)": "");
    return true;
}

bool pinWrite(uint8_t pin, bool on) {
    if (on && !isRelayOn(pin) && activeRelayCount() >= MAX_ACTIVE_RELAYS) {
        Serial.printf("[RELAY] REJECT pin %u→1: %d active (max %d)\n",
                      pin, activeRelayCount(), MAX_ACTIVE_RELAYS);
        return false;
    }
    uint32_t _mask = millis() + (on ? FOUL_BLANK_AFTER_ON_MS : FOUL_BLANK_AFTER_OFF_MS);
    if ((int32_t)(_mask - _foulMaskUntil) > 0) _foulMaskUntil = _mask;
    digitalWrite(pin, on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
    int idx = (pin == PIN_PWR) ? 0 : (pin == PIN_CYC) ? 1 : (pin == PIN_1_2) ? 2 : -1;
    if (idx >= 0) {
        relays[idx].on    = on;
        relays[idx].offAt = 0;
        broadcastRelayState(idx);
    } else if (pin == PIN_LAMP) {
        Serial.printf("[LAMP] STRIKE → %d\n", on ? 1 : 0);
    }
    return true;
}

bool startSequence(uint8_t pinA, uint32_t durA, uint32_t gap,
                   uint8_t pinB, uint32_t durB) {
    if (_seq.active) {
        Serial.println("[SEQ] busy, ignored");
        return false;
    }
    int n = activeRelayCount();
    if (n >= MAX_ACTIVE_RELAYS) {
        Serial.printf("[SEQ] rejected: %d relays active (max %d)\n", n, MAX_ACTIVE_RELAYS);
        return false;
    }
    uint32_t total_ms = durA + gap + durB + FOUL_BLANK_AFTER_SEQ_MS;
    _foulMaskUntil = millis() + total_ms;
    _seq.pinA = pinA; _seq.durA = durA;
    _seq.pinB = pinB; _seq.durB = durB;
    _seq.gap  = gap;
    _seq.at   = millis();
    _seq.stage = 1;
    _seq.active = true;
    if (!pinWrite(pinA, true)) {
        _seq.active = false;
        _seq.stage = 0;
        Serial.println("[SEQ] abort: pinA rejected");
        return false;
    }
    Serial.printf("[SEQ] A=%u dur=%lu → gap=%lu → B=%u dur=%lu (FOL masked %lums)\n",
                  pinA, (unsigned long)durA, (unsigned long)gap,
                  pinB, (unsigned long)durB, (unsigned long)total_ms);
    return true;
}

void tickSeq() {
    if (!_seq.active) return;
    uint32_t now = millis();
    switch (_seq.stage) {
        case 1:
            if (now - _seq.at >= _seq.durA) {
                pinWrite(_seq.pinA, false);
                _seq.at = now;
                _seq.stage = 2;
            }
            break;
        case 2:
            if (now - _seq.at >= _seq.gap) {
                if (!pinWrite(_seq.pinB, true)) {
                    Serial.println("[SEQ] B-on rejected, aborting");
                    _seq.active = false;
                    _seq.stage = 0;
                    break;
                }
                _seq.at = now;
                _seq.stage = 3;
            }
            break;
        case 3:
            if (now - _seq.at >= _seq.durB) {
                pinWrite(_seq.pinB, false);
                _seq.active = false;
                _seq.stage = 0;
                Serial.println("[SEQ] complete");
            }
            break;
        default:
            _seq.active = false;
            _seq.stage = 0;
            break;
    }
}

bool startHalfCycle(uint32_t halfMs) {
    uint32_t durHalf = halfMs ? halfMs : HALF_CYC_HALF_MS;
    if (durHalf < 100) durHalf = 100;
    if (durHalf > RELAY_MAX_PULSE_MS) durHalf = RELAY_MAX_PULSE_MS;
    return startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, durHalf);
}

uint32_t _lampOffAt = 0;
uint32_t _mod12OffAt = 0;

bool startStrikePulse(uint32_t lampMs) {
    if (_seq.active) {
        Serial.println("[STRIKE_PULSE] rejected: sequence active");
        return false;
    }
    if (!pinWrite(PIN_LAMP, true)) return false;
    uint32_t dur = lampMs ? lampMs : STRIKE_LAMP_MS;
    if (dur < 50) dur = 50;
    if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;
    _lampOffAt = millis() + dur;
    return true;
}

bool startMod12(uint32_t durMs) {
    if (_seq.active) {
        Serial.println("[MOD_1_2] rejected: sequence active");
        return false;
    }
    if (!pinWrite(PIN_1_2, true)) return false;
    uint32_t dur = durMs ? durMs : HALF_CYC_HALF_MS;
    if (dur < 100) dur = 100;
    if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;
    _mod12OffAt = millis() + dur;
    Serial.printf("[MOD_1_2] PIN_1_2 ON for %lums\n", (unsigned long)dur);
    return true;
}

// ---------- Broadcasts ----------
void broadcastRelayState(uint8_t idx) {
    char buf[96];
    snprintf(buf, sizeof(buf), "{\"evt\":\"RELAY_STATE\",\"relay\":\"%s\",\"state\":%u}",
             relayNames[idx], relays[idx].on ? 1u : 0u);
    ws.broadcastTXT(buf);
}

void broadcastInput(const char* name, bool state) {
    char buf[80];
    snprintf(buf, sizeof(buf), "{\"evt\":\"INPUT_STATE\",\"name\":\"%s\",\"state\":%u}",
             name, state ? 1u : 0u);
    ws.broadcastTXT(buf);
}

const char* shotStateStr() {
    switch (shotState) {
        case SHOT_IDLE:    return "IDLE";
        case SHOT_BD2_WIN: return "BD2_WIN";
        case SHOT_TIMING:  return "TIMING";
        case SHOT_READY:   return "SHOT_READY";
    }
    return "?";
}

void broadcastShot() {
    char buf[80];
    snprintf(buf, sizeof(buf), "{\"evt\":\"SHOT_STATE\",\"state\":\"%s\"}", shotStateStr());
    ws.broadcastTXT(buf);
}

void broadcastUdp(const char* packet) {
    char buf[384];
    snprintf(buf, sizeof(buf), "{\"evt\":\"UDP_OUT\",\"packet\":\"%s\"}", packet);
    ws.broadcastTXT(buf);
}

void buildStatusJson(char* buf, size_t sz) {
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    snprintf(buf, sz,
             "{\"evt\":\"STATUS\","
             "\"lane_id\":\"%s\","
             "\"mac\":\"%04X%08X\","
             "\"relays\":{\"PWR\":%u,\"CYC\":%u,\"1_2\":%u},"
             "\"inputs\":{\"BD1\":%u,\"BD2\":%u,\"FOL\":%u,\"2ND\":%u},"
             "\"shot\":\"%s\",\"spd_cms\":%u,\"to_pins\":%u,\"t12\":%u,"
             "\"was_sleeping\":%d,\"half_seq\":%d,\"idle_ms\":%lu,"
             "\"udp_drops\":%lu,"
             "\"uptime\":%lu,\"server\":\"%s\",\"did\":\"%s\",\"ver\":\"%s\"}",
             laneIdBuf,
             (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
             relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
             inputs.bd1?1u:0u, inputs.bd2?1u:0u, inputs.fol?1u:0u, inputs.twond?1u:0u,
             shotStateStr(),
             (unsigned)shot.speedCms, (unsigned)shot.toPinsMs, (unsigned)shot.t12Ms,
             (int)_wasSleeping, (int)_seq.stage, (unsigned long)_idleTimeoutMs,
             (unsigned long)_udpDropped,
             (unsigned long)(millis()/1000), server_ip.c_str(), deviceIdBuf, FW_VERSION);
}

void sendStatusTo(uint8_t num) {
    char buf[640];
    buildStatusJson(buf, sizeof(buf));
    ws.sendTXT(num, buf);
}

void broadcastStatus() {
    if (ws.connectedClients() == 0) return;
    char buf[640];
    buildStatusJson(buf, sizeof(buf));
    ws.broadcastTXT(buf);
}

// ---------- Shot state machine ----------
void markActivity() { lastActivityMs = millis(); }

void onBD1Trip() {
    // v6.5.2: PWR_AUTO_WAKE_ON_SHOT logic REMOVED to prevent EMI triggers
    // Power management should be handled by server or manual control only.
    
    if (shotState != SHOT_IDLE) {
        Serial.printf("[BD1] ignored — shot busy (%s)\n", shotStateStr());
        return;
    }
    shot.bd1At = millis();
    shot.bd2At = shot.t12Ms = shot.speedCms = shot.toPinsMs = shot.snapshotAt = 0;
    shotState = SHOT_BD2_WIN;
    queueUdp("BD1_TRIP");
    broadcastShot();
    markActivity();
    Serial.println("[SHOT] BD1 → BD2 window open");
}

void onBD2Trip() {
    if (shotState == SHOT_IDLE) {
        // v6.5.2: PWR_AUTO_WAKE_ON_SHOT fallback REMOVED
        
        Serial.println("[BD2] fallback: BD1 missed — synthetic shot (speed unknown)");
        _bdFaultActive = true;
        queueUdp("SENSOR_FAULT:sensor=BD1");
        shot.bd1At = millis();
        shot.bd2At = millis();
        shot.t12Ms = 0;
        shot.speedCms = 0;
        shot.toPinsMs = _safetyToPinsMs;
        shot.snapshotAt = millis() + _safetyToPinsMs + _postImpactMs;
        {
            char evt[96];
            snprintf(evt, sizeof(evt), "BD2_TRIP:dt=0:spd=0:to=%u:kmh=0.0", (unsigned)_safetyToPinsMs);
            queueUdp(evt);
        }
        shotState = SHOT_TIMING;
        broadcastShot();
        markActivity();
        return;
    }
    if (shotState != SHOT_BD2_WIN) {
        Serial.printf("[BD2] ignored — state=%s\n", shotStateStr());
        return;
    }
    shot.bd2At = millis();
    shot.t12Ms = shot.bd2At - shot.bd1At;
    bool speedValid = (shot.t12Ms >= MIN_DT_MS && shot.t12Ms <= MAX_DT_MS);
    if (speedValid && _bdFaultActive) {
        _bdFaultActive = false;
        queueUdp("SENSOR_OK");
        Serial.println("[SHOT] sensors OK again — fault cleared");
    }
    if (speedValid) {
        shot.speedCms = (uint32_t)((DIST_BD1_BD2_CM * 1000.0f) / shot.t12Ms);
        shot.toPinsMs = (uint32_t)((DIST_BD2_PINS_CM * 1000.0f) / (float)shot.speedCms);
        if (shot.toPinsMs > MAX_TO_PINS_MS) shot.toPinsMs = MAX_TO_PINS_MS;
    } else {
        shot.speedCms = 0;
        shot.toPinsMs = _safetyToPinsMs;
        Serial.printf("[SHOT] t12=%lums outside [%u..%u] → speed rejected\n",
                      (unsigned long)shot.t12Ms, MIN_DT_MS, MAX_DT_MS);
    }
    shot.snapshotAt = shot.bd2At + shot.toPinsMs + _postImpactMs;
    unsigned long kmh_int  = (shot.speedCms * 36UL) / 1000UL;
    unsigned long kmh_frac = ((shot.speedCms * 36UL) % 1000UL) / 100UL;
    char evt[96];
    snprintf(evt, sizeof(evt), "BD2_TRIP:dt=%lu:spd=%lu:to=%lu:kmh=%lu.%lu",
             (unsigned long)shot.t12Ms,
             (unsigned long)shot.speedCms,
             (unsigned long)shot.toPinsMs,
             kmh_int, kmh_frac);
    queueUdp(evt);
    shotState = SHOT_TIMING;
    broadcastShot();
    markActivity();
    Serial.printf("[SHOT] BD2 → dt=%lums dist=%.0fcm speed=%lu cm/s (%.1f km/h) to_pins=%lums snapshot in %ldms\n",
                  (unsigned long)shot.t12Ms,
                  DIST_BD1_BD2_CM,
                  (unsigned long)shot.speedCms,
                  (float)shot.speedCms * 0.036f,
                  (unsigned long)shot.toPinsMs,
                  (int32_t)(shot.snapshotAt - millis()));
}

void onFOLPulse() {
    Serial.println("[FOL] detected — flag for backend, no cycle");
    queueUdp("FOL_DETECTED");
    _foulCycAt = millis();
    markActivity();
}

void on2NDPulse() {
    queueUdp("2ND_PULSE");
    markActivity();
}

void tickShot() {
    uint32_t now = millis();
    if (shotState == SHOT_TIMING && (int32_t)(now - shot.snapshotAt) >= 0) {
        unsigned long kmh_int  = (shot.speedCms * 36UL) / 1000UL;
        unsigned long kmh_frac = ((shot.speedCms * 36UL) % 1000UL) / 100UL;
        char evt[96];
        snprintf(evt, sizeof(evt), "SHOT_NOW:spd=%lu:to=%lu:kmh=%lu.%lu",
                 (unsigned long)shot.speedCms,
                 (unsigned long)shot.toPinsMs,
                 kmh_int, kmh_frac);
        queueUdp(evt);
        shotState = SHOT_READY;
        shotReadyAt = now;
        broadcastShot();
        markActivity();
        return;
    }
    if (shotState == SHOT_READY && (now - shotReadyAt) > _safeGuardMs) {
        Serial.println("[SHOT] READY timeout — auto-reset to IDLE (guard pulse disabled)");
        shotState = SHOT_IDLE;
        broadcastShot();
        return;
    }
}

// ---------- discovery ----------
void handleDiscovery() {
    if (serverConfigured) return;
    uint32_t now = millis();
    if (_lastDiscoveryMs && (now - _lastDiscoveryMs) < REDISCOVER_INTERVAL_MS) return;
    _lastDiscoveryMs = now;
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    char hello[128];
    snprintf(hello, sizeof(hello),
             "FBOX_HELLO:mac=%04X%08X:lane=%s:ver=%s",
             (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
             laneIdBuf, FW_VERSION);
    udp.beginPacket("255.255.255.255", UDP_PC_PORT);
    udp.write((const uint8_t*)hello, strlen(hello));
    udp.endPacket();
    Serial.printf("[DISCOVERY] → %s\n", hello);
}

// ---------- Server UDP command handler ----------
void handleServerCommand(const char* cmd, IPAddress remote_ip, uint16_t remote_port) {
    if (strncmp(cmd, "SET_IDLE_TIMEOUT:", 17) == 0) {
        long sec = atol(cmd + 17);
        if (sec >= 10 && sec <= 3600) {
            _idleTimeoutMs = (uint32_t)sec * 1000UL;
            prefs.begin("config", false);
            prefs.putUInt("pwr_save_ms", _idleTimeoutMs);
            prefs.end();
            Serial.printf("[SET_IDLE_TIMEOUT] → %lds (saved)\n", sec);
            char evt[48];
            snprintf(evt, sizeof(evt), "IDLE_TIMEOUT_SET:%ld", sec);
            queueUdp(evt);
        } else {
            Serial.printf("[SET_IDLE_TIMEOUT] rejected: %ld (range 10..3600)\n", sec);
        }
        return;
    }
    if (strncmp(cmd, "SET_SERVER:", 11) == 0) {
        String newIpStr = String(cmd + 11);
        newIpStr.trim();
        IPAddress newIp;
        if (!newIp.fromString(newIpStr)) {
            Serial.printf("[SET_SERVER] rejected: invalid IP '%s'\n", newIpStr.c_str());
            return;
        }
        if (!serverConfigured) {
            Serial.println("[SET_SERVER] allowed: fresh board");
        } else if (remote_ip.toString() == server_ip) {
            Serial.printf("[SET_SERVER] allowed: source %s == stored %s\n",
                          remote_ip.toString().c_str(), server_ip.c_str());
        } else {
            Serial.printf("[SET_SERVER] rejected: source %s != stored %s\n",
                          remote_ip.toString().c_str(), server_ip.c_str());
            return;
        }
        saveServerIP(newIpStr);
        Serial.printf("[NVS] server_ip set via UDP → %s, reboot scheduled\n", newIpStr.c_str());
        sendServerSetTo(remote_ip, remote_port);
        scheduleReboot(300);
        return;
    }
    if (strncmp(cmd, "SET_DEVICE_ID:", 14) == 0) {
        const char* id = cmd + 14;
        size_t len = strlen(id);
        if (len > 16) {
            Serial.printf("[SET_DEVICE_ID] rejected: too long (%zu >16)\n", len);
            return;
        }
        bool valid = true;
        for (size_t i = 0; i < len; i++) {
            char c = id[i];
            if (!(isalnum(c) || c == '_' || c == '-')) { valid = false; break; }
        }
        if (!valid) {
            Serial.printf("[SET_DEVICE_ID] rejected: invalid chars '%s'\n", id);
            return;
        }
        saveDeviceId(id);
        snprintf(deviceIdBuf, sizeof(deviceIdBuf), "%s", id);
        Serial.printf("[SET_DEVICE_ID] → '%s' (from %s:%u)\n",
                      deviceIdBuf, remote_ip.toString().c_str(), remote_port);
        char resp[40];
        snprintf(resp, sizeof(resp), "DEVICE_ID_SET:%s", deviceIdBuf);
        udpCmd.beginPacket(remote_ip, remote_port);
        udpCmd.write((const uint8_t*)resp, strlen(resp));
        udpCmd.endPacket();
        Serial.printf("[UDP←] %s → %s:%u (direct)\n",
                      resp, remote_ip.toString().c_str(), remote_port);
        broadcastUdp(resp);
        return;
    }
    if (strncmp(cmd, "SET_LANE:", 9) == 0) {
        String lane = String(cmd + 9);
        lane.trim();
        if (lane.length() == 0 || lane.length() >= (int)sizeof(laneIdBuf)) {
            Serial.printf("[SET_LANE] rejected: bad lane_id '%s'\n", cmd + 9);
            return;
        }
        // Явное отвязывание: не остаёмся в lane1, иначе после unbind
        // устройство снова окажется привязанным к первой дорожке.
        String laneLower = lane;
        laneLower.toLowerCase();
        if (laneLower == "none" || laneLower == "unbound") {
            lane = "unbound";
        }
        for (size_t _i = 0; _i < (size_t)lane.length(); _i++) {
            char _c = lane[_i];
            if (!(isalnum((unsigned char)_c) || _c == ' ' || _c == '-')) {
                Serial.printf("[SET_LANE] rejected: invalid chars '%s'\n", lane.c_str());
                return;
            }
        }
        Serial.printf("[SET_LANE] → '%s' (from %s:%u)\n",
                      lane.c_str(), remote_ip.toString().c_str(), remote_port);
        prefs.begin("config", false);
        prefs.putString("lane_id", lane);
        prefs.end();
        snprintf(laneIdBuf, sizeof(laneIdBuf), "%s", lane.c_str());
        char resp[40];
        snprintf(resp, sizeof(resp), "LANE_SET:%s", laneIdBuf);
        udpCmd.beginPacket(remote_ip, remote_port);
        udpCmd.write((const uint8_t*)resp, strlen(resp));
        udpCmd.endPacket();
        Serial.printf("[UDP←] %s → %s:%u (direct)\n",
                      resp, remote_ip.toString().c_str(), remote_port);
        broadcastUdp(resp);
        return;
    }
    // --- standard commands ---
    char buf[48];
    strncpy(buf, cmd, sizeof(buf)-1);
    buf[sizeof(buf)-1] = 0;
    long param = -1;
    char* colon = strchr(buf, ':');
    if (colon) { *colon = 0; param = strtol(colon + 1, nullptr, 10); }
    Serial.printf("[UDP<-] %s%s%ld (from %s:%u)\n",
                  buf, param >= 0 ? " param=" : "", param,
                  remote_ip.toString().c_str(), remote_port);
    if (strcmp(buf, "POWER_ON") == 0) {
        if (!relaySet(0, true, 0)) {
            Serial.println("[POWER_ON] rejected: relay limit");
            return;
        }
        broadcastRelayState(0);
        markActivity();
        _wasSleeping = false;
        queueUdp("PWR_ON");
    }
    else if (strcmp(buf, "POWER_OFF") == 0) {
        relaySet(0, false, 0);
        broadcastRelayState(0);
        _wasSleeping = false;
        queueUdp("PWR_OFF");
    }
    else if (strcmp(buf, "CYCLE") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) {
            Serial.println("[CYCLE] ignored: foul auto-CYC in last 2s");
            return;
        }
        if (_seq.active) {
            Serial.println("[CYCLE] rejected: sequence active");
            return;
        }
        uint32_t dur = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : DEF_CYC_MS;
        if (!relaySet(1, true, dur)) {
            Serial.println("[CYCLE] rejected: relay limit");
            return;
        }
        broadcastRelayState(1);
        markActivity();
        queueUdp("CYC_PULSE");
        if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); }
    }
    else if (strcmp(buf, "HALF_CYCLE") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) {
            Serial.println("[HALF_CYCLE] ignored: foul auto-CYC in last 2s");
            return;
        }
        uint32_t halfMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
        if (!startHalfCycle(halfMs)) {
            Serial.println("[HALF_CYCLE] rejected: seq busy or relay limit");
            return;
        }
        markActivity();
        queueUdp("HALF_CYCLE_PULSE");
        if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); }
    }
    else if (strcmp(buf, "STRIKE_PULSE") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) {
            Serial.println("[STRIKE_PULSE] ignored: foul auto-CYC in last 2s");
            return;
        }
        uint32_t lampMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
        if (!startStrikePulse(lampMs)) {
            Serial.println("[STRIKE_PULSE] rejected: seq busy or relay limit");
            return;
        }
        markActivity();
        queueUdp("STRIKE_PULSE_SENT");
    }
    else if (strncmp(buf, "SET_POLARITY", 12) == 0) {
        Serial.printf("[POLARITY] cmd: %s\n", cmd);
        const char* _rest = cmd + 12;
        if (*_rest == ':') _rest++;
        int _changed = 0;
        char _tmp[96];
        strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;
        char* _saveptr = nullptr;
        char* _tok = strtok_r(_tmp, ": ", &_saveptr);
        while (_tok) {
            char* _eq = strchr(_tok, '=');
            if (_eq) {
                *_eq = 0;
                const char* _key = _tok;
                const char* _val = _eq + 1;
                int _lv = _levelFromStr(_val);
                if (_lv >= 0) {
                    if (strcasecmp(_key, "bd1") == 0 && _polBD1 != _lv) { _polBD1 = _lv; _changed++; }
                    else if (strcasecmp(_key, "bd2") == 0 && _polBD2 != _lv) { _polBD2 = _lv; _changed++; }
                    else if (strcasecmp(_key, "fol") == 0 && _polFOL != _lv) { _polFOL = _lv; _changed++; }
                    else if (strcasecmp(_key, "2nd") == 0 && _pol2ND != _lv) { _pol2ND = _lv; _changed++; }
                }
            }
            _tok = strtok_r(nullptr, ": ", &_saveptr);
        }
        if (_changed > 0) {
            _persistPolarity();
            _reattachInterrupts();
            Serial.printf("[POLARITY] updated %d fields, persisted\n", _changed);
        } else {
            Serial.println("[POLARITY] no change");
        }
        queueUdp("POLARITY_SET");
        return;
    }
    else if (strncmp(buf, "SET_TIMERS", 10) == 0) {
        Serial.printf("[SET_TIMERS] cmd: %s\n", cmd);
        const char* _rest = cmd + 10;
        if (*_rest == ':') _rest++;
        char _tmp[96];
        strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;
        char* _saveptr = nullptr;
        char* _tok = strtok_r(_tmp, ": ", &_saveptr);
        while (_tok) {
            char* _eq = strchr(_tok, '=');
            if (_eq) {
                *_eq = 0;
                const char* _k = _tok;
                long _v = atol(_eq + 1);
                if (_v > 0 && _v < 60000) {
                    if (strcasecmp(_k, "bd2") == 0)       _bd2WaitMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "safety") == 0) _safetyToPinsMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "post") == 0)   _postImpactMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "foul") == 0)   _foulLockMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "guard") == 0)  _safeGuardMs = (uint32_t)_v;
                }
            }
            _tok = strtok_r(nullptr, ": ", &_saveptr);
        }
        prefs.begin("config", false);
        prefs.putUInt("t_bd2", _bd2WaitMs);
        prefs.putUInt("t_topins", _safetyToPinsMs);
        prefs.putUInt("t_post", _postImpactMs);
        prefs.putUInt("t_foul", _foulLockMs);
        prefs.putUInt("t_guard", _safeGuardMs);
        prefs.end();
        Serial.printf("[SET_TIMERS] applied: bd2=%lu safety=%lu post=%lu foul=%lu guard=%lu\n",
                      (unsigned long)_bd2WaitMs, (unsigned long)_safetyToPinsMs,
                      (unsigned long)_postImpactMs, (unsigned long)_foulLockMs,
                      (unsigned long)_safeGuardMs);
        queueUdp("TIMERS_SET");
        return;
    }
    else if (strcmp(buf, "MOD_1_2") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) {
            Serial.println("[MOD_1_2] ignored: FOL lock active");
            return;
        }
        uint32_t dur = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
        if (!startMod12(dur)) {
            Serial.println("[MOD_1_2] rejected");
            return;
        }
        markActivity();
        queueUdp("MOD_1_2_SENT");
    }
    else if (strcmp(buf, "SHOT_ACK") == 0) {
        if (shotState == SHOT_READY) {
            shotState = SHOT_IDLE;
            broadcastShot();
            queueUdp("SHOT_ACKED");
        }
    }
    else if (strcmp(buf, "RESET") == 0) {
        for (int i = 0; i < 3; i++) { relaySet(i, false, 0); broadcastRelayState(i); }
        pinWrite(PIN_LAMP, false);
        _seq.active = false;
        _seq.stage  = 0;
        queueUdp("RESET_DONE");
        markActivity();
        Serial.println("[RESET] all relays off, sequence idle");
    }
    else if (strcmp(buf, "GET_PINS") == 0) {
        char pkt[256];
        snprintf(pkt, sizeof(pkt),
                 "PINS:bd1=%d:bd2=%d:fol=%d:2nd=%d:pwr=%d:cyc=%d:1_2=%d:lamp=%d:shot=%d:uptime=%lu:ver=%s"
                 ":raw_bd1=%d:raw_bd2=%d:raw_fol=%d:raw_2nd=%d",
                 digitalRead(PIN_BD1) == _polBD1 ? 1 : 0,
                 digitalRead(PIN_BD2) == _polBD2 ? 1 : 0, // v6.5.2 FIX: was hardcoded HIGH
#if PIN_FOL >= 0
                 digitalRead(PIN_FOL) == _polFOL ? 1 : 0,
#else
                 0,
#endif
                 digitalRead(PIN_2ND) == _pol2ND ? 1 : 0,
                 relays[0].on ? 1 : 0,
                 relays[1].on ? 1 : 0,
                 relays[2].on ? 1 : 0,
                 digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,
                 (shotState != SHOT_IDLE) ? 1 : 0,
                 (unsigned long)(millis() / 1000),
                 FW_VERSION,
                 digitalRead(PIN_BD1) ? 1 : 0,
                 digitalRead(PIN_BD2) ? 1 : 0,
#if PIN_FOL >= 0
                 digitalRead(PIN_FOL) ? 1 : 0,
#else
                 0,
#endif
                 digitalRead(PIN_2ND) ? 1 : 0);
        udpCmd.beginPacket(remote_ip, remote_port);
        udpCmd.write((const uint8_t*)pkt, strlen(pkt));
        udpCmd.endPacket();
        Serial.printf("[UDP←] %s → %s:%u (direct)\n",
                      pkt, remote_ip.toString().c_str(), remote_port);
        broadcastUdp(pkt);
    }
    else if (strcmp(buf, "PING") == 0) {
        if (!serverConfigured) {
            bool priv = (remote_ip[0] == 192 && remote_ip[1] == 168) ||
                        (remote_ip[0] == 10) ||
                        (remote_ip[0] == 172 && remote_ip[1] >= 16 && remote_ip[1] <= 31);
            if (priv) {
                char ipStr[16];
                snprintf(ipStr, sizeof(ipStr), "%u.%u.%u.%u",
                         remote_ip[0], remote_ip[1], remote_ip[2], remote_ip[3]);
                saveServerIP(ipStr);
                Serial.printf("[PING] auto-adopt server: %s\n", ipStr);
            }
        }
        sendPongTo(remote_ip, remote_port);
    }
    else {
        Serial.printf("[UDP <-] unknown: %s\n", buf);
    }
}

// ---------- WS helpers ----------
long jsonGetInt(const char* json, const char* key, long fallback) {
    char pat[32]; snprintf(pat, sizeof(pat), "\"%s\"", key);
    const char* p = strstr(json, pat);
    if (!p) return fallback;
    p = strchr(p, ':'); if (!p) return fallback;
    return strtol(p + 1, nullptr, 10);
}

bool jsonHasKey(const char* json, const char* key) {
    char pat[40]; snprintf(pat, sizeof(pat), "\"%s\"", key);
    return strstr(json, pat) != nullptr;
}

void handleWsCmd(uint8_t num, const char* json) {
    if (jsonHasKey(json, "GET_STATUS")) { sendStatusTo(num); return; }
    if (jsonHasKey(json, "PING")) {
        char buf[48];
        snprintf(buf, sizeof(buf), "{\"pong\":%lu}", (unsigned long)millis());
        ws.sendTXT(num, buf); return;
    }
    if (jsonHasKey(json, "RELAY_CTRL")) {
        long relay = jsonGetInt(json, "relay", 0);
        long st    = jsonGetInt(json, "state", -1);
        long dur   = jsonGetInt(json, "duration_ms", 0);
        if (relay < 1 || relay > 3 || (st != 0 && st != 1) || dur < 0 || dur > (long)RELAY_MAX_PULSE_MS) return;
        if (_seq.active && st == 1) {
            Serial.println("[RELAY_CTRL] rejected: sequence active");
            return;
        }
        if (!relaySet(relay-1, st==1, (uint32_t)dur)) {
            Serial.println("[RELAY_CTRL] rejected: relay limit");
            return;
        }
        broadcastRelayState(relay-1);
        markActivity();
    }
}

void onWsEvent(uint8_t num, WStype_t type, uint8_t* payload, size_t len) {
    switch (type) {
        case WStype_CONNECTED:
            Serial.printf("[WS] client %u connected\n", num);
            sendStatusTo(num);
            break;
        case WStype_DISCONNECTED: break;
        case WStype_TEXT: handleWsCmd(num, (const char*)payload); break;
        default: break;
    }
}

// ---------- Wi-Fi ----------
void onWifiEvent(WiFiEvent_t ev) {
    switch (ev) {
        case ARDUINO_EVENT_WIFI_STA_GOT_IP:
            wifiReady = true;
            Serial.print("[WIFI] got IP "); Serial.println(WiFi.localIP());
            flushUdpQueue();
            break;
        case ARDUINO_EVENT_WIFI_STA_DISCONNECTED:
            wifiReady = false;
            WiFi.reconnect();
            break;
        default: break;
    }
}

// ---------- WDT ----------
void initWatchdog() {
#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3
    esp_err_t err = esp_task_wdt_deinit();
    if (err != ESP_OK && err != ESP_ERR_INVALID_STATE) {
        Serial.printf("[WDT] deinit warning: %d\n", (int)err);
    }
    esp_task_wdt_config_t cfg = {
        .timeout_ms     = WDT_TIMEOUT_S * 1000,
        .idle_core_mask = (1 << portNUM_PROCESSORS) - 1,
        .trigger_panic  = true,
    };
    if (esp_task_wdt_init(&cfg) != ESP_OK) Serial.println("[WDT] init failed");
#else
    esp_task_wdt_init(WDT_TIMEOUT_S, true);
#endif
    esp_task_wdt_add(NULL);
}

// =============================================================================
// Config page
// =============================================================================
String htmlEscape(const String & s) {
    String r = s;
    r.replace("&", "&amp;");
    r.replace("<", "&lt;");
    r.replace(">", "&gt;");
    r.replace("\"", "&quot;");
    r.replace("'", "&#39;");
    return r;
}

const char CONFIG_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html><html><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AMF F-Box Setup</title>
<style>
body{font-family:Consolas,monospace;background:#1e1e1e;color:#d4d4d4;margin:20px}
h2{color:#569cd6}h3{color:#4ec9b0;margin-top:24px}label{display:block;margin:10px 0 4px}
input{width:280px;padding:8px;background:#2d2d2d;color:#fff;border:1px solid #444;border-radius:3px}
button{background:#0e639c;color:#fff;border:none;padding:8px 18px;margin-top:12px;
cursor:pointer;font-family:inherit;border-radius:3px}
.msg{margin-top:12px;color:#4ec9b0} .warn{color:#ce9178;font-size:12px}
code{color:#ce9178} table{border-collapse:collapse}
td{padding:3px 10px;font-size:12px}
</style></head><body>
<h2>AMF F-Box v6.5.2 - Configuration</h2>
<h3>Lane</h3>
<form action="/save_lane" method="POST">
<label>Lane ID:</label>
<input type="text" name="lane_id" value="%LANE_ID%" placeholder="lane1" required maxlength="23">
<button type="submit">Save &amp; Reboot</button>
</form>
<h3>Server</h3>
<form action="/save" method="POST">
<label>Server IP:</label>
<input type="text" name="ip" value="%SERVER_IP%" placeholder="192.168.1.100" required>
<button type="submit">Save &amp; Reboot</button>
</form>
<h3>Static IP (optional)</h3>
<form action="/save_static" method="POST">
<label>Board IP:</label> <input type="text" name="static_ip" value="%STATIC_IP%" placeholder="192.168.1.101">
<label>Gateway:</label> <input type="text" name="gateway" value="%GATEWAY%" placeholder="192.168.1.1">
<label>Subnet:</label> <input type="text" name="subnet" value="%SUBNET%" placeholder="255.255.255.0">
<button type="submit">Save &amp; Reboot</button>
</form>
<h3>Signals</h3>
<table>
<tr><td><b>BD1</b></td><td>GPIO16</td><td><b>BD2</b></td><td>GPIO17</td></tr>
<tr><td><b>FOL</b></td><td>GPIO27</td><td><b>2ND</b></td><td>GPIO32</td></tr>
<tr><td><b>PWR</b></td><td>GPIO12</td><td><b>CYC</b></td><td>GPIO13</td></tr>
<tr><td><b>1/2</b></td><td>GPIO14</td><td><b>STRIKE</b></td><td>GPIO15</td></tr>
</table>
<p class="warn">Host: <code>amf-fbox-01.local</code> · UDP cmd :8890 · UDP evt :8888 · WS :81</p>
<p class="msg">%MESSAGE%</p>
</body></html>
)rawliteral";

void handleRoot() {
    String page = FPSTR(CONFIG_HTML);
    page.replace("%LANE_ID%", htmlEscape(String(laneIdBuf)));
    page.replace("%SERVER_IP%", htmlEscape(server_ip));
    prefs.begin("config", true);
    page.replace("%STATIC_IP%", htmlEscape(prefs.getString("static_ip", "")));
    page.replace("%GATEWAY%",   htmlEscape(prefs.getString("gateway", "")));
    page.replace("%SUBNET%",    htmlEscape(prefs.getString("subnet", "")));
    prefs.end();
    page.replace("%MESSAGE%", serverConfigured ? "Server configured." : "Not configured yet.");
    http.send(200, "text/html", page);
}

void handleSaveLane() {
    if (!http.hasArg("lane_id")) { http.send(400, "text/plain", "Missing 'lane_id'"); return; }
    String lane = http.arg("lane_id");
    lane.trim();
    if (lane.length() == 0 || lane.length() >= (int)sizeof(laneIdBuf)) {
        http.send(400, "text/plain", "Bad lane_id");
        return;
    }
    prefs.begin("config", false);
    prefs.putString("lane_id", lane);
    prefs.end();
    http.send(200, "text/html",
              "<html><body style='font-family:monospace;background:#1e1e1e;color:#d4d4d4;padding:20px'>"
              "<h2>Lane ID saved: " + htmlEscape(lane) + "</h2><p>Rebooting...</p></body></html>");
    scheduleReboot(1500);
}

void handleSave() {
    if (!http.hasArg("ip")) { http.send(400, "text/plain", "Missing 'ip'"); return; }
    String newIp = http.arg("ip");
    newIp.trim();
    IPAddress _tmp;
    if (!_tmp.fromString(newIp)) {
        http.send(400, "text/plain", "Invalid IP");
        return;
    }
    saveServerIP(newIp);
    http.send(200, "text/html",
              "<html><body style='font-family:monospace;background:#1e1e1e;color:#d4d4d4;padding:20px'>"
              "<h2>Server IP saved: " + htmlEscape(newIp) + "</h2><p>Rebooting...</p></body></html>");
    scheduleReboot(1500);
}

void handleSaveStatic() {
    String ip = http.hasArg("static_ip") ? http.arg("static_ip") : "";
    String gw = http.hasArg("gateway")   ? http.arg("gateway")   : "";
    String sn = http.hasArg("subnet")    ? http.arg("subnet")    : "";
    saveStaticIP(ip, gw, sn);
    http.send(200, "text/html",
              "<html><body style='font-family:monospace;background:#1e1e1e;color:#d4d4d4;padding:20px'>"
              "<h2>Static IP saved</h2><p>Rebooting...</p></body></html>");
    scheduleReboot(1500);
}

void setupHttpServer() {
    http.on("/", HTTP_GET, handleRoot);
    http.on("/save_lane", HTTP_POST, handleSaveLane);
    http.on("/save", HTTP_POST, handleSave);
    http.on("/save_static", HTTP_POST, handleSaveStatic);
    http.onNotFound([](){ http.send(404, "text/plain", "not found"); });
    http.begin();
    Serial.printf("[HTTP] config UI on :%u\n", HTTP_PORT);
}

// =============================================================================
// setup / loop
// =============================================================================
void setup() {
    Serial.begin(115200);
    delay(200);
    Serial.println();
    Serial.printf("[BOOT] === AMF F-Box v%s ===\n", FW_VERSION);
    {
        uint64_t _m = ESP.getEfuseMac() & 0xFFFFULL;
        snprintf(otaHost, sizeof(otaHost), "amf-fbox-%04X", (unsigned)_m);
        Serial.printf("[BOOT] hostname: %s\n", otaHost);
    }
    Serial.printf("[BOOT] reset_reason: %d\n", (int)esp_reset_reason());
    pinMode(PIN_LED, OUTPUT);
    digitalWrite(PIN_LED, LOW);
    digitalWrite(PIN_LAMP, RELAY_OFF_LEVEL);
    pinMode(PIN_LAMP, OUTPUT);
    for (int i = 0; i < 3; i++) {
        digitalWrite(relayPins[i], RELAY_OFF_LEVEL);
        pinMode(relayPins[i], OUTPUT);
    }
    Serial.println("[BOOT] relays OFF: PWR CYC 1/2 LAMP");
    pinMode(PIN_BD1, INPUT_PULLUP);
    pinMode(PIN_BD2, INPUT_PULLUP);
#if PIN_FOL >= 0
    pinMode(PIN_FOL, INPUT_PULLUP);
#endif
    pinMode(PIN_2ND, INPUT_PULLUP);

    _loadPolarity();
    _reattachInterrupts(true);
    Serial.printf("[BOOT] inputs: BD1=G%d BD2=G%d FOL=%s 2ND=G%d (%s)\n",
                  PIN_BD1, PIN_BD2,
                  (PIN_FOL >= 0 ? String(PIN_FOL).c_str() : "OFF"),
                  PIN_2ND,
                  (PIN_BD_ACTIVE_LEVEL == HIGH ? "active HIGH" : "active LOW"));
    _foulMaskUntil  = millis() + FOUL_BLANK_BOOT_MS;
    _inputMaskUntil = millis() + INPUT_BOOT_BLANK_MS;
    Serial.printf("[BOOT] geometry: BD1→BD2=%.0fcm BD2→Pins=%.0fcm POST_IMPACT=%ums\n",
                  DIST_BD1_BD2_CM, DIST_BD2_PINS_CM, POST_IMPACT_MS);
    Serial.printf("[BOOT] speed window: dt=[%u..%u]ms\n", MIN_DT_MS, MAX_DT_MS);
    Serial.printf("[BOOT] HALF_CYCLE: CYC=%ums gap=%ums 1/2=%ums\n",
                  HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, HALF_CYC_HALF_MS);
    Serial.printf("[BOOT] STRIKE_PULSE: CYC=%ums gap=%ums LAMP=%ums\n",
                  STRIKE_CYC_MS, STRIKE_GAP_MS, STRIKE_LAMP_MS);
    Serial.printf("[BOOT] FOL blanking: on=%ums off=%ums seq=%ums boot=%ums\n",
                  FOUL_BLANK_AFTER_ON_MS, FOUL_BLANK_AFTER_OFF_MS,
                  FOUL_BLANK_AFTER_SEQ_MS, FOUL_BLANK_BOOT_MS);
    Serial.printf("[BOOT] input blank: %ums   max active relays: %d   udp_q_max: %d\n",
                  INPUT_BOOT_BLANK_MS, MAX_ACTIVE_RELAYS, UDP_QUEUE_MAX);
    loadServerIP();
    loadStaticIP();
    loadLaneId();
    loadDeviceId();
    prefs.begin("config", true);
    _idleTimeoutMs = prefs.getUInt("pwr_save_ms", PWR_TIMEOUT_MS);
    prefs.end();
    prefs.begin("config", true);
    _bd2WaitMs      = prefs.getUInt("t_bd2", SAFE_BD2_WAIT_MS);
    _safetyToPinsMs = prefs.getUInt("t_topins", SAFE_TO_PINS_MS);
    _postImpactMs   = prefs.getUInt("t_post", POST_IMPACT_MS);
    _foulLockMs     = prefs.getUInt("t_foul", FOUL_CYC_LOCK_MS);
    _safeGuardMs    = prefs.getUInt("t_guard", SAFE_GUARD_MS);
    prefs.end();
    Serial.printf("[BOOT] timers: bd2=%lums topins=%lums post=%lums foul=%lums guard=%lums\n",
                  (unsigned long)_bd2WaitMs, (unsigned long)_safetyToPinsMs,
                  (unsigned long)_postImpactMs, (unsigned long)_foulLockMs,
                  (unsigned long)_safeGuardMs);
    WiFi.onEvent(onWifiEvent);
    WiFi.mode(WIFI_STA);
    WiFi.setTxPower(WIFI_TX_POWER);
    WiFi.setSleep(false);
    Serial.printf("[WIFI] TX power: %d (=%.2f dBm), sleep: disabled\n",
                  (int)WiFi.getTxPower(), (float)WiFi.getTxPower() * 0.25f);
    WiFi.setHostname(otaHost);
    if (staticIPConfigured) {
        IPAddress dns = gateway;
        if (!WiFi.config(staticIP, gateway, subnet, dns)) {
            Serial.println("[WIFI] WiFi.config() failed → falling back to DHCP");
            staticIPConfigured = false;
        } else {
            Serial.printf("[WIFI] static IP config: %s / GW %s / SN %s / DNS %s\n",
                          staticIP.toString().c_str(),
                          gateway.toString().c_str(),
                          subnet.toString().c_str(),
                          dns.toString().c_str());
        }
    }
    struct WifiCandidate { const char* ssid; const char* pass; };
    WifiCandidate wifiNets[] = {
        { WIFI_SSID, WIFI_PASS },
#ifdef WIFI_SSID_ALT
        { WIFI_SSID_ALT, WIFI_PASS_ALT },
#endif
    };
    bool wifiConnected = false;
    for (const auto &net : wifiNets) {
        if (!net.ssid || !net.ssid[0]) continue;
        Serial.printf("[WIFI] try \"%s\"...\n", net.ssid);
        WiFi.begin(net.ssid, net.pass);
        unsigned long start = millis();
        while (WiFi.status() != WL_CONNECTED && millis() - start < 12000) {
            delay(500); Serial.print(".");
        }
        Serial.println();
        if (WiFi.status() == WL_CONNECTED) { wifiConnected = true; break; }
        Serial.printf("[WIFI] \"%s\" failed, trying next\n", net.ssid);
        WiFi.disconnect(true);
        delay(300);
    }
    if (!wifiConnected) {
        Serial.println("[WIFI] fallback → AP portal");
        WiFi.disconnect(true); delay(500);
        WiFiManager wm;
        wm.setConfigPortalTimeout(180);
        wm.setHostname(otaHost);
        if (staticIPConfigured) wm.setSTAStaticIPConfig(staticIP, gateway, subnet);
        if (!wm.autoConnect(AP_SSID, AP_PASS)) ESP.restart();
    }
    ArduinoOTA.setPort(OTA_PORT);
    ArduinoOTA.setHostname(otaHost);
    ArduinoOTA.setPassword(OTA_PASS);
    ArduinoOTA.begin();
    udp.begin(UDP_LOCAL_PORT);
    udpCmd.begin(UDP_CMD_PORT);
    Serial.printf("[UDP] events→:%u  commands←:%u\n", UDP_PC_PORT, UDP_CMD_PORT);
    ws.begin();
    ws.onEvent(onWsEvent);
    Serial.printf("[WS] debug on :%u\n", WS_PORT);
    setupHttpServer();
    if (MDNS.begin(otaHost)) {
        MDNS.addService("http", "tcp", HTTP_PORT);
        Serial.println("[MDNS] http://amf-fbox-01.local");
    }
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    Serial.printf("[BOOT] MAC = %04X%08X (lane_id=%s)\n",
                  (unsigned)((mac >> 32) & 0xFFFF),
                  (unsigned)(mac & 0xFFFFFFFF),
                  laneIdBuf);
    Serial.printf("[BOOT] device_id = %s\n", deviceIdBuf[0] ? deviceIdBuf : "(empty)");
    lastActivityMs = millis();
    lastHeartbeatMs = millis();
    _lastDiscoveryMs = 0;
    initWatchdog();
    Serial.println("[BOOT] === ready ===");
}

void loop() {
    esp_task_wdt_reset();
    ArduinoOTA.handle();
    ws.loop();
    http.handleClient();

    if (_rebootPending && (int32_t)(millis() - _rebootAt) >= 0) {
        Serial.println("[BOOT] deferred reboot — restarting");
        delay(50);
        ESP.restart();
    }
    if (!serverConfigured) {
        unsigned long now = millis();
        if (now - lastBlink >= 500) { lastBlink = now; ledState = !ledState;
            digitalWrite(PIN_LED, ledState ? HIGH : LOW); }
    } else if (wifiReady) {
        digitalWrite(PIN_LED, HIGH);
    } else {
        digitalWrite(PIN_LED, LOW);
    }
    handleDiscovery();
    int pktSize = udpCmd.parsePacket();
    if (pktSize > 0) {
        char buf[64];
        int len = udpCmd.read(buf, sizeof(buf) - 1);
        if (len > 0) {
            buf[len] = 0;
            while (len > 0 && (buf[len-1] == '\r' || buf[len-1] == '\n')) buf[--len] = 0;
            IPAddress remote_ip = udpCmd.remoteIP();
            uint16_t remote_port = udpCmd.remotePort();
            handleServerCommand(buf, remote_ip, remote_port);
        }
    }
    // ---- 1. ISR-флаги → trip-обработчики (события) ----
    if (flagBD1) { flagBD1 = false; onBD1Trip(); }
    if (flagBD2) { flagBD2 = false; onBD2Trip(); }
    if (flagFOL) { flagFOL = false; onFOLPulse(); }
    if (flag2ND) { flag2ND = false; on2NDPulse(); }

    // ---- 2. Постоянное состояние входов (по уровню) ----
    {
        bool bd1_now   = (digitalRead(PIN_BD1) == _polBD1);
        bool bd2_now   = (digitalRead(PIN_BD2) == _polBD2);
#if PIN_FOL >= 0
        bool fol_now   = (digitalRead(PIN_FOL) == _polFOL);
#else
        bool fol_now   = false;
#endif
        bool twond_now = (digitalRead(PIN_2ND) == _pol2ND);
        if (bd1_now != inputs.bd1)     { inputs.bd1 = bd1_now;     broadcastInput("BD1", bd1_now); }
        if (bd2_now != inputs.bd2)     { inputs.bd2 = bd2_now;     broadcastInput("BD2", bd2_now); }
        if (fol_now != inputs.fol)     { inputs.fol = fol_now;     broadcastInput("FOL", fol_now); }
        if (twond_now != inputs.twond) { inputs.twond = twond_now; broadcastInput("2ND", twond_now); }
    }
    tickShot();

    // ---- 2b. BD2 timeout ----
    if (shotState == SHOT_BD2_WIN && (millis() - shot.bd1At) > _bd2WaitMs) {
        Serial.printf("[SHOT] BD2 TIMEOUT (%lums) — reset to IDLE\n",
                      (unsigned long)(millis() - shot.bd1At));
        queueUdp("BD2_TIMEOUT");
        shotState = SHOT_IDLE;
        broadcastShot();
    }

    // ---- 3. FOL stuck / clear ----
#if PIN_FOL >= 0
    {
        bool folRaw = (digitalRead(PIN_FOL) == _polFOL);
        if (folRaw && _folStuckSince == 0) _folStuckSince = millis();
        if (!folRaw) {
            _folStuckSince = 0;
            if (_folStuckReported) {
                _folStuckReported = false;
                queueUdp("SENSOR_OK");
                Serial.println("[FOL] stuck cleared");
            }
        } else if (!_folStuckReported && _folStuckSince && (millis() - _folStuckSince > 2000)) {
            _folStuckReported = true;
            queueUdp("SENSOR_FAULT:sensor=FOL");
            Serial.println("[FOL] STUCK/ACTIVE >2s — check sensor wiring/alignment");
        }
    }
#endif
    uint32_t now = millis();
    for (int i = 0; i < 3; i++) {
        if (relays[i].on && relays[i].offAt && (int32_t)(now - relays[i].offAt) >= 0) {
            relaySet(i, false, 0);
            broadcastRelayState(i);
        }
    }
    if (_lampOffAt && (int32_t)(now - _lampOffAt) >= 0) {
        pinWrite(PIN_LAMP, false);
        _lampOffAt = 0;
        Serial.println("[LAMP] STRIKE pulse complete");
    }
    if (_mod12OffAt && (int32_t)(now - _mod12OffAt) >= 0) {
        pinWrite(PIN_1_2, false);
        _mod12OffAt = 0;
        Serial.println("[MOD_1_2] pulse complete");
    }
    tickSeq();
    if (relays[0].on && (now - lastActivityMs > _idleTimeoutMs)) {
        Serial.printf("[PWR] auto-off (%.0fs idle) → sleep\n", _idleTimeoutMs / 1000.0f);
        relaySet(0, false, 0);
        broadcastRelayState(0);
        char _evt[48];
        snprintf(_evt, sizeof(_evt), "PWR_TIMEOUT:timeout_s=%lu",
                 (unsigned long)(_idleTimeoutMs / 1000UL));
        queueUdp(_evt);
        _wasSleeping = true;
    }

    // ---- 4. Heartbeat (v6.5.2: BD2 polarity fixed) ----
    if (wifiReady && serverConfigured && (now - lastHeartbeatMs > HEARTBEAT_MS)) {
        lastHeartbeatMs = now;
        uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
        char hb[320];
        int _rssi = WiFi.RSSI();
        if (deviceIdBuf[0]) {
            snprintf(hb, sizeof(hb),
                     "HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:did=%s:ver=%s:bd1=%d:bd2=%d:fol=%d:2nd=%d:lamp=%d:rssi=%d:drops=%lu",
                     laneIdBuf, (unsigned long)(now / 1000),
                     relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
                     (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
                     deviceIdBuf, FW_VERSION,
                     digitalRead(PIN_BD1) == _polBD1 ? 1 : 0,
                     digitalRead(PIN_BD2) == _polBD2 ? 1 : 0, // v6.5.2 FIX
#if PIN_FOL >= 0
                     digitalRead(PIN_FOL) == _polFOL ? 1 : 0,
#else
                     0,
#endif
                     digitalRead(PIN_2ND) == _pol2ND ? 1 : 0,
                     digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,
                     _rssi,
                     (unsigned long)_udpDropped);
        } else {
            snprintf(hb, sizeof(hb),
                     "HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:ver=%s:bd1=%d:bd2=%d:fol=%d:2nd=%d:lamp=%d:rssi=%d:drops=%lu",
                     laneIdBuf, (unsigned long)(now / 1000),
                     relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
                     (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
                     FW_VERSION,
                     digitalRead(PIN_BD1) == _polBD1 ? 1 : 0,
                     digitalRead(PIN_BD2) == _polBD2 ? 1 : 0, // v6.5.2 FIX
#if PIN_FOL >= 0
                     digitalRead(PIN_FOL) == _polFOL ? 1 : 0,
#else
                     0,
#endif
                     digitalRead(PIN_2ND) == _pol2ND ? 1 : 0,
                     digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,
                     _rssi,
                     (unsigned long)_udpDropped);
        }
        sendUdpQuiet(hb);
    }
    if (wifiReady && ws.connectedClients() > 0 && (now - lastStatusBroadcast > STATUS_BROADCAST_MS)) {
        lastStatusBroadcast = now;
        broadcastStatus();
    }
    if (wifiReady && serverConfigured) flushUdpQueue();
}