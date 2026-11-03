// =============================================================================
// AMF Bowling — ESP32 F-Box Firmware v6.1.2
// Board: ESP32_Relay_X4, Active HIGH
// =============================================================================
//   BD1 ──300cm── BD2 ──1500cm── PinDeck
//   INPUTS:  BD1=G16  BD2=G17  FOL=G27  2ND=G32
//   RELAYS:  PWR=G12  CYC=G13  1/2=G14  LAMP/STRIKE=G15
//
// v6.1.2 changes (over v6.1.1) — brownout + FOL:
//   - CHG: WIFI_TX_POWER 19.5 → 11 dBm (peak current −100 mA, fixes brownout)
//   - CHG: HALF_CYC_GAP_MS 200 → 400 ms (power rail recovery between relays)
//   - NEW: FOUL_BLANK_AFTER_SEQ_MS=2000 — FOL masked for the whole sequence
//     plus buffer. Rake physically passes FOL sensor after HALF_CYCLE ends;
//     this is not EMI, it's mechanics, and 500 ms was not enough.
//   - FIX: pinWrite()/relaySet() now set _foulMaskUntil BEFORE digitalWrite,
//     so the mask is live when the coil kickback arrives (was set after,
//     missing the actual EMI edge).
//   - FIX: startSequence() sets the FOL mask for the full duration
//     (durA + gap + durB + FOUL_BLANK_AFTER_SEQ_MS).
//
// v6.1.1 (carried over) — EMI:
//   - FOL blanking after relay transitions (500 ms off / 150 ms on)
//   - boot-time mask (1000 ms)
//   - removed duplicate broadcastUdp() in SET_IDLE_TIMEOUT
//
// v6.1.0 (carried over) — additive only, contract preserved:
//   - FBOX_HELLO discovery, auto-adopt server IP from private PING
//   - STRIKE_PULSE (CYC → gap → LAMP on G15), RESET, GET_PINS
//   - G15 is PIN_LAMP, not spare; universal SeqState FSM
//
// v6.0.12 (carried over):
//   - SET_IDLE_TIMEOUT, PWR_TIMEOUT:timeout_s=<sec>
//   - HALF_CYCLE = CYC(300ms) → gap → 1/2(800ms), non-blocking
//   - distance 300cm, kmh= in BD2_TRIP/SHOT_NOW
//   - BD2 fallback, local wake-up, WS was_sleeping
//   - SET_LANE:lane<N>, mac in HB, lane_id in NVS
//   - static IP, PONG direct, WiFi 19.5dBm (overridden in v6.1.2), SET_SERVER protected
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
bool ledState = false;

bool _wasSleeping = false;
volatile uint32_t _foulCycAt = 0;

// v6.1.1/6.1.2: FOL blanking — ISR ignores FOL while millis() < _foulMaskUntil
volatile uint32_t _foulMaskUntil = 0;

// v6.0.12: runtime idle timeout (NVS-overridable via SET_IDLE_TIMEOUT)
uint32_t _idleTimeoutMs = PWR_TIMEOUT_MS;

struct RelayState { bool on; uint32_t offAt; };
RelayState relays[3] = { {false,0},{false,0},{false,0} };

// v6.1.0: universal relay sequence (replaces v6.0.9 HalfCycleSeq)
//   stage 0 = idle, 1 = pinA on, 2 = gap, 3 = pinB on
struct SeqState {
  bool     active;
  uint8_t  stage;
  uint8_t  pinA, pinB;
  uint32_t durA, durB, gap;
  uint32_t at;        // next stage timestamp (millis)
};
SeqState _seq = { false, 0, 0, 0, 0, 0, 0, 0 };

// v6.1.0: discovery
static uint32_t _lastDiscoveryMs = 0;

volatile bool flagBD1 = false;
volatile bool flagBD2 = false;
volatile bool flagFOL = false;
volatile bool flag2ND = false;
volatile uint32_t lastBD1Trig = 0;
volatile uint32_t lastBD2Trig = 0;
volatile uint32_t lastFOLTrig = 0;
volatile uint32_t last2NDTrig = 0;

struct InputState { bool bd1; bool bd2; bool fol; bool twond; };
InputState inputs = { false, false, false, false };

enum ShotState { SHOT_IDLE, SHOT_BD2_WIN, SHOT_TIMING, SHOT_READY };
ShotState shotState = SHOT_IDLE;

struct ShotInfo {
  uint32_t bd1At, bd2At, t12Ms, speedCms, toPinsMs, snapshotAt;
} shot = { 0, 0, 0, 0, 0, 0 };

uint32_t shotReadyAt = 0;

struct UdpMsg { char text[64]; };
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
void saveServerIP(const String& ip);
void saveStaticIP(const String& ip, const String& gw, const String& sn);
void handleServerCommand(const char* cmd, IPAddress remote_ip, uint16_t remote_port);
void sendPongTo(IPAddress ip, uint16_t port);
void sendServerSetTo(IPAddress ip, uint16_t port);
void sendUdpQuiet(const char* s);
void sendUdpNow(const char* s);
void queueUdp(const char* s);
void buildStatusJson(char* buf, size_t sz);
void broadcastStatus();
void startSequence(uint8_t pinA, uint32_t durA, uint32_t gap,
                   uint8_t pinB, uint32_t durB);
void pinWrite(uint8_t pin, bool on);

// ---------- ISR ----------
void IRAM_ATTR isrBD1() {
  uint32_t now = millis();
  if (now - lastBD1Trig > DEBOUNCE_BD_MS) { flagBD1 = true; lastBD1Trig = now; }
}
void IRAM_ATTR isrBD2() {
  uint32_t now = millis();
  if (now - lastBD2Trig > DEBOUNCE_BD_MS) { flagBD2 = true; lastBD2Trig = now; }
}
void IRAM_ATTR isrFOL() {
  uint32_t now = millis();
  if (now < _foulMaskUntil) return;   // v6.1.1/2: EMI + rake-passage mask
  if (now - lastFOLTrig > DEBOUNCE_FOL_MS) { flagFOL = true; lastFOLTrig = now; }
}
void IRAM_ATTR isr2ND() {
  uint32_t now = millis();
  if (now - last2NDTrig > DEBOUNCE_2ND_MS) { flag2ND = true; last2NDTrig = now; }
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

void saveServerIP(const String& ip) {
  prefs.begin("config", false);
  prefs.putString("server_ip", ip);
  prefs.end();
  server_ip = ip;
  serverConfigured = (ip.length() > 0);
}
void saveStaticIP(const String& ip, const String& gw, const String& sn) {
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
  if (udpQCount >= UDP_QUEUE_MAX) { Serial.printf("[ERR] UDP queue full: %s\n", s); return; }
  size_t i = (udpQHead + udpQCount) % UDP_QUEUE_MAX;
  strncpy(udpQ[i].text, s, sizeof(udpQ[i].text)-1);
  udpQ[i].text[sizeof(udpQ[i].text)-1] = 0;
  udpQCount++;
  Serial.printf("[UDP…] queued: %s\n", s);
  broadcastUdp(s);   // NB: sendUdpNow path also emits UDP_OUT; do not call broadcastUdp again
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
void relaySet(uint8_t idx, bool on, uint32_t durMs) {
  // v6.1.2: mask BEFORE toggle — coil kickback fires µs after digitalWrite
  _foulMaskUntil = millis() + (on ? FOUL_BLANK_AFTER_ON_MS : FOUL_BLANK_AFTER_OFF_MS);
  digitalWrite(relayPins[idx], on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
  relays[idx].on = on;
  relays[idx].offAt = (on && durMs > 0) ? (millis() + durMs) : 0;
  Serial.printf("[RELAY] %s → %d%s\n", relayNames[idx], on?1:0, durMs?" (pulse)":"");
}

// v6.1.0: universal pin writer (PWR/CYC/1_2 → relay state; LAMP → GPIO only)
void pinWrite(uint8_t pin, bool on) {
  // v6.1.2: mask BEFORE toggle
  _foulMaskUntil = millis() + (on ? FOUL_BLANK_AFTER_ON_MS : FOUL_BLANK_AFTER_OFF_MS);
  digitalWrite(pin, on ? RELAY_ON_LEVEL : RELAY_OFF_LEVEL);
  int idx = (pin == PIN_PWR) ? 0 : (pin == PIN_CYC) ? 1 : (pin == PIN_1_2) ? 2 : -1;
  if (idx >= 0) {
    relays[idx].on    = on;
    relays[idx].offAt = 0;   // sequence manages its own timing
    broadcastRelayState(idx);
  } else if (pin == PIN_LAMP) {
    Serial.printf("[LAMP] STRIKE → %d\n", on ? 1 : 0);
  }
}

// v6.1.0: generic sequence — pinA(durA) → gap → pinB(durB)
void startSequence(uint8_t pinA, uint32_t durA, uint32_t gap,
                   uint8_t pinB, uint32_t durB) {
  if (_seq.active) {
    Serial.println("[SEQ] busy, ignored");
    return;
  }
  // v6.1.2: mask FOL for the WHOLE sequence + buffer.
  // The rake physically passes the FOL sensor hundreds of ms after a relay
  // turns off — this is mechanics, not EMI, and requires a sequence-aware mask.
  uint32_t total_ms = durA + gap + durB + FOUL_BLANK_AFTER_SEQ_MS;
  _foulMaskUntil = millis() + total_ms;
  _seq.pinA = pinA; _seq.durA = durA;
  _seq.pinB = pinB; _seq.durB = durB;
  _seq.gap  = gap;
  _seq.at   = millis();
  _seq.stage = 1;
  _seq.active = true;
  pinWrite(pinA, true);
  Serial.printf("[SEQ] A=%u dur=%lu → gap=%lu → B=%u dur=%lu (FOL masked %lums)\n",
                pinA, (unsigned long)durA, (unsigned long)gap,
                pinB, (unsigned long)durB, (unsigned long)total_ms);
}

// v6.1.0: sequence tick — drives HALF_CYCLE and STRIKE_PULSE
void tickSeq() {
  if (!_seq.active) return;
  uint32_t now = millis();
  switch (_seq.stage) {
    case 1: // pinA on
      if (now - _seq.at >= _seq.durA) {
        pinWrite(_seq.pinA, false);
        _seq.at = now;
        _seq.stage = 2;
      }
      break;
    case 2: // gap
      if (now - _seq.at >= _seq.gap) {
        pinWrite(_seq.pinB, true);
        _seq.at = now;
        _seq.stage = 3;
      }
      break;
    case 3: // pinB on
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

void startHalfCycle() {
  startSequence(PIN_CYC, HALF_CYC_CYC_MS, HALF_CYC_GAP_MS, PIN_1_2, HALF_CYC_HALF_MS);
}
void startStrikePulse() {
  startSequence(PIN_CYC, STRIKE_CYC_MS, STRIKE_GAP_MS, PIN_LAMP, STRIKE_LAMP_MS);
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
  char buf[192];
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
    "\"uptime\":%lu,\"server\":\"%s\",\"did\":\"%s\",\"ver\":\"%s\"}",
    laneIdBuf,
    (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
    relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
    inputs.bd1?1u:0u, inputs.bd2?1u:0u, inputs.fol?1u:0u, inputs.twond?1u:0u,
    shotStateStr(),
    (unsigned)shot.speedCms, (unsigned)shot.toPinsMs, (unsigned)shot.t12Ms,
    (int)_wasSleeping, (int)_seq.stage, (unsigned long)_idleTimeoutMs,
    (unsigned long)(millis()/1000), server_ip.c_str(), deviceIdBuf, FW_VERSION);
}
void sendStatusTo(uint8_t num) {
  char buf[560];
  buildStatusJson(buf, sizeof(buf));
  ws.sendTXT(num, buf);
}
void broadcastStatus() {
  if (ws.connectedClients() == 0) return;
  char buf[560];
  buildStatusJson(buf, sizeof(buf));
  ws.broadcastTXT(buf);
}

// ---------- Shot state machine ----------
void markActivity() { lastActivityMs = millis(); }

void onBD1Trip() {
  // v6.1.3: unconditional PWR wake — any BD1 trip implies a real shot
  if (!relays[0].on) {
    bool was_asleep = _wasSleeping;
    Serial.printf("[PWR] BD1 wake (%s)\n", was_asleep ? "from sleep" : "was OFF");
    relaySet(0, true, 0);
    broadcastRelayState(0);
    if (was_asleep) queueUdp("PWR_WAKEUP_LOCAL");
    queueUdp("PWR_ON");
    _wasSleeping = false;
    markActivity();
  }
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
  Serial.println("[SHOT] BD1 → BD2 window open (7s)");
}

void onBD2Trip() {
  if (shotState == SHOT_IDLE) {
    // v6.1.3: also wake PWR on BD2-fallback (ball thrown without BD1)
    if (!relays[0].on) {
      bool was_asleep = _wasSleeping;
      Serial.printf("[PWR] BD2-fallback wake (%s)\n", was_asleep ? "from sleep" : "was OFF");
      relaySet(0, true, 0);
      broadcastRelayState(0);
      if (was_asleep) queueUdp("PWR_WAKEUP_LOCAL");
      queueUdp("PWR_ON");
      _wasSleeping = false;
      markActivity();
    }
    Serial.println("[BD2] fallback: BD1 missed, using BD2 only");
    return;
  }
  // v6.1.3: state guard — reject BD2 if shot already processed
  if (shotState != SHOT_BD2_WIN) {
    Serial.printf("[BD2] ignored — state=%s\n", shotStateStr());
    return;
  }
  shot.bd2At = millis();
  shot.t12Ms = shot.bd2At - shot.bd1At;

  bool speedValid = (shot.t12Ms >= MIN_DT_MS && shot.t12Ms <= MAX_DT_MS);
  if (speedValid) {
    shot.speedCms = (uint32_t)((DIST_BD1_BD2_CM * 1000.0f) / shot.t12Ms);
    shot.toPinsMs = (uint32_t)((DIST_BD2_PINS_CM * 1000.0f) / (float)shot.speedCms);
    if (shot.toPinsMs > MAX_TO_PINS_MS) shot.toPinsMs = MAX_TO_PINS_MS;
  } else {
    shot.speedCms = 0;
    shot.toPinsMs = DEF_TO_PINS_MS;
    Serial.printf("[SHOT] t12=%lums outside [%u..%u] → speed rejected\n",
                  (unsigned long)shot.t12Ms, MIN_DT_MS, MAX_DT_MS);
  }
  shot.snapshotAt = shot.bd2At + shot.toPinsMs + POST_IMPACT_MS;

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
  if (shotState == SHOT_IDLE) return;
  uint32_t now = millis();

  if (shotState == SHOT_BD2_WIN && (now - shot.bd1At) >= BD2_WIN_MS) {
    queueUdp("BD2_TIMEOUT");
    shotState = SHOT_IDLE;
    broadcastShot();
    return;
  }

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

  if (shotState == SHOT_READY && (now - shotReadyAt) > SHOT_READY_TIMEOUT) {
    queueUdp("SHOT_TIMEOUT");
    shotState = SHOT_IDLE;
    broadcastShot();
  }
}

// ---------- v6.1.0: discovery ----------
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

  // --- SET_IDLE_TIMEOUT:<sec> ---
  if (strncmp(cmd, "SET_IDLE_TIMEOUT:", 17) == 0) {
    long sec = atol(cmd + 17);
    if (sec >= 10 && sec <= 3600) {
      _idleTimeoutMs = (uint32_t)sec * 1000UL;
      prefs.begin("config", false);
      prefs.putUInt("idle_timeout_ms", _idleTimeoutMs);
      prefs.end();
      Serial.printf("[SET_IDLE_TIMEOUT] → %lds (saved)\n", sec);
      char evt[48];
      snprintf(evt, sizeof(evt), "IDLE_TIMEOUT_SET:%ld", sec);
      queueUdp(evt);   // v6.1.1: queueUdp emits UDP_OUT; do NOT call broadcastUdp again
    } else {
      Serial.printf("[SET_IDLE_TIMEOUT] rejected: %ld (range 10..3600)\n", sec);
    }
    return;
  }

  // --- SET_SERVER:<ip> ---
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
    Serial.printf("[NVS] server_ip set via UDP → %s, rebooting in 2s\n", newIpStr.c_str());
    sendServerSetTo(remote_ip, remote_port);
    delay(200);
    ESP.restart();
    return;
  }

  // --- SET_DEVICE_ID:<id> (v6.1.3) ---
  if (strncmp(cmd, "SET_DEVICE_ID:", 14) == 0) {
    const char* id = cmd + 14;
    size_t len = strlen(id);
    if (len > 16) {
      Serial.printf("[SET_DEVICE_ID] rejected: too long (%zu>16)\n", len);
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

  // --- SET_LANE:<lane_id> ---
  if (strncmp(cmd, "SET_LANE:", 9) == 0) {
    String lane = String(cmd + 9);
    lane.trim();
    if (lane.length() == 0 || lane.length() >= (int)sizeof(laneIdBuf)) {
      Serial.printf("[SET_LANE] rejected: bad lane_id '%s'\n", cmd + 9);
      return;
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

  // --- standard commands (colon split) ---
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
    relaySet(0, true, 0);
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
    // v6.1.0: single CYC pulse (contract preserved from v6.0.12)
    if (_foulCycAt != 0 && (millis() - _foulCycAt) < 2000) {
      Serial.println("[CYCLE] ignored: foul auto-CYC in last 2s");
      return;
    }
    uint32_t dur = (param > 0 && param <= (long)RELAY_MAX_PULSE_MS) ? (uint32_t)param : DEF_CYC_MS;
    relaySet(1, true, dur);
    broadcastRelayState(1);
    markActivity();
    queueUdp("CYC_PULSE");
    if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); }
  }
  else if (strcmp(buf, "HALF_CYCLE") == 0) {
    if (_foulCycAt != 0 && (millis() - _foulCycAt) < 2000) {
      Serial.println("[HALF_CYCLE] ignored: foul auto-CYC in last 2s");
      return;
    }
    startHalfCycle();
    markActivity();
    queueUdp("HALF_CYCLE_PULSE");
    if (shotState == SHOT_READY) { shotState = SHOT_IDLE; broadcastShot(); }
  }
  else if (strcmp(buf, "STRIKE_PULSE") == 0) {
    // v6.1.0: CYC 300ms → gap 200ms → LAMP 500ms
    if (_foulCycAt != 0 && (millis() - _foulCycAt) < 2000) {
      Serial.println("[STRIKE_PULSE] ignored: foul auto-CYC in last 2s");
      return;
    }
    startStrikePulse();
    markActivity();
    queueUdp("STRIKE_PULSE_SENT");
  }
  else if (strcmp(buf, "SHOT_ACK") == 0) {
    if (shotState == SHOT_READY) {
      shotState = SHOT_IDLE;
      broadcastShot();
      queueUdp("SHOT_ACKED");
    }
  }
  else if (strcmp(buf, "RESET") == 0) {
    // v6.1.0: hard reset all relays + sequence
    for (int i = 0; i < 3; i++) { relaySet(i, false, 0); broadcastRelayState(i); }
    pinWrite(PIN_LAMP, false);
    _seq.active = false;
    _seq.stage  = 0;
    queueUdp("RESET_DONE");
    markActivity();
    Serial.println("[RESET] all relays off, sequence idle");
  }
  else if (strcmp(buf, "GET_PINS") == 0) {
    // v6.1.0: on-demand PINS telemetry (direct reply, no polling)
    char pkt[256];
    snprintf(pkt, sizeof(pkt),
      "PINS:bd1=%d:bd2=%d:fol=%d:2nd=%d:pwr=%d:cyc=%d:1_2=%d:lamp=%d:shot=%d:uptime=%lu:ver=%s",
      digitalRead(PIN_BD1) == LOW ? 1 : 0,
      digitalRead(PIN_BD2) == LOW ? 1 : 0,
      digitalRead(PIN_FOL) == LOW ? 1 : 0,
      digitalRead(PIN_2ND) == LOW ? 1 : 0,
      relays[0].on ? 1 : 0,
      relays[1].on ? 1 : 0,
      relays[2].on ? 1 : 0,
      digitalRead(PIN_LAMP) == RELAY_ON_LEVEL ? 1 : 0,
      (shotState != SHOT_IDLE) ? 1 : 0,
      (unsigned long)(millis() / 1000),
      FW_VERSION);
    udpCmd.beginPacket(remote_ip, remote_port);
    udpCmd.write((const uint8_t*)pkt, strlen(pkt));
    udpCmd.endPacket();
    Serial.printf("[UDP←] %s → %s:%u (direct)\n",
                  pkt, remote_ip.toString().c_str(), remote_port);
    broadcastUdp(pkt);
  }
  else if (strcmp(buf, "PING") == 0) {
    // v6.1.0: auto-adopt server IP (only private ranges, only if not configured)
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
    Serial.printf("[UDP<-] unknown: %s\n", buf);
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
    relaySet(relay-1, st==1, (uint32_t)dur);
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
  esp_task_wdt_deinit();
  esp_task_wdt_config_t cfg = {
    .timeout_ms     = WDT_TIMEOUT_S * 1000,
    .idle_core_mask = (1 << portNUM_PROCESSORS) - 1,
    .trigger_panic  = true,
  };
  esp_task_wdt_init(&cfg);
#else
  esp_task_wdt_init(WDT_TIMEOUT_S, true);
#endif
  esp_task_wdt_add(NULL);
}

// =============================================================================
// Config page
// =============================================================================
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
<h2>AMF F-Box v6.1.2 — Configuration</h2>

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
  <label>Board IP:</label><input type="text" name="static_ip" value="%STATIC_IP%" placeholder="192.168.1.101">
  <label>Gateway:</label><input type="text" name="gateway" value="%GATEWAY%" placeholder="192.168.1.1">
  <label>Subnet:</label><input type="text" name="subnet" value="%SUBNET%" placeholder="255.255.255.0">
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
  page.replace("%LANE_ID%", laneIdBuf);
  page.replace("%SERVER_IP%", server_ip);
  prefs.begin("config", true);
  page.replace("%STATIC_IP%", prefs.getString("static_ip", ""));
  page.replace("%GATEWAY%",   prefs.getString("gateway", ""));
  page.replace("%SUBNET%",    prefs.getString("subnet", ""));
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
    "<h2>Lane ID saved: " + lane + "</h2><p>Rebooting...</p></body></html>");
  delay(2000);
  ESP.restart();
}
void handleSave() {
  if (!http.hasArg("ip")) { http.send(400, "text/plain", "Missing 'ip'"); return; }
  String newIp = http.arg("ip");
  saveServerIP(newIp);
  http.send(200, "text/html",
    "<html><body style='font-family:monospace;background:#1e1e1e;color:#d4d4d4;padding:20px'>"
    "<h2>Server IP saved: " + newIp + "</h2><p>Rebooting...</p></body></html>");
  delay(2000);
  ESP.restart();
}
void handleSaveStatic() {
  String ip = http.hasArg("static_ip") ? http.arg("static_ip") : "";
  String gw = http.hasArg("gateway")   ? http.arg("gateway")   : "";
  String sn = http.hasArg("subnet")    ? http.arg("subnet")    : "";
  saveStaticIP(ip, gw, sn);
  http.send(200, "text/html",
    "<html><body style='font-family:monospace;background:#1e1e1e;color:#d4d4d4;padding:20px'>"
    "<h2>Static IP saved</h2><p>Rebooting...</p></body></html>");
  delay(2000);
  ESP.restart();
}
void setupHttpServer() {
  http.on("/", HTTP_GET, handleRoot);
  http.on("/save_lane", HTTP_POST, handleSaveLane);
  http.on("/save", HTTP_POST, handleSave);
  http.on("/save_static", HTTP_POST, handleSaveStatic);
  http.onNotFound([]() { http.send(404, "text/plain", "not found"); });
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
  Serial.println("[BOOT] === AMF F-Box v6.1.3 ===");
  Serial.printf("[BOOT] reset_reason: %d\n", (int)esp_reset_reason());

  pinMode(PIN_LED, OUTPUT);
  digitalWrite(PIN_LED, LOW);

  // v6.1.0: G15 is PIN_LAMP (STRIKE_PULSE relay)
  pinMode(PIN_LAMP, OUTPUT);
  digitalWrite(PIN_LAMP, RELAY_OFF_LEVEL);

  for (int i = 0; i < 3; i++) {
    digitalWrite(relayPins[i], RELAY_OFF_LEVEL);
    pinMode(relayPins[i], OUTPUT);
  }
  Serial.println("[BOOT] relays OFF: PWR CYC 1/2 (G15=LAMP/STRIKE)");

  pinMode(PIN_BD1, INPUT_PULLUP);
  pinMode(PIN_BD2, INPUT_PULLUP);
  pinMode(PIN_FOL, INPUT_PULLUP);
  pinMode(PIN_2ND, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_BD1), isrBD1, FALLING);
  attachInterrupt(digitalPinToInterrupt(PIN_BD2), isrBD2, FALLING);
  attachInterrupt(digitalPinToInterrupt(PIN_FOL), isrFOL, FALLING);
  attachInterrupt(digitalPinToInterrupt(PIN_2ND), isr2ND, FALLING);
  Serial.println("[BOOT] inputs: BD1=G16 BD2=G17 FOL=G27 2ND=G32");

  // v6.1.2: mask FOL during boot (relay init settle)
  _foulMaskUntil = millis() + FOUL_BLANK_BOOT_MS;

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

  loadServerIP();
  loadStaticIP();
  loadLaneId();
  loadDeviceId();

  prefs.begin("config", true);
  _idleTimeoutMs = prefs.getUInt("idle_timeout_ms", PWR_TIMEOUT_MS);
  prefs.end();
  Serial.printf("[BOOT] idle_timeout_ms = %lu (%.0fs)\n",
                (unsigned long)_idleTimeoutMs, _idleTimeoutMs / 1000.0f);

  WiFi.onEvent(onWifiEvent);
  WiFi.mode(WIFI_STA);
  WiFi.setTxPower(WIFI_TX_POWER);
  Serial.printf("[WIFI] TX power: %d (=%.2f dBm)\n",
                (int)WiFi.getTxPower(), (float)WiFi.getTxPower() * 0.25f);
  WiFi.setHostname(OTA_HOST);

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

  Serial.printf("[WIFI] try \"%s\"...\n", WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
    delay(500); Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WIFI] fallback → AP portal");
    WiFi.disconnect(true); delay(500);
    WiFiManager wm;
    wm.setConfigPortalTimeout(180);
    wm.setHostname(OTA_HOST);
    if (staticIPConfigured) wm.setSTAStaticIPConfig(staticIP, gateway, subnet);
    if (!wm.autoConnect(AP_SSID, AP_PASS)) ESP.restart();
  }

  ArduinoOTA.setPort(OTA_PORT);
  ArduinoOTA.setHostname(OTA_HOST);
  ArduinoOTA.setPassword(OTA_PASS);
  ArduinoOTA.begin();

  udp.begin(UDP_LOCAL_PORT);
  udpCmd.begin(UDP_CMD_PORT);
  Serial.printf("[UDP] events→:%u  commands←:%u\n", UDP_PC_PORT, UDP_CMD_PORT);

  ws.begin();
  ws.onEvent(onWsEvent);
  Serial.printf("[WS] debug on :%u\n", WS_PORT);
  setupHttpServer();

  if (MDNS.begin(OTA_HOST)) {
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

  if (!serverConfigured) {
    unsigned long now = millis();
    if (now - lastBlink >= 500) { lastBlink = now; ledState = !ledState;
      digitalWrite(PIN_LED, ledState ? HIGH : LOW); }
  } else if (wifiReady) {
    digitalWrite(PIN_LED, HIGH);
  } else {
    digitalWrite(PIN_LED, LOW);
  }

  // v6.1.0: discovery (broadcast FBOX_HELLO when not configured)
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

  if (flagBD1) { flagBD1 = false; inputs.bd1 = true; broadcastInput("BD1", true); onBD1Trip();
                 inputs.bd1 = false; broadcastInput("BD1", false); }
  if (flagBD2) { flagBD2 = false; inputs.bd2 = true; broadcastInput("BD2", true); onBD2Trip();
                 inputs.bd2 = false; broadcastInput("BD2", false); }
  if (flagFOL) { flagFOL = false; inputs.fol = true; broadcastInput("FOL", true); onFOLPulse();
                 inputs.fol = false; broadcastInput("FOL", false); }
  if (flag2ND) { flag2ND = false; inputs.twond = true; broadcastInput("2ND", true); on2NDPulse();
                 inputs.twond = false; broadcastInput("2ND", false); }

  tickShot();

  uint32_t now = millis();

  // Relay auto-off (PWR/CYC/1_2) — for CYCLE command with duration
  for (int i = 0; i < 3; i++) {
    if (relays[i].on && relays[i].offAt && (int32_t)(now - relays[i].offAt) >= 0) {
      relaySet(i, false, 0);
      broadcastRelayState(i);
    }
  }

  // v6.1.0: universal relay sequence (HALF_CYCLE / STRIKE_PULSE)
  tickSeq();

  // v6.0.12: idle auto-off uses runtime _idleTimeoutMs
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

  if (wifiReady && serverConfigured && (now - lastHeartbeatMs > HEARTBEAT_MS)) {
    lastHeartbeatMs = now;
    uint64_t mac = ESP.getEfuseMac() & 0xFFFFFFFFFFFFULL;
    char hb[144];
    if (deviceIdBuf[0]) {
      snprintf(hb, sizeof(hb),
               "HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:did=%s:ver=%s",
               laneIdBuf, (unsigned long)(now / 1000),
               relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
               (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
               deviceIdBuf, FW_VERSION);
    } else {
      snprintf(hb, sizeof(hb),
               "HB:%s:up=%lu:r=0%u%u%u:mac=%04X%08X:ver=%s",
               laneIdBuf, (unsigned long)(now / 1000),
               relays[0].on?1u:0u, relays[1].on?1u:0u, relays[2].on?1u:0u,
               (unsigned)((mac >> 32) & 0xFFFF), (unsigned)(mac & 0xFFFFFFFF),
               FW_VERSION);
    }
    sendUdpQuiet(hb);
  }

  if (wifiReady && ws.connectedClients() > 0 && (now - lastStatusBroadcast > STATUS_BROADCAST_MS)) {
    lastStatusBroadcast = now;
    broadcastStatus();
  }

  if (wifiReady && serverConfigured) flushUdpQueue();
}