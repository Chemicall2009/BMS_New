// =============================================================================
// AMF Bowling — ESP32 F-Box
// Board: ESP32_Relay_X4, Active HIGH/LOW (Configurable)
// =============================================================================

#include "driver/gpio.h"
#include <WiFi.h>
#include <WiFiUdp.h>
#include <ArduinoOTA.h>
#include <WebSocketsServer.h>
#include <WebServer.h>
#include <esp_task_wdt.h>
#include <esp_system.h>
#include <Preferences.h>
#include <ESPmDNS.h>
#include <WiFiManager.h>
#include "secrets.h"
#include "config.h"

extern Preferences prefs;
#define GPIO_READ_FILTERED(pin) ({ \
    int _a = gpio_get_level((gpio_num_t)(pin)); \
    int _b = gpio_get_level((gpio_num_t)(pin)); \
    int _c = gpio_get_level((gpio_num_t)(pin)); \
    (_a & _b) | (_b & _c) | (_a & _c); \
})

void isrBD1(); void isrBD2(); void isrFOL(); void isr2ND();

// v6.5.4: Glitch filter threshold raised to 18us to reject contactor EMI
// (contactor arcs produce ringing up to ; real ball signals last 10-100ms)
#define MIN_SIGNAL_DURATION_US 100

// ─── Runtime polarity (NVS) ───
int _polBD1 = PIN_BD_ACTIVE_LEVEL;
int _polBD2 = PIN_BD_ACTIVE_LEVEL;
int _polFOL = PIN_FOL_ACTIVE_LEVEL;
int _pol2ND = PIN_2ND_ACTIVE_LEVEL;


// ─── SET_NOISE_NVS_V1: runtime EMI filter (NVS) ───
uint32_t _noiseMinBdUs      = NOISE_MIN_PULSE_US_BD;
uint32_t _noiseMinFolUs     = NOISE_MIN_PULSE_US_FOL;
uint32_t _noiseMin2ndUs     = NOISE_MIN_PULSE_US_2ND;
uint32_t _inputBlankRelayMs = INPUT_BLANK_AFTER_RELAY_MS;
uint32_t _minDtMs           = MIN_DT_MS;
bool     _pwrAutoWake       = (PWR_AUTO_WAKE_ON_SHOT != 0);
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
    _pol2ND = prefs.getInt("pol_2nd", PIN_2ND_ACTIVE_LEVEL);
    _noiseMinBdUs      = prefs.getUInt("n_bd_us", NOISE_MIN_PULSE_US_BD);
    _noiseMinFolUs     = prefs.getUInt("n_fol_us", NOISE_MIN_PULSE_US_FOL);
    _noiseMin2ndUs     = prefs.getUInt("n_2nd_us", NOISE_MIN_PULSE_US_2ND);
    _inputBlankRelayMs = prefs.getUInt("n_blank_ms", INPUT_BLANK_AFTER_RELAY_MS);
    _minDtMs           = prefs.getUInt("n_min_dt", MIN_DT_MS);
    _pwrAutoWake       = prefs.getBool("n_pwake", PWR_AUTO_WAKE_ON_SHOT != 0);
    prefs.end();
    Serial.printf("[POLARITY] loaded: bd1=%d bd2=%d fol=%d 2nd=%d\n", _polBD1, _polBD2, _polFOL, _pol2ND);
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
    // v6.5.3+: CHANGE mode to measure pulse width and filter EMI glitches
    attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, CHANGE);
    attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, CHANGE);
#if PIN_FOL >= 0
    attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, CHANGE);
#endif
    attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, CHANGE);
}

const uint8_t relayPins[3] = { PIN_PWR, PIN_CYC, PIN_1_2 };
const char* relayNames[3]  = { "PWR", "CYC", "1_2" };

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
// ─── BEAM_GUARD_V1: предмет в луче датчика ───
uint32_t _bd1BlockedSince = 0, _bd2BlockedSince = 0;
bool _bd1BlockedReported = false, _bd2BlockedReported = false;
bool _bd1SeenFree = false, _bd2SeenFree = false;  // guard: луч должен быть свободен хоть раз
bool _folStuckReported = false;
uint32_t _folStuckSince = 0;
uint32_t _idleTimeoutMs = PWR_TIMEOUT_MS;
uint32_t _bd2WaitMs      = SAFE_BD2_WAIT_MS;
uint32_t _safetyToPinsMs = SAFE_TO_PINS_MS;
uint32_t _postImpactMs   = POST_IMPACT_MS;
uint32_t _foulLockMs     = FOUL_CYC_LOCK_MS;
uint32_t _safeGuardMs    = SAFE_GUARD_MS;

bool     _rebootPending = false;
uint32_t _rebootAt      = 0;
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

volatile bool flagBD1 = false, flagBD2 = false, flagFOL = false, flag2ND = false;
volatile uint32_t lastBD1Trig = 0, lastBD2Trig = 0, lastFOLTrig = 0, last2NDTrig = 0;

// v6.5.3+: Pulse width measurement variables (CHANGE mode)

// NOISE_FILTER_V3: счётчики отсечённых помех (для диагностики)
volatile uint16_t _noiseBd1 = 0, _noiseBd2 = 0, _noiseFol = 0, _noise2nd = 0;

// ─── SENSOR_WIZARD_FW_V1: телеметрия ширины импульсов + raw-режим ───
volatile uint32_t _lastWidthBd1Us = 0, _lastWidthBd2Us = 0;
bool _calibRawMode = false;
volatile uint32_t bd1ActiveUs = 0, bd1ActiveMs = 0;
volatile uint32_t bd2ActiveUs = 0, bd2ActiveMs = 0;
volatile uint32_t folActiveUs = 0, folActiveMs = 0;
volatile uint32_t sndActiveUs = 0, sndActiveMs = 0;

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
void loadServerIP(); void loadStaticIP(); void loadLaneId(); void loadDeviceId();
void saveServerIP(const String& ip);
void saveStaticIP(const String& ip, const String& gw, const String& sn);
void saveDeviceId(const char* id);
void handleServerCommand(const char* cmd, IPAddress remote_ip, uint16_t remote_port);
void sendPongTo(IPAddress ip, uint16_t port);
void sendServerSetTo(IPAddress ip, uint16_t port);
void sendUdpQuiet(const char* s); void sendUdpNow(const char* s); void queueUdp(const char* s);
void buildStatusJson(char* buf, size_t sz); void broadcastStatus();
bool startSequence(uint8_t pinA, uint32_t durA, uint32_t gap, uint8_t pinB, uint32_t durB);
bool pinWrite(uint8_t pin, bool on);
bool relaySet(uint8_t idx, bool on, uint32_t durMs);
void scheduleReboot(uint32_t in_ms);
bool startMod12(uint32_t durMs);

// ---------- ISR (v6.5.4: Pulse Width Measurement, 3000us threshold) ----------
void IRAM_ATTR isrBD1() {
    uint32_t nowMs = millis();
    uint32_t nowUs = micros();
    int _pin_now = GPIO_READ_FILTERED(PIN_BD1);
    if (_pin_now == _polBD1) {
        if (bd1ActiveUs == 0 || (nowUs - bd1ActiveUs) > NOISE_MAX_PULSE_US_BD) {
            bd1ActiveUs = nowUs;
            bd1ActiveMs = nowMs;
        }
    } else if (bd1ActiveUs != 0) {
        uint32_t width = nowUs - bd1ActiveUs;
        bd1ActiveUs = 0;
        if (width >= 80 && width <= NOISE_MAX_PULSE_US_BD) _lastWidthBd1Us = width;
        if (_calibRawMode || (width >= _noiseMinBdUs && width <= NOISE_MAX_PULSE_US_BD)) {
            if (nowMs >= _inputMaskUntil && nowMs - lastBD1Trig > DEBOUNCE_BD_MS) {
                lastBD1Trig = bd1ActiveMs;
                flagBD1 = true;
            }
        } else {
            if (_noiseBd1 < 65000) _noiseBd1++;
        }
    }
}

void IRAM_ATTR isrBD2() {
    uint32_t nowMs = millis();
    uint32_t nowUs = micros();
    int _pin_now = GPIO_READ_FILTERED(PIN_BD2);
    if (_pin_now == _polBD2) {
        if (bd2ActiveUs == 0 || (nowUs - bd2ActiveUs) > NOISE_MAX_PULSE_US_BD) {
            bd2ActiveUs = nowUs;
            bd2ActiveMs = nowMs;
        }
    } else if (bd2ActiveUs != 0) {
        uint32_t width = nowUs - bd2ActiveUs;
        bd2ActiveUs = 0;
        if (width >= 80 && width <= NOISE_MAX_PULSE_US_BD) _lastWidthBd2Us = width;
        if (_calibRawMode || (width >= _noiseMinBdUs && width <= NOISE_MAX_PULSE_US_BD)) {
            if (nowMs >= _inputMaskUntil && nowMs - lastBD2Trig > DEBOUNCE_BD_MS) {
                lastBD2Trig = bd2ActiveMs;
                flagBD2 = true;
            }
        } else {
            if (_noiseBd2 < 65000) _noiseBd2++;
        }
    }
}

void IRAM_ATTR isrFOL() {
    uint32_t nowMs = millis();
    uint32_t nowUs = micros();
    int _pin_now = GPIO_READ_FILTERED(PIN_FOL);
    if (_pin_now == _polFOL) {
        if (folActiveUs == 0 || (nowUs - folActiveUs) > NOISE_MAX_PULSE_US_FOL) {
            folActiveUs = nowUs;
            folActiveMs = nowMs;
        }
    } else if (folActiveUs != 0) {
        uint32_t width = nowUs - folActiveUs;
        folActiveUs = 0;
        if (width >= _noiseMinFolUs && width <= NOISE_MAX_PULSE_US_FOL) {
            if (nowMs >= _foulMaskUntil && nowMs - lastFOLTrig > DEBOUNCE_FOL_MS) {
                lastFOLTrig = folActiveMs;
                flagFOL = true;
            }
        } else {
            if (_noiseFol < 65000) _noiseFol++;
        }
    }
}

void IRAM_ATTR isr2ND() {
    uint32_t nowMs = millis();
    uint32_t nowUs = micros();
    int _pin_now = GPIO_READ_FILTERED(PIN_2ND);
    if (_pin_now == _pol2ND) {
        if (sndActiveUs == 0 || (nowUs - sndActiveUs) > 80000UL) {
            sndActiveUs = nowUs;
            sndActiveMs = nowMs;
        }
    } else if (sndActiveUs != 0) {
        uint32_t width = nowUs - sndActiveUs;
        sndActiveUs = 0;
        if (width >= _noiseMin2ndUs && width <= 60000UL) {
            if (nowMs >= _inputMaskUntil && nowMs - last2NDTrig > DEBOUNCE_2ND_MS) {
                last2NDTrig = sndActiveMs;
                flag2ND = true;
            }
        } else {
            if (_noise2nd < 65000) _noise2nd++;
        }
    }
}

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
        staticIP.fromString(ipStr); gateway.fromString(gwStr); subnet.fromString(snStr);
        staticIPConfigured = true;
    } else staticIPConfigured = false;
}
void loadLaneId() {
    prefs.begin("config", true);
    String stored = prefs.getString("lane_id", "");
    prefs.end();
    if (stored.length() > 0 && stored.length() < sizeof(laneIdBuf)) snprintf(laneIdBuf, sizeof(laneIdBuf), "%s", stored.c_str());
}
void loadDeviceId() {
    prefs.begin("config", true);
    String stored = prefs.getString("device_id", "");
    prefs.end();
    if (stored.length() > 0 && stored.length() < sizeof(deviceIdBuf)) snprintf(deviceIdBuf, sizeof(deviceIdBuf), "%s", stored.c_str());
    else if (DEVICE_ID_DEFAULT[0]) snprintf(deviceIdBuf, sizeof(deviceIdBuf), "%s", DEVICE_ID_DEFAULT);
}
void saveDeviceId(const char* id) {
    prefs.begin("config", false);
    if (id && id[0]) prefs.putString("device_id", id); else prefs.remove("device_id");
    prefs.end();
}
void saveServerIP(const String & ip) {
    prefs.begin("config", false); prefs.putString("server_ip", ip); prefs.end();
    server_ip = ip; serverConfigured = (ip.length() > 0);
}
void saveStaticIP(const String & ip, const String & gw, const String & sn) {
    prefs.begin("config", false);
    prefs.putString("static_ip", ip); prefs.putString("gateway", gw); prefs.putString("subnet", sn);
    prefs.end();
}

// ---------- UDP ----------
void sendUdpQuiet(const char* s) {
    if (!serverConfigured) return;
    udp.beginPacket(server_ip.c_str(), UDP_PC_PORT);
    udp.write((const uint8_t*)s, strlen(s)); udp.endPacket();
}
void sendUdpNow(const char* s) {
    if (!serverConfigured) return;
    udp.beginPacket(server_ip.c_str(), UDP_PC_PORT);
    udp.write((const uint8_t*)s, strlen(s)); udp.endPacket();
    Serial.printf("[UDP→] %s\n", s); broadcastUdp(s);
}
void queueUdp(const char* s) {
    if (wifiReady && serverConfigured) { sendUdpNow(s); return; }
    if (udpQCount >= UDP_QUEUE_MAX) { _udpDropped++; return; }
    size_t i = (udpQHead + udpQCount) % UDP_QUEUE_MAX;
    strncpy(udpQ[i].text, s, sizeof(udpQ[i].text)-1); udpQ[i].text[sizeof(udpQ[i].text)-1] = 0;
    udpQCount++;
}
void flushUdpQueue() {
    while (udpQCount > 0 && wifiReady && serverConfigured) {
        sendUdpNow(udpQ[udpQHead].text);
        udpQHead = (udpQHead + 1) % UDP_QUEUE_MAX; udpQCount--;
    }
}
void sendPongTo(IPAddress ip, uint16_t port) {  // PONG_META_V1
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    char pong[160];
    snprintf(pong, sizeof(pong), "PONG:mac=%04X%08X:lane=%s:did=%s:ver=%s",
             (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
             laneIdBuf, deviceIdBuf[0] ? deviceIdBuf : "none", FW_VERSION);
    udpCmd.beginPacket(ip, port);
    udpCmd.write((const uint8_t*)pong, strlen(pong));
    udpCmd.endPacket();
    if (port != UDP_PC_PORT) {
        udp.beginPacket(ip, UDP_PC_PORT);
        udp.write((const uint8_t*)pong, strlen(pong));
        udp.endPacket();
    }
    Serial.printf("[UDP→] %s → %s:%u\n", pong, ip.toString().c_str(), port);
}
void sendServerSetTo(IPAddress ip, uint16_t port) {
    udpCmd.beginPacket(ip, port); udpCmd.write((const uint8_t*)"SERVER_SET", 10); udpCmd.endPacket();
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
    if (on && !relays[idx].on && activeRelayCount() >= MAX_ACTIVE_RELAYS) return false;
    uint32_t _now = millis();
    uint32_t _mask = _now + (on ? FOUL_BLANK_AFTER_ON_MS : FOUL_BLANK_AFTER_OFF_MS);
    if ((int32_t)(_mask - _foulMaskUntil) > 0) _foulMaskUntil = _mask;
    uint32_t _imask = _now + _inputBlankRelayMs;
    if ((int32_t)(_imask - _inputMaskUntil) > 0) _inputMaskUntil = _imask;
    digitalWrite(relayPins[idx], on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
    relays[idx].on = on;
    relays[idx].offAt = (on && durMs > 0) ? (_now + durMs) : 0;
    return true;
}
bool pinWrite(uint8_t pin, bool on) {
    if (on && !isRelayOn(pin) && activeRelayCount() >= MAX_ACTIVE_RELAYS) return false;
    uint32_t _now = millis();
    uint32_t _mask = _now + (on ? FOUL_BLANK_AFTER_ON_MS : FOUL_BLANK_AFTER_OFF_MS);
    if ((int32_t)(_mask - _foulMaskUntil) > 0) _foulMaskUntil = _mask;
    uint32_t _imask = _now + _inputBlankRelayMs;
    if ((int32_t)(_imask - _inputMaskUntil) > 0) _inputMaskUntil = _imask;
    digitalWrite(pin, on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
    int idx = (pin == PIN_PWR) ? 0 : (pin == PIN_CYC) ? 1 : (pin == PIN_1_2) ? 2 : -1;
    if (idx >= 0) { relays[idx].on = on; relays[idx].offAt = 0; broadcastRelayState(idx); }
    return true;
}
bool startSequence(uint8_t pinA, uint32_t durA, uint32_t gap, uint8_t pinB, uint32_t durB) {
    if (_seq.active) return false;
    if (activeRelayCount() >= MAX_ACTIVE_RELAYS) return false;
    uint32_t total_ms = durA + gap + durB + FOUL_BLANK_AFTER_SEQ_MS;
    _foulMaskUntil = millis() + total_ms;
    _seq.pinA = pinA; _seq.durA = durA; _seq.pinB = pinB; _seq.durB = durB;
    _seq.gap = gap; _seq.at = millis(); _seq.stage = 1; _seq.active = true;
    if (!pinWrite(pinA, true)) { _seq.active = false; return false; }
    return true;
}
void tickSeq() {
    if (!_seq.active) return;
    uint32_t now = millis();
    switch (_seq.stage) {
        case 1: if (now - _seq.at >= _seq.durA) { pinWrite(_seq.pinA, false); _seq.at = now; _seq.stage = 2; } break;
        case 2: if (now - _seq.at >= _seq.gap) { if (!pinWrite(_seq.pinB, true)) { _seq.active = false; break; } _seq.at = now; _seq.stage = 3; } break;
        case 3: if (now - _seq.at >= _seq.durB) { pinWrite(_seq.pinB, false); _seq.active = false; } break;
    }
}
bool startHalfCycle(uint32_t halfMs) {
    uint32_t durHalf = halfMs ? halfMs : HALF_CYC_HALF_MS;
    if (durHalf < 100) durHalf = 100; if (durHalf > RELAY_MAX_PULSE_MS) durHalf = RELAY_MAX_PULSE_MS;
    return startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, durHalf);
}
uint32_t _lampOffAt = 0, _mod12OffAt = 0;
uint32_t _lastCycleAt = 0;
bool _modSentThisCycle = false;
bool startStrikePulse(uint32_t lampMs) {
    if (_seq.active) return false;
    if (_modSentThisCycle && (millis() - _lastCycleAt) < 9000) { queueUdp("MOD_DUP_BLOCKED"); return false; }
    if (isRelayOn(PIN_CYC)) { relaySet(1, false, 0); broadcastRelayState(1); }
    if (!pinWrite(PIN_LAMP, true)) return false;
    uint32_t dur = lampMs ? lampMs : STRIKE_LAMP_MS;
    if (dur < 50) dur = 50; if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;
    _lampOffAt = millis() + dur; _modSentThisCycle = true; return true;
}
bool startMod12(uint32_t durMs) {
    if (_seq.active) return false;
    if (_modSentThisCycle && (millis() - _lastCycleAt) < 9000) { queueUdp("MOD_DUP_BLOCKED"); return false; }
    if (isRelayOn(PIN_CYC)) { relaySet(1, false, 0); broadcastRelayState(1); }
    if (!pinWrite(PIN_1_2, true)) return false;
    uint32_t dur = durMs ? durMs : HALF_CYC_HALF_MS;
    if (dur < 100) dur = 100; if (dur > RELAY_MAX_PULSE_MS) dur = RELAY_MAX_PULSE_MS;
    _mod12OffAt = millis() + dur; _modSentThisCycle = true; return true;
}

// ---------- Broadcasts ----------
void broadcastRelayState(uint8_t idx) {
    char buf[96]; snprintf(buf, sizeof(buf), "{\"evt\":\"RELAY_STATE\",\"relay\":\"%s\",\"state\":%u}", relayNames[idx], relays[idx].on ? 1u : 0u);
    ws.broadcastTXT(buf);
}
void broadcastInput(const char* name, bool state) {
    char buf[80]; snprintf(buf, sizeof(buf), "{\"evt\":\"INPUT_STATE\",\"name\":\"%s\",\"state\":%u}", name, state ? 1u : 0u);
    ws.broadcastTXT(buf);
}
const char* shotStateStr() {
    switch (shotState) { case SHOT_IDLE: return "IDLE"; case SHOT_BD2_WIN: return "BD2_WIN"; case SHOT_TIMING: return "TIMING"; case SHOT_READY: return "SHOT_READY"; } return "?";
}
void broadcastShot() {
    char buf[80]; snprintf(buf, sizeof(buf), "{\"evt\":\"SHOT_STATE\",\"state\":\"%s\"}", shotStateStr());
    ws.broadcastTXT(buf);
}
void broadcastUdp(const char* packet) {
    char buf[384]; snprintf(buf, sizeof(buf), "{\"evt\":\"UDP_OUT\",\"packet\":\"%s\"}", packet);
    ws.broadcastTXT(buf);
}
void buildStatusJson(char* buf, size_t sz) {
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    snprintf(buf, sz,
        "{\"evt\":\"STATUS\",\"lane_id\":\"%s\",\"mac\":\"%04X%08X\",\"relays\":{\"PWR\":%u,\"CYC\":%u,\"1_2\":%u},"
        "\"inputs\":{\"BD1\":%u,\"BD2\":%u,\"FOL\":%u,\"2ND\":%u},\"shot\":\"%s\",\"spd_cms\":%u,\"to_pins\":%u,\"t12\":%u,"
        "\"was_sleeping\":%d,\"half_seq\":%d,\"idle_ms\":%lu,\"udp_drops\":%lu,\"uptime\":%lu,\"server\":\"%s\",\"did\":\"%s\",\"ver\":\"%s\"}",
        laneIdBuf, (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
        relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
        inputs.bd1?1u:0u, inputs.bd2?1u:0u, inputs.fol?1u:0u, inputs.twond?1u:0u,
        shotStateStr(), (unsigned)shot.speedCms, (unsigned)shot.toPinsMs, (unsigned)shot.t12Ms,
        (int)_wasSleeping, (int)_seq.stage, (unsigned long)_idleTimeoutMs, (unsigned long)_udpDropped,
        (unsigned long)(millis()/1000), server_ip.c_str(), deviceIdBuf, FW_VERSION);
}
void sendStatusTo(uint8_t num) { char buf[640]; buildStatusJson(buf, sizeof(buf)); ws.sendTXT(num, buf); }
void broadcastStatus() { if (ws.connectedClients() == 0) return; char buf[640]; buildStatusJson(buf, sizeof(buf)); ws.broadcastTXT(buf); }

// ---------- Shot state machine ----------
void markActivity() { lastActivityMs = millis(); }

void onBD1Trip() {
#if PWR_AUTO_WAKE_ON_SHOT
    if (_pwrAutoWake && !relays[0].on) {
        // NOISE_FILTER_V3_FIX: НЕ маскируем BD1/BD2 при PWR_ON!
        // Иначе при dt=18мс (60км/ч) BD2 попадёт в 350мс маску → BD2_TIMEOUT
        digitalWrite(PIN_PWR, RELAY_ON_LEVEL);
        relays[0].on = true;
        relays[0].offAt = 0;
        // Маскируем FOL на FOUL_BLANK_AFTER_ON_MS, а BD1/BD2 на 12мс (гасит искру контактора PWR, пропускает шар 60км/ч)
        uint32_t _foulmask = millis() + FOUL_BLANK_AFTER_ON_MS;
        if ((int32_t)(_foulmask - _foulMaskUntil) > 0) _foulMaskUntil = _foulmask;
        uint32_t _pwrImask = millis() + 12UL;
        if ((int32_t)(_pwrImask - _inputMaskUntil) > 0) _inputMaskUntil = _pwrImask;
        broadcastRelayState(0);
        queueUdp("PWR_ON");
        _wasSleeping = false;
        markActivity();
    }
#endif
    uint32_t trigAt = lastBD1Trig ? lastBD1Trig : millis();
    if (shotState != SHOT_IDLE) {
        // Если BD1 сработал повторно спустя >1500мс в режиме ожидания BD2 — первый импульс был помехой, перезапускаем окно!
        if (shotState == SHOT_BD2_WIN && (trigAt - shot.bd1At) > 1500) {
            shot.bd1At = trigAt;
            queueUdp("BD1_TRIP");
            markActivity();
        }
        return;
    }
    shot.bd1At = trigAt;
    shot.bd2At = shot.t12Ms = shot.speedCms = shot.toPinsMs = shot.snapshotAt = 0;
    shotState = SHOT_BD2_WIN;
    // v6.5.4: Restored v6.5.1 format (no :lane= suffix)
    queueUdp("BD1_TRIP");
    broadcastShot(); markActivity();
}

void onBD2Trip() {
    if (shotState == SHOT_BD2_WIN && (millis() - shot.bd1At) < 10UL) {
        if (_noiseBd2 < 65000) _noiseBd2++;
        return;
    }
    if (shotState == SHOT_IDLE) {
#if PWR_AUTO_WAKE_ON_SHOT
        if (_pwrAutoWake && !relays[0].on) {
            digitalWrite(PIN_PWR, RELAY_ON_LEVEL);
            relays[0].on = true;
            relays[0].offAt = 0;
            uint32_t _foulmask = millis() + FOUL_BLANK_AFTER_ON_MS;
            if ((int32_t)(_foulmask - _foulMaskUntil) > 0) _foulMaskUntil = _foulmask;
            broadcastRelayState(0);
            queueUdp("PWR_ON");
            _wasSleeping = false;
            markActivity();
        }
#endif
        _bdFaultActive = true; queueUdp("SENSOR_FAULT:sensor=BD1");
        shot.bd1At = millis(); shot.bd2At = millis(); shot.t12Ms = 0; shot.speedCms = 0;
        shot.toPinsMs = _safetyToPinsMs; shot.snapshotAt = millis() + _safetyToPinsMs + _postImpactMs;
        // v6.5.4: Restored v6.5.1 format
        char evt[96]; snprintf(evt, sizeof(evt), "BD2_TRIP:dt=0:spd=0:to=%u:kmh=0.0", (unsigned)_safetyToPinsMs);
        queueUdp(evt);
        shotState = SHOT_TIMING; broadcastShot(); markActivity(); return;
    }
    if (shotState != SHOT_BD2_WIN) return;
    uint32_t trig2At = lastBD2Trig ? lastBD2Trig : millis();
    shot.bd2At = (trig2At >= shot.bd1At) ? trig2At : millis();
    shot.t12Ms = shot.bd2At - shot.bd1At;
    bool speedValid = (shot.t12Ms >= _minDtMs && shot.t12Ms <= MAX_DT_MS);
    if (speedValid && _bdFaultActive) { _bdFaultActive = false; queueUdp("SENSOR_OK"); }
    if (speedValid) {
        shot.speedCms = (uint32_t)((DIST_BD1_BD2_CM * 1000.0f) / shot.t12Ms);
        shot.toPinsMs = (uint32_t)((DIST_BD2_PINS_CM * 1000.0f) / (float)shot.speedCms);
        if (shot.toPinsMs > MAX_TO_PINS_MS) shot.toPinsMs = MAX_TO_PINS_MS;
    } else { shot.speedCms = 0; shot.toPinsMs = _safetyToPinsMs; }
    shot.snapshotAt = shot.bd2At + shot.toPinsMs + _postImpactMs;
    unsigned long kmh_int = (shot.speedCms * 36UL) / 1000UL;
    unsigned long kmh_frac = ((shot.speedCms * 36UL) % 1000UL) / 100UL;
    // v6.5.4: Restored v6.5.1 format
    char evt[128]; snprintf(evt, sizeof(evt), "BD2_TRIP:dt=%lu:spd=%lu:to=%lu:kmh=%lu.%lu",
        (unsigned long)shot.t12Ms, (unsigned long)shot.speedCms, (unsigned long)shot.toPinsMs, kmh_int, kmh_frac);
    queueUdp(evt);
    shotState = SHOT_TIMING; broadcastShot(); markActivity();
}

void onFOLPulse() { queueUdp("FOL_DETECTED"); _foulCycAt = millis(); markActivity(); }
void on2NDPulse() { _lastCycleAt = millis(); queueUdp("2ND_PULSE"); markActivity(); }

void tickShot() {
    uint32_t now = millis();
    if (shotState == SHOT_TIMING && (int32_t)(now - shot.snapshotAt) >= 0) {
        unsigned long kmh_int = (shot.speedCms * 36UL) / 1000UL;
        unsigned long kmh_frac = ((shot.speedCms * 36UL) % 1000UL) / 100UL;
        // v6.5.4: Restored v6.5.1 format
        char evt[96]; snprintf(evt, sizeof(evt), "SHOT_NOW:spd=%lu:to=%lu:kmh=%lu.%lu",
            (unsigned long)shot.speedCms, (unsigned long)shot.toPinsMs, kmh_int, kmh_frac);
        queueUdp(evt);
        shotState = SHOT_READY; shotReadyAt = now; broadcastShot(); markActivity(); return;
    }
    if (shotState == SHOT_READY && (now - shotReadyAt) > _safeGuardMs) {
        shotState = SHOT_IDLE; broadcastShot();
    }
}

void handleDiscovery() {
    if (serverConfigured) return;
    uint32_t now = millis();
    if (_lastDiscoveryMs && (now - _lastDiscoveryMs) < REDISCOVER_INTERVAL_MS) return;
    _lastDiscoveryMs = now;
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    char hello[128]; snprintf(hello, sizeof(hello), "FBOX_HELLO:mac=%04X%08X:lane=%s:ver=%s",
        (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF), laneIdBuf, FW_VERSION);
    udp.beginPacket("255.255.255.255", UDP_PC_PORT);
    udp.write((const uint8_t*)hello, strlen(hello)); udp.endPacket();
}

String _primaryServerIpStr = "";
bool   _edgeTakeoverActive = false;
uint32_t _edgeLastPingMs = 0;

void handleServerCommand(const char* cmd, IPAddress remote_ip, uint16_t remote_port) {
    if (strncmp(cmd, "SET_IDLE_TIMEOUT:", 17) == 0) {
        long sec = atol(cmd + 17);
        if (sec >= 10 && sec <= 3600) {
            _idleTimeoutMs = (uint32_t)sec * 1000UL;
            prefs.begin("config", false); prefs.putUInt("pwr_save_ms", _idleTimeoutMs); prefs.end();
        } return;
    }
    if (strncmp(cmd, "SET_EDGE_SERVER:", 16) == 0) {
        String edgeIpStr = String(cmd + 16); edgeIpStr.trim(); IPAddress edgeIp;
        if (!edgeIp.fromString(edgeIpStr)) return;
        String _rip = remote_ip.toString();
        bool isLocalLan = _rip.startsWith("192.168.") || _rip.startsWith("10.") || _rip.startsWith("172.");
        if (isLocalLan) {
            if (!_edgeTakeoverActive && server_ip.length() > 0 && server_ip != edgeIpStr) {
                _primaryServerIpStr = server_ip;
            }
            server_ip = edgeIpStr;
            serverConfigured = true;
            _edgeTakeoverActive = true;
            _edgeLastPingMs = millis();
            sendServerSetTo(remote_ip, remote_port);
            Serial.printf("[EDGE] Switched live to Edge TV -> %s (primary=%s)\n", server_ip.c_str(), _primaryServerIpStr.c_str());
        }
        return;
    }
    if (strncmp(cmd, "SET_SERVER:", 11) == 0) {
        String _chkIp = String(cmd + 11); _chkIp.trim();
        if (_primaryServerIpStr.length() == 0) {
            _primaryServerIpStr = _chkIp;
        } else if (_chkIp == _primaryServerIpStr) {
            _edgeTakeoverActive = false;
        }
        String newIpStr = String(cmd + 11); newIpStr.trim(); IPAddress newIp;
        if (!newIp.fromString(newIpStr)) return;
        String _rip = remote_ip.toString(); bool isLocalLan = _rip.startsWith("192.168.") || _rip.startsWith("10.") || _rip.startsWith("172.");
        if (!serverConfigured || remote_ip.toString() == server_ip || isLocalLan) {
            if (newIpStr != server_ip) {
                saveServerIP(newIpStr);
                sendServerSetTo(remote_ip, remote_port);
                lastHeartbeatMs = 0;
                Serial.printf("[NVS] server_ip switched live -> %s\n", server_ip.c_str());
            } else {
                sendServerSetTo(remote_ip, remote_port);
            }
        } return;
    }
    if (strncmp(cmd, "SET_DEVICE_ID:", 14) == 0) {
        const char* id = cmd + 14; size_t len = strlen(id); if (len > 16) return;
        saveDeviceId(id); snprintf(deviceIdBuf, sizeof(deviceIdBuf), "%s", id); return;
    }
    // v6.5.4: SET_LANE with restored LANE_SET:<id> response
    if (strncmp(cmd, "SET_LANE:", 9) == 0) {
        String lane = String(cmd + 9); lane.trim();
        if (lane.length() == 0 || lane.length() >= sizeof(laneIdBuf)) return;

        // v6.5.3: Restored '_' validation
        for (size_t i = 0; i < lane.length(); i++) {
            char c = lane[i];
            if (!(isalnum((unsigned char)c) || c == '_' || c == '-')) return;
        }
        String laneLower = lane; laneLower.toLowerCase();
        if (laneLower == "none" || laneLower == "unbound") lane = "unbound";

        prefs.begin("config", false); prefs.putString("lane_id", lane); prefs.end();
        snprintf(laneIdBuf, sizeof(laneIdBuf), "%s", lane.c_str());

        // v6.5.4: Direct UDP confirmation to server (as in v6.5.1)
        char resp[40];
        snprintf(resp, sizeof(resp), "LANE_SET:%s", laneIdBuf);
        udpCmd.beginPacket(remote_ip, remote_port);
        udpCmd.write((const uint8_t*)resp, strlen(resp));
        udpCmd.endPacket();
        broadcastUdp(resp);

        // v6.5.3: Force immediate HB and clear shot state
        lastHeartbeatMs = 0;
        shotState = SHOT_IDLE;
        broadcastShot();
        return;
    }

    // SENSOR_WIZARD_FW_V1: прозрачный режим замера (до обрезки buf!)
    if (strncmp(cmd, "CALIB_MODE:", 11) == 0) {
        _calibRawMode = (atoi(cmd + 11) != 0);
        Serial.printf("[CALIB] raw mode = %d\n", _calibRawMode ? 1 : 0);
        queueUdp(_calibRawMode ? "CALIB_MODE_ON" : "CALIB_MODE_OFF");
        return;
    }
    char buf[48]; strncpy(buf, cmd, sizeof(buf)-1); buf[sizeof(buf)-1] = 0;
    long param = -1; char* colon = strchr(buf, ':');
    if (colon) { *colon = 0; param = strtol(colon + 1, nullptr, 10); }

    if (strcmp(buf, "POWER_ON") == 0) { if (isRelayOn(PIN_PWR)) { _wasSleeping = false; markActivity(); queueUdp("PWR_ON"); } else if (relaySet(0, true, 0)) { broadcastRelayState(0); _wasSleeping = false; queueUdp("PWR_ON"); markActivity(); } }
    else if (strcmp(buf, "POWER_OFF") == 0) { relaySet(0, false, 0); broadcastRelayState(0); _wasSleeping = false; queueUdp("PWR_OFF"); }
    else if (strcmp(buf, "CYCLE") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) return;
        if (_seq.active) return;
        uint32_t dur = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : DEF_CYC_MS;
        if (relaySet(1, true, dur)) { _lastCycleAt = millis(); _modSentThisCycle = false; broadcastRelayState(1); queueUdp("CYC_PULSE"); markActivity(); if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); } }
    }
    else if (strcmp(buf, "HALF_CYCLE") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) return;
        uint32_t halfMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
        if (startHalfCycle(halfMs)) { _lastCycleAt = millis(); _modSentThisCycle = false; queueUdp("HALF_CYCLE_PULSE"); markActivity(); if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); } }
    }
    else if (strcmp(buf, "STRIKE_PULSE") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) return;
        uint32_t lampMs = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
        if (startStrikePulse(lampMs)) { queueUdp("STRIKE_PULSE_SENT"); markActivity(); }
    }
    else if (strncmp(buf, "SET_POLARITY", 12) == 0) {
        const char* _rest = cmd + 12; if (*_rest == ':') _rest++;
        int _changed = 0; char _tmp[96]; strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;
        char* _saveptr = nullptr; char* _tok = strtok_r(_tmp, ": ", &_saveptr);
        while (_tok) {
            char* _eq = strchr(_tok, '=');
            if (_eq) {
                *_eq = 0; const char* _key = _tok; const char* _val = _eq + 1; int _lv = _levelFromStr(_val);
                if (_lv >= 0) {
                    if (strcasecmp(_key, "bd1") == 0 && _polBD1 != _lv) { _polBD1 = _lv; _changed++; }
                    else if (strcasecmp(_key, "bd2") == 0 && _polBD2 != _lv) { _polBD2 = _lv; _changed++; }
                    else if (strcasecmp(_key, "fol") == 0 && _polFOL != _lv) { _polFOL = _lv; _changed++; }
                    else if (strcasecmp(_key, "2nd") == 0 && _pol2ND != _lv) { _pol2ND = _lv; _changed++; }
                }
            }
            _tok = strtok_r(nullptr, ": ", &_saveptr);
        }
        if (_changed > 0) { _persistPolarity(); _reattachInterrupts(); }
        queueUdp("POLARITY_SET"); return;
    }
    else if (strncmp(buf, "SET_TIMERS", 10) == 0) {
        const char* _rest = cmd + 10; if (*_rest == ':') _rest++;
        char _tmp[96]; strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;
        char* _saveptr = nullptr; char* _tok = strtok_r(_tmp, ": ", &_saveptr);
        while (_tok) {
            char* _eq = strchr(_tok, '=');
            if (_eq) {
                *_eq = 0; const char* _k = _tok; long _v = atol(_eq + 1);
                if (_v > 0 && _v < 60000) {
                    if (strcasecmp(_k, "bd2") == 0) _bd2WaitMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "safety") == 0) _safetyToPinsMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "post") == 0) _postImpactMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "foul") == 0) _foulLockMs = (uint32_t)_v;
                    else if (strcasecmp(_k, "guard") == 0) _safeGuardMs = (uint32_t)_v;
                }
            }
            _tok = strtok_r(nullptr, ": ", &_saveptr);
        }
        prefs.begin("config", false);
        prefs.putUInt("t_bd2", _bd2WaitMs); prefs.putUInt("t_topins", _safetyToPinsMs);
        prefs.putUInt("t_post", _postImpactMs); prefs.putUInt("t_foul", _foulLockMs); prefs.putUInt("t_guard", _safeGuardMs);
        prefs.end();
        queueUdp("TIMERS_SET"); return;
    }
    else if (strncmp(buf, "SET_NOISE", 9) == 0) {  // SET_NOISE_NVS_V1
        const char* _rest = cmd + 9; if (*_rest == ':') _rest++;
        char _tmp[128]; strncpy(_tmp, _rest, sizeof(_tmp) - 1); _tmp[sizeof(_tmp) - 1] = 0;
        char* _saveptr = nullptr; char* _tok = strtok_r(_tmp, ": ", &_saveptr);
        while (_tok) {
            char* _eq = strchr(_tok, '=');
            if (_eq) {
                *_eq = 0; const char* _k = _tok; long _v = atol(_eq + 1);
                if (strcasecmp(_k, "bd") == 0 && _v >= 50 && _v <= 20000) _noiseMinBdUs = (uint32_t)_v;
                else if (strcasecmp(_k, "fol") == 0 && _v >= 100 && _v <= 50000) _noiseMinFolUs = (uint32_t)_v;
                else if (strcasecmp(_k, "2nd") == 0 && _v >= 50 && _v <= 20000) _noiseMin2ndUs = (uint32_t)_v;
                else if (strcasecmp(_k, "blank") == 0 && _v >= 0 && _v <= 5000) _inputBlankRelayMs = (uint32_t)_v;
                else if (strcasecmp(_k, "mindt") == 0 && _v >= 5 && _v <= 500) _minDtMs = (uint32_t)_v;
                else if (strcasecmp(_k, "wake") == 0) _pwrAutoWake = (_v != 0);
            }
            _tok = strtok_r(nullptr, ": ", &_saveptr);
        }
        prefs.begin("bowsys", false);
        prefs.putUInt("n_bd_us", _noiseMinBdUs);
        prefs.putUInt("n_fol_us", _noiseMinFolUs);
        prefs.putUInt("n_2nd_us", _noiseMin2ndUs);
        prefs.putUInt("n_blank_ms", _inputBlankRelayMs);
        prefs.putUInt("n_min_dt", _minDtMs);
        prefs.putBool("n_pwake", _pwrAutoWake);
        prefs.end();
        Serial.printf("[NOISE] bd=%luus fol=%luus 2nd=%luus blank=%lums mindt=%lums wake=%d\n",
                      (unsigned long)_noiseMinBdUs, (unsigned long)_noiseMinFolUs,
                      (unsigned long)_noiseMin2ndUs, (unsigned long)_inputBlankRelayMs,
                      (unsigned long)_minDtMs, _pwrAutoWake ? 1 : 0);
        queueUdp("NOISE_SET");
        return;
    }
    else if (strcmp(buf, "MOD_1_2") == 0) {
        if (_foulCycAt != 0 && (millis() - _foulCycAt) < _foulLockMs) return;
        uint32_t dur = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : 0;
        if (startMod12(dur)) { queueUdp("MOD_1_2_SENT"); markActivity(); }
    }
    else if (strcmp(buf, "SHOT_ACK") == 0) { markActivity(); if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); queueUdp("SHOT_ACKED"); } }
    else if (strcmp(buf, "RESET") == 0) {
        for (int i = 0; i < 3; i++) { relaySet(i, false, 0); broadcastRelayState(i); }
        pinWrite(PIN_LAMP, false); _lampOffAt = 0; _mod12OffAt = 0;
        _seq.active = false; _seq.stage = 0; shotState = SHOT_IDLE; broadcastShot();
        queueUdp("RESET_DONE"); markActivity();
    }
    else if (strcmp(buf, "GET_PINS") == 0) {
        char pkt[256];
        snprintf(pkt, sizeof(pkt), "PINS:bd1=%d:bd2=%d:fol=%d:2nd=%d:pwr=%d:cyc=%d:1_2=%d:lamp=%d:shot=%d:uptime=%lu:ver=%s:raw_bd1=%d:raw_bd2=%d:raw_fol=%d:raw_2nd=%d:w_bd1=%lu:w_bd2=%lu:w_t12=%lu",
            digitalRead(PIN_BD1) == _polBD1 ? 1 : 0, digitalRead(PIN_BD2) == _polBD2 ? 1 : 0,
#if PIN_FOL >= 0
            digitalRead(PIN_FOL) == _polFOL ? 1 : 0,
#else
            0,
#endif
            digitalRead(PIN_2ND) == _pol2ND ? 1 : 0,
            relays[0].on ? 1 : 0, relays[1].on ? 1 : 0, relays[2].on ? 1 : 0, digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,
            (shotState != SHOT_IDLE) ? 1 : 0, (unsigned long)(millis() / 1000), FW_VERSION,
            digitalRead(PIN_BD1) ? 1 : 0, digitalRead(PIN_BD2) ? 1 : 0,
#if PIN_FOL >= 0
            digitalRead(PIN_FOL) ? 1 : 0,
#else
            0,
#endif
            digitalRead(PIN_2ND) ? 1 : 0,
                 (unsigned long)_lastWidthBd1Us, (unsigned long)_lastWidthBd2Us, (unsigned long)shot.t12Ms);
        udpCmd.beginPacket(remote_ip, remote_port); udpCmd.write((const uint8_t*)pkt, strlen(pkt)); udpCmd.endPacket();
    }
    else if (strcmp(buf, "PING") == 0) {
        if (!serverConfigured) {
            bool priv = (remote_ip[0] == 192 && remote_ip[1] == 168) || (remote_ip[0] == 10) || (remote_ip[0] == 172 && remote_ip[1] >= 16 && remote_ip[1] <= 31);
            if (priv) { char ipStr[16]; snprintf(ipStr, sizeof(ipStr), "%u.%u.%u.%u", remote_ip[0], remote_ip[1], remote_ip[2], remote_ip[3]); saveServerIP(ipStr); }
        }
        sendPongTo(remote_ip, remote_port);
        if (serverConfigured && remote_ip.toString() == server_ip) {
            lastHeartbeatMs = 0;
        }
    }
}

long jsonGetInt(const char* json, const char* key, long fallback) {
    char pat[32]; snprintf(pat, sizeof(pat), "\"%s\"", key);
    const char* p = strstr(json, pat); if (!p) return fallback;
    p = strchr(p, ':'); if (!p) return fallback; return strtol(p + 1, nullptr, 10);
}
bool jsonHasKey(const char* json, const char* key) { char pat[40]; snprintf(pat, sizeof(pat), "\"%s\"", key); return strstr(json, pat) != nullptr; }
void handleWsCmd(uint8_t num, const char* json) {
    if (jsonHasKey(json, "GET_STATUS")) { sendStatusTo(num); return; }
    if (jsonHasKey(json, "PING")) { char buf[48]; snprintf(buf, sizeof(buf), "{\"pong\":%lu}", (unsigned long)millis()); ws.sendTXT(num, buf); return; }
    if (jsonHasKey(json, "RELAY_CTRL")) {
        long relay = jsonGetInt(json, "relay", 0); long st = jsonGetInt(json, "state", -1); long dur = jsonGetInt(json, "duration_ms", 0);
        if (relay < 1 || relay > 3 || (st != 0 && st != 1) || dur < 0 || dur > (long)RELAY_MAX_PULSE_MS) return;
        if (_seq.active && st == 1) return;
        if (relaySet(relay-1, st==1, (uint32_t)dur)) { broadcastRelayState(relay-1); markActivity(); }
    }
}
void onWsEvent(uint8_t num, WStype_t type, uint8_t* payload, size_t len) {
    switch (type) {
        case WStype_CONNECTED: sendStatusTo(num); break;
        case WStype_TEXT: handleWsCmd(num, (const char*)payload); break;
        default: break;
    }
}
void onWifiEvent(WiFiEvent_t ev) {
    switch (ev) {
        case ARDUINO_EVENT_WIFI_STA_GOT_IP: wifiReady = true; flushUdpQueue(); break;
        case ARDUINO_EVENT_WIFI_STA_DISCONNECTED: wifiReady = false; WiFi.reconnect(); break;
        default: break;
    }
}
void initWatchdog() {
#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3
    esp_task_wdt_deinit();
    esp_task_wdt_config_t cfg = { .timeout_ms = WDT_TIMEOUT_S * 1000, .idle_core_mask = (1 << portNUM_PROCESSORS) - 1, .trigger_panic = true };
    esp_task_wdt_init(&cfg);
#else
    esp_task_wdt_init(WDT_TIMEOUT_S, true);
#endif
    esp_task_wdt_add(NULL);
}

String htmlEscape(const String & s) { String r = s; r.replace("&", "&amp;"); r.replace("<", "&lt;"); r.replace(">", "&gt;"); r.replace("\"", "&quot;"); r.replace("'", "&#39;"); return r; }
const char CONFIG_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AMF F-Box Setup</title><style>body{font-family:Consolas,monospace;background:#1e1e1e;color:#d4d4d4;margin:20px}h2{color:#569cd6}h3{color:#4ec9b0;margin-top:24px}label{display:block;margin:10px 0 4px}input{width:280px;padding:8px;background:#2d2d2d;color:#fff;border:1px solid #444;border-radius:3px}button{background:#0e639c;color:#fff;border:none;padding:8px 18px;margin-top:12px;cursor:pointer;font-family:inherit;border-radius:3px}.msg{margin-top:12px;color:#4ec9b0}.warn{color:#ce9178;font-size:12px}code{color:#ce9178}table{border-collapse:collapse}td{padding:3px 10px;font-size:12px}</style></head><body>
<h2>AMF F-Box v7.3.0 - Configuration</h2>
<h3>Lane</h3><form action="/save_lane" method="POST"><label>Lane ID:</label><input type="text" name="lane_id" value="%LANE_ID%" placeholder="lane1" required maxlength="23"><button type="submit">Save &amp; Reboot</button></form>
<h3>Server</h3><form action="/save" method="POST"><label>Server IP:</label><input type="text" name="ip" value="%SERVER_IP%" placeholder="192.168.1.100" required><button type="submit">Save &amp; Reboot</button></form>
<h3>Static IP (optional)</h3><form action="/save_static" method="POST"><label>Board IP:</label> <input type="text" name="static_ip" value="%STATIC_IP%" placeholder="192.168.1.101"><label>Gateway:</label> <input type="text" name="gateway" value="%GATEWAY%" placeholder="192.168.1.1"><label>Subnet:</label> <input type="text" name="subnet" value="%SUBNET%" placeholder="255.255.255.0"><button type="submit">Save &amp; Reboot</button></form>
<p class="msg">%MESSAGE%</p></body></html>)rawliteral";

void handleRoot() {
    String page = FPSTR(CONFIG_HTML);
    page.replace("%LANE_ID%", htmlEscape(String(laneIdBuf))); page.replace("%SERVER_IP%", htmlEscape(server_ip));
    prefs.begin("config", true);
    page.replace("%STATIC_IP%", htmlEscape(prefs.getString("static_ip", "")));
    page.replace("%GATEWAY%", htmlEscape(prefs.getString("gateway", "")));
    page.replace("%SUBNET%", htmlEscape(prefs.getString("subnet", "")));
    prefs.end();
    page.replace("%MESSAGE%", serverConfigured ? "Server configured." : "Not configured yet.");
    http.send(200, "text/html", page);
}
void handleSaveLane() {
    if (!http.hasArg("lane_id")) { http.send(400, "text/plain", "Missing 'lane_id'"); return; }
    String lane = http.arg("lane_id"); lane.trim();
    if (lane.length() == 0 || lane.length() >= sizeof(laneIdBuf)) { http.send(400, "text/plain", "Bad lane_id"); return; }
    prefs.begin("config", false); prefs.putString("lane_id", lane); prefs.end();
    http.send(200, "text/html", "<html><body><h2>Lane ID saved. Rebooting...</h2></body></html>");
    scheduleReboot(1500);
}
void handleSave() {
    if (!http.hasArg("ip")) { http.send(400, "text/plain", "Missing 'ip'"); return; }
    String newIp = http.arg("ip"); newIp.trim(); IPAddress _tmp;
    if (!_tmp.fromString(newIp)) { http.send(400, "text/plain", "Invalid IP"); return; }
    saveServerIP(newIp);
    http.send(200, "text/html", "<html><body><h2>Server IP saved. Rebooting...</h2></body></html>");
    scheduleReboot(1500);
}
void handleSaveStatic() {
    String ip = http.hasArg("static_ip") ? http.arg("static_ip") : "";
    String gw = http.hasArg("gateway") ? http.arg("gateway") : "";
    String sn = http.hasArg("subnet") ? http.arg("subnet") : "";
    saveStaticIP(ip, gw, sn);
    http.send(200, "text/html", "<html><body><h2>Static IP saved. Rebooting...</h2></body></html>");
    scheduleReboot(1500);
}
void setupHttpServer() {
    http.on("/", HTTP_GET, handleRoot); http.on("/save_lane", HTTP_POST, handleSaveLane);
    http.on("/save", HTTP_POST, handleSave); http.on("/save_static", HTTP_POST, handleSaveStatic);
    http.onNotFound([](){ http.send(404, "text/plain", "not found"); });
    http.begin();
}

void setup() {
    Serial.begin(115200); delay(200);
    esp_reset_reason_t rr = esp_reset_reason();
    const char* rrStr = (rr == ESP_RST_BROWNOUT) ? "BROWNOUT" : (rr == ESP_RST_WDT || rr == ESP_RST_TASK_WDT) ? "WDT" : (rr == ESP_RST_SW) ? "SW" : (rr == ESP_RST_POWERON) ? "POWERON" : "OTHER";
    Serial.printf("[BOOT] === AMF F-Box v%s (reset=%s) ===\n", FW_VERSION, rrStr);
    uint64_t _m = ESP.getEfuseMac() & 0xFFFFULL;
    snprintf(otaHost, sizeof(otaHost), "amf-fbox-%04X", (unsigned)_m);

    pinMode(PIN_LED, OUTPUT); digitalWrite(PIN_LED, LOW);
    digitalWrite(PIN_LAMP, RELAY_OFF_LEVEL); pinMode(PIN_LAMP, OUTPUT);
    for (int i = 0; i < 3; i++) { digitalWrite(relayPins[i], RELAY_OFF_LEVEL); pinMode(relayPins[i], OUTPUT); }

    pinMode(PIN_BD1, INPUT_PULLUP); pinMode(PIN_BD2, INPUT_PULLUP);
#if PIN_FOL >= 0
    pinMode(PIN_FOL, INPUT_PULLUP);
#endif
    pinMode(PIN_2ND, INPUT_PULLUP);

    _loadPolarity(); _reattachInterrupts(true);
    _foulMaskUntil = millis() + FOUL_BLANK_BOOT_MS;
    _inputMaskUntil = millis() + INPUT_BOOT_BLANK_MS;

    loadServerIP(); loadStaticIP(); loadLaneId(); loadDeviceId();
    prefs.begin("config", true);
    _idleTimeoutMs = prefs.getUInt("pwr_save_ms", PWR_TIMEOUT_MS);
    _bd2WaitMs = prefs.getUInt("t_bd2", SAFE_BD2_WAIT_MS);
    _safetyToPinsMs = prefs.getUInt("t_topins", SAFE_TO_PINS_MS);
    _postImpactMs = prefs.getUInt("t_post", POST_IMPACT_MS);
    _foulLockMs = prefs.getUInt("t_foul", FOUL_CYC_LOCK_MS);
    _safeGuardMs = prefs.getUInt("t_guard", SAFE_GUARD_MS);
    prefs.end();

    WiFi.onEvent(onWifiEvent); WiFi.mode(WIFI_STA); WiFi.setTxPower(WIFI_TX_POWER); WiFi.setSleep(false);
    WiFi.setHostname(otaHost);
    if (staticIPConfigured) { if (!WiFi.config(staticIP, gateway, subnet, gateway)) staticIPConfigured = false; }

    // v6.5.4: Restored WIFI_SSID_ALT support
    struct WifiCandidate { const char* ssid; const char* pass; };
    WifiCandidate wifiNets[] = {
        { WIFI_SSID, WIFI_PASS },
#ifdef WIFI_SSID_ALT
        { WIFI_SSID_ALT, WIFI_PASS_ALT },
#endif
    };
    bool wifiConnected = false;
    for (const auto &net : wifiNets) {
        WiFi.begin(net.ssid, net.pass);
        unsigned long start = millis();
        while (WiFi.status() != WL_CONNECTED && millis() - start < 12000) { delay(500); }
        if (WiFi.status() == WL_CONNECTED) { wifiConnected = true; break; }
        WiFi.disconnect(true); delay(300);
    }
    if (!wifiConnected) {
        WiFiManager wm; wm.setConfigPortalTimeout(180); wm.setHostname(otaHost);
        if (!wm.autoConnect(AP_SSID, AP_PASS)) ESP.restart();
    }

    ArduinoOTA.setPort(OTA_PORT); ArduinoOTA.setHostname(otaHost); ArduinoOTA.setPassword(OTA_PASS); ArduinoOTA.begin();
    udp.begin(UDP_LOCAL_PORT); udpCmd.begin(UDP_CMD_PORT);
    ws.begin(); ws.onEvent(onWsEvent);
    setupHttpServer();
    if (MDNS.begin(otaHost)) MDNS.addService("http", "tcp", HTTP_PORT);

    lastActivityMs = millis(); lastHeartbeatMs = 0;
    {
        uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
        char hello[128];
        snprintf(hello, sizeof(hello), "FBOX_HELLO:mac=%04X%08X:lane=%s:ver=%s",
                 (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF), laneIdBuf, FW_VERSION);
        udp.beginPacket("255.255.255.255", UDP_PC_PORT);
        udp.write((const uint8_t*)hello, strlen(hello));
        udp.endPacket();
    }
    initWatchdog();
}

void loop() {
    if (_edgeTakeoverActive && _primaryServerIpStr.length() > 0 && (millis() - _edgeLastPingMs) > 25000UL) {
        server_ip = _primaryServerIpStr;
        _edgeTakeoverActive = false;
        Serial.printf("[EDGE] Auto-restored primary server -> %s\n", server_ip.c_str());
    }
    esp_task_wdt_reset(); ArduinoOTA.handle(); ws.loop(); http.handleClient();
    if (_rebootPending && (int32_t)(millis() - _rebootAt) >= 0) { delay(50); ESP.restart(); }

    if (!serverConfigured) {
        unsigned long now = millis();
        if (now - lastBlink >= 500) { lastBlink = now; ledState = !ledState; digitalWrite(PIN_LED, ledState ? HIGH : LOW); }
    } else digitalWrite(PIN_LED, wifiReady ? HIGH : LOW);

    handleDiscovery();
    int pktSize = udpCmd.parsePacket();
    if (pktSize > 0) {
        char buf[160]; int len = udpCmd.read(buf, sizeof(buf) - 1);
        if (len > 0) {
            buf[len] = 0;
            while (len > 0 && (buf[len-1] == '\r' || buf[len-1] == '\n')) buf[--len] = 0;
            handleServerCommand(buf, udpCmd.remoteIP(), udpCmd.remotePort());
        }
    }

    if (flagBD1) { flagBD1 = false; onBD1Trip(); }
    if (flagBD2) { flagBD2 = false; onBD2Trip(); }
    if (flagFOL) { flagFOL = false; onFOLPulse(); }
    if (flag2ND) { flag2ND = false; on2NDPulse(); }

    {
        bool bd1_now = (digitalRead(PIN_BD1) == _polBD1);
        bool bd2_now = (digitalRead(PIN_BD2) == _polBD2);
#if PIN_FOL >= 0
        bool fol_now = (digitalRead(PIN_FOL) == _polFOL);
#else
        bool fol_now = false;
#endif
        bool twond_now = (digitalRead(PIN_2ND) == _pol2ND);
        if (bd1_now != inputs.bd1) { inputs.bd1 = bd1_now; broadcastInput("BD1", bd1_now); }
        if (bd2_now != inputs.bd2) { inputs.bd2 = bd2_now; broadcastInput("BD2", bd2_now); }
        if (fol_now != inputs.fol) { inputs.fol = fol_now; broadcastInput("FOL", fol_now); }
        if (twond_now != inputs.twond) { inputs.twond = twond_now; broadcastInput("2ND", twond_now); }
    }

    tickShot();
    if (shotState == SHOT_BD2_WIN && (millis() - shot.bd1At) > _bd2WaitMs) {
        queueUdp("BD2_TIMEOUT"); shotState = SHOT_IDLE; broadcastShot();
    }

// ---- BEAM_GUARD_V1: кегля/предмет в луче (> BEAM_BLOCKED_MS, только IDLE) ----
{
    bool b1 = (digitalRead(PIN_BD1) == _polBD1);
    bool b2 = (digitalRead(PIN_BD2) == _polBD2);
    uint32_t nowB = millis();
    if (!b1) { _bd1SeenFree = true; _bd1BlockedSince = 0;
        if (_bd1BlockedReported) { _bd1BlockedReported = false; queueUdp("BEAM_CLEAR:sensor=BD1"); } }
    else if (_bd1SeenFree && shotState == SHOT_IDLE) {
        if (_bd1BlockedSince == 0) _bd1BlockedSince = nowB;
        else if (!_bd1BlockedReported && (nowB - _bd1BlockedSince > BEAM_BLOCKED_MS)) {
            _bd1BlockedReported = true;
            queueUdp("BEAM_BLOCKED:sensor=BD1");
            Serial.println("[BEAM] BD1 blocked >4s in IDLE — object on lane");
        }
    }
    if (!b2) { _bd2SeenFree = true; _bd2BlockedSince = 0;
        if (_bd2BlockedReported) { _bd2BlockedReported = false; queueUdp("BEAM_CLEAR:sensor=BD2"); } }
    else if (_bd2SeenFree && shotState == SHOT_IDLE) {
        if (_bd2BlockedSince == 0) _bd2BlockedSince = nowB;
        else if (!_bd2BlockedReported && (nowB - _bd2BlockedSince > BEAM_BLOCKED_MS)) {
            _bd2BlockedReported = true;
            queueUdp("BEAM_BLOCKED:sensor=BD2");
            Serial.println("[BEAM] BD2 blocked >4s in IDLE — object on lane");
        }
    }
}
#if PIN_FOL >= 0
    {
        bool folRaw = (digitalRead(PIN_FOL) == _polFOL);
        if (folRaw && _folStuckSince == 0) _folStuckSince = millis();
        if (!folRaw) { _folStuckSince = 0; if (_folStuckReported) { _folStuckReported = false; queueUdp("SENSOR_OK"); } }
        else if (!_folStuckReported && _folStuckSince && (millis() - _folStuckSince > 2000)) {
            _folStuckReported = true; queueUdp("SENSOR_FAULT:sensor=FOL");
        }
    }
#endif

    uint32_t now = millis();
    for (int i = 0; i < 3; i++) {
        if (relays[i].on && relays[i].offAt && (int32_t)(now - relays[i].offAt) >= 0) { relaySet(i, false, 0); broadcastRelayState(i); }
    }
    if (_lampOffAt && (int32_t)(now - _lampOffAt) >= 0) { pinWrite(PIN_LAMP, false); _lampOffAt = 0; }
    if (_mod12OffAt && (int32_t)(now - _mod12OffAt) >= 0) { pinWrite(PIN_1_2, false); _mod12OffAt = 0; }
    tickSeq();

    bool _mechCycleBusy = (_lastCycleAt != 0 && (now - _lastCycleAt) < 12000UL);
    bool _busyCycle = (shotState != SHOT_IDLE) || _seq.active || _mechCycleBusy || relays[1].on || relays[2].on || _lampOffAt != 0 || _mod12OffAt != 0;
    if (_busyCycle && relays[0].on) {
        lastActivityMs = now;
    }
    if (relays[0].on && !_busyCycle && (now - lastActivityMs > _idleTimeoutMs)) {
        relaySet(0, false, 0); broadcastRelayState(0);
        char _evt[48]; snprintf(_evt, sizeof(_evt), "PWR_TIMEOUT:timeout_s=%lu", (unsigned long)(_idleTimeoutMs / 1000UL));
        queueUdp(_evt); _wasSleeping = true;
    }

    if (wifiReady && serverConfigured && (now - lastHeartbeatMs > HEARTBEAT_MS)) {
        lastHeartbeatMs = now;
        uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
        char hb[320]; int _rssi = WiFi.RSSI();
        if (deviceIdBuf[0]) {
            snprintf(hb, sizeof(hb), "HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:did=%s:ver=%s:bd1=%d:bd2=%d:fol=%d:2nd=%d:lamp=%d:rssi=%d:drops=%lu:noise=%u.%u.%u.%u",
                laneIdBuf, (unsigned long)(now / 1000), relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
                (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF), deviceIdBuf, FW_VERSION,
                digitalRead(PIN_BD1) == _polBD1 ? 1 : 0, digitalRead(PIN_BD2) == _polBD2 ? 1 : 0,
#if PIN_FOL >= 0
                digitalRead(PIN_FOL) == _polFOL ? 1 : 0,
#else
                0,
#endif
                digitalRead(PIN_2ND) == _pol2ND ? 1 : 0, digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0, _rssi, (unsigned long)_udpDropped, (unsigned)_noiseBd1, (unsigned)_noiseBd2, (unsigned)_noiseFol, (unsigned)_noise2nd);
        } else {
            snprintf(hb, sizeof(hb), "HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:ver=%s:bd1=%d:bd2=%d:fol=%d:2nd=%d:lamp=%d:rssi=%d:drops=%lu:noise=%u.%u.%u.%u",
                laneIdBuf, (unsigned long)(now / 1000), relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
                (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF), FW_VERSION,
                digitalRead(PIN_BD1) == _polBD1 ? 1 : 0, digitalRead(PIN_BD2) == _polBD2 ? 1 : 0,
#if PIN_FOL >= 0
                digitalRead(PIN_FOL) == _polFOL ? 1 : 0,
#else
                0,
#endif
                digitalRead(PIN_2ND) == _pol2ND ? 1 : 0, digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0, _rssi, (unsigned long)_udpDropped, (unsigned)_noiseBd1, (unsigned)_noiseBd2, (unsigned)_noiseFol, (unsigned)_noise2nd);
        }
        sendUdpQuiet(hb);
        _noiseBd1 = 0; _noiseBd2 = 0; _noiseFol = 0; _noise2nd = 0;
    }
    if (wifiReady && ws.connectedClients() > 0 && (now - lastStatusBroadcast > STATUS_BROADCAST_MS)) { lastStatusBroadcast = now; broadcastStatus(); }
    if (wifiReady && serverConfigured) flushUdpQueue();
}