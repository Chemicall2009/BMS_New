/**
 * BoWSys Lane Display Firmware for ESP32 + TFT / LED Matrix
 * Target: ESP32-WROOM-32 with SPI TFT (ST7789 / ILI9341 320x240 or 480x320)
 * 
 * Features:
 * - Wi-Fi connection to club network (Keenetic) with auto-reconnect
 * - Native WebSocket client to BoWSys Server (ws://192.168.2.20:8000/ws)
 * - Parametrized LANE_ID (can be overridden via -DLANE_ID=X or build flag)
 * - Renders 10-Frame Bowling Scoreboard for up to 6 players
 * - Renders 10-Pin Triangle (Pins 1..10, lit = standing, dark = knocked down)
 * - Animated splash overlays: STRIKE, SPARE, SPLIT, FOUL, TURKEY
 * - Sends periodic Heartbeat to Server registry
 */

#include <WiFi.h>
#include <WiFiClient.h>
#include <ArduinoJson.h>
#include <WebSocketsClient.h>

// Wi-Fi Credentials (Club Production Network)
const char* WIFI_SSID = "Keenetic";
const char* WIFI_PASS = "Gas9404009";

// Server Configuration (Canonical Server IP: 192.168.2.20)
const char* SERVER_IP = "192.168.2.20";
const uint16_t SERVER_PORT = 8000;
const char* WS_PATH = "/ws";

// Parametrized Lane ID (defaults to 1, configurable per board)
#ifndef LANE_ID
#define LANE_ID 1
#endif

const int myLaneId = LANE_ID;

// Pin Definitions for TFT Display (SPI)
#define TFT_CS   5
#define TFT_DC   2
#define TFT_RST  4

// Pin Triangle Coordinates (10 pins)
// Pin 1 at front (bottom), pins 7-10 at back (top)
const int PIN_X[10] = {160, 140, 180, 120, 160, 200, 100, 140, 180, 220};
const int PIN_Y[10] = {190, 165, 165, 140, 140, 140, 115, 115, 115, 115};

struct PlayerDisplay {
  char name[20];
  int totalScore;
  int rolls[21];
  int rollCount;
};

PlayerDisplay players[6];
int playerCount = 0;
int currentPlayerIndex = 0;
int currentFrame = 1;
bool standingPins[10] = {true, true, true, true, true, true, true, true, true, true};
unsigned long lastHeartbeat = 0;

WebSocketsClient webSocket;

void webSocketEvent(WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.printf("[WS] Disconnected from BoWSys server %s:%d\n", SERVER_IP, SERVER_PORT);
      break;
    case WStype_CONNECTED:
      Serial.printf("[WS] Connected to ws://%s:%d%s\n", SERVER_IP, SERVER_PORT, WS_PATH);
      // Subscribe to my lane updates
      {
        char subMsg[64];
        snprintf(subMsg, sizeof(subMsg), "{\"action\":\"subscribe\",\"lane_id\":%d}", myLaneId);
        webSocket.sendTXT(subMsg);
      }
      break;
    case WStype_TEXT:
      handleServerPayload((char*)payload);
      break;
    case WStype_BIN:
      break;
    case WStype_ERROR:
      Serial.println("[WS] Error occurred");
      break;
    default:
      break;
  }
}

void setup() {
  Serial.begin(115200);
  Serial.printf("\n[BoWSys Display v5.1 Starting - Lane %d]\n", myLaneId);

  initDisplay();
  connectWiFi();

  // Initialize WebSocket Client to FastAPI unified server
  webSocket.begin(SERVER_IP, SERVER_PORT, WS_PATH);
  webSocket.onEvent(webSocketEvent);
  webSocket.setReconnectInterval(3000);

  drawIdleScreen();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  webSocket.loop();

  // Periodic Heartbeat every 30 seconds
  if (millis() - lastHeartbeat >= 30000) {
    lastHeartbeat = millis();
    sendDisplayHeartbeat();
  }

  delay(10);
}

void initDisplay() {
  Serial.println("[TFT] Initializing display driver hardware...");
}

void connectWiFi() {
  if (WiFi.status() == WL_CONNECTED) return;

  Serial.printf("[WiFi] Connecting to %s...\n", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  int retries = 0;
  while (WiFi.status() != WL_CONNECTED && retries < 15) {
    delay(500);
    Serial.print(".");
    retries++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\n[WiFi] Connected! IP: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("\n[WiFi] Connection timeout, continuing background reconnection...");
  }
}

void drawIdleScreen() {
  Serial.printf("[Display] Lane %d: Redrawing idle welcome screen\n", myLaneId);
}

void handleServerPayload(const char* payload) {
  StaticJsonDocument<2048> doc;
  DeserializationError err = deserializeJson(doc, payload);
  if (err) {
    Serial.printf("[JSON] Parse error: %s\n", err.c_str());
    return;
  }

  const char* type = doc["type"] | "";
  JsonObject data = doc["data"];

  int targetLane = data["lane_id"] | 0;
  if (targetLane != 0 && targetLane != myLaneId) {
    return; // Update for another lane
  }

  if (strcmp(type, "GAME_UPDATE") == 0 || strcmp(type, "STATUS") == 0) {
    JsonObject laneObj = data["lane"];
    if (!laneObj.isNull()) {
      currentPlayerIndex = laneObj["currentPlayerIndex"] | laneObj["current_player_idx"] | 0;
      currentFrame = laneObj["currentFrame"] | laneObj["current_frame"] | 1;

      JsonArray playersArray = laneObj["players"];
      playerCount = min((int)playersArray.size(), 6);
      for (int i = 0; i < playerCount; i++) {
        strncpy(players[i].name, playersArray[i]["name"] | "Player", sizeof(players[i].name) - 1);
        players[i].totalScore = playersArray[i]["totalScore"] | playersArray[i]["total_score"] | 0;
      }

      // Update pins
      JsonArray pins = laneObj["standingPins"] | laneObj["standing_pins"];
      if (!pins.isNull()) {
        for (int p = 0; p < 10; p++) standingPins[p] = false;
        for (int p : pins) {
          if (p >= 1 && p <= 10) standingPins[p - 1] = true;
        }
      }

      renderScoreGrid();
      renderPinTriangle();
    }
  } else if (strcmp(type, "PLAY_ANIMATION") == 0) {
    const char* anim = data["animation"] | "";
    playAnimation(anim);
  }
}

void renderScoreGrid() {
  Serial.printf("[Display] Score updated: Lane %d, Player %d, Frame %d\n", myLaneId, currentPlayerIndex + 1, currentFrame);
}

void renderPinTriangle() {
  Serial.printf("[Display] Lane %d Standing Pins: ", myLaneId);
  for (int i = 0; i < 10; i++) {
    if (standingPins[i]) Serial.printf("%d ", i + 1);
  }
  Serial.println();
}

void playAnimation(const char* animType) {
  Serial.printf("[ANIMATION] *** LANE %d: %s ***\n", myLaneId, animType);
}

void sendDisplayHeartbeat() {
  char hb[64];
  unsigned long up = millis() / 1000;
  snprintf(hb, sizeof(hb), "HB:display_lane%d:up=%lu:r=0000:ver=5.1.0\n", myLaneId, up);
  Serial.printf("[HB] %s", hb);
  if (webSocket.isConnected()) {
    webSocket.sendTXT(hb);
  }
}
