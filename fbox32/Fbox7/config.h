#pragma once
// =============================================================================
// AMF F-Box — Configuration v6.1.3
// =============================================================================

// ---------- ИДЕНТИФИКАЦИЯ ----------
#define LANE_ID_DEFAULT     "lane1"
#define FW_VERSION          "6.1.3"
#define OTA_HOST            "amf-fbox-01"
#define AP_SSID             "AMF-FBox-01"
#define AP_PASS             "bowling123"

// ---------- ПИНЫ (ESP32_Relay_X4) ----------
#define PIN_BD1             16
#define PIN_BD2             17
#define PIN_FOL             27
#define PIN_2ND             32
#define PIN_LED             2
#define PIN_PWR             12
#define PIN_CYC             13
#define PIN_1_2             14
#define PIN_LAMP            15        // G15 — STRIKE_PULSE (бывший spare)
#define PIN_SPARE           PIN_LAMP  // alias для совместимости
#define PWR_AUTO_WAKE_ON_SHOT   1
// ---------- УРОВНИ РЕЛЕ ----------
#define RELAY_ON_LEVEL      HIGH
#define RELAY_OFF_LEVEL     LOW

// ---------- ГЕОМЕТРИЯ ДОРОЖКИ (см) ----------
#define DIST_BD1_BD2_CM     300.0f
#define DIST_BD2_PINS_CM    1500.0f

// ---------- ВАЛИДАЦИЯ СКОРОСТИ ----------
#define MIN_DT_MS           20
#define MAX_DT_MS           2000
#define MAX_TO_PINS_MS      3000
#define DEF_TO_PINS_MS      250

// ---------- ТАЙМИНГ КАМЕРЫ ----------
#define POST_IMPACT_MS      2600

// ---------- ДЕФОЛТНЫЕ ИМПУЛЬСЫ РЕЛЕ (мс) ----------
#define DEF_CYC_MS          500
#define DEF_HALF_MS         1000
#define RELAY_MAX_PULSE_MS  10000

// ---------- HALF-CYCLE SEQUENCE ----------
#define HALF_CYC_CYC_MS     300
#define HALF_CYC_GAP_MS     400       // v6.1.2: 200 → 400 (brownout recovery)
#define HALF_CYC_HALF_MS    800

// ---------- STRIKE_PULSE (v6.1.0) ----------
#define STRIKE_CYC_MS       300
#define STRIKE_GAP_MS       200
#define STRIKE_LAMP_MS      500

// ---------- АНТИДРЕБЕЗГ ВХОДОВ (мс) ----------
#define DEBOUNCE_BD_MS      500
#define DEBOUNCE_FOL_MS     500
#define DEBOUNCE_2ND_MS     200

// ---------- ТАЙМАУТЫ СОСТОЯНИЙ (мс) ----------
#define BD2_WIN_MS          7000
#define SHOT_READY_TIMEOUT  5000
#define PWR_TIMEOUT_MS      30000

// ---------- ПЕРИОДИЧЕСКИЕ СОБЫТИЯ (мс) ----------
#define HEARTBEAT_MS        30000
#define STATUS_BROADCAST_MS 500

// ---------- WATCHDOG ----------
#define WDT_TIMEOUT_S       10

// ---------- СЕТЬ / ПОРТЫ ----------
#define UDP_PC_PORT         8888
#define UDP_LOCAL_PORT      8889
#define UDP_CMD_PORT        8890
#define WS_PORT             81
#define HTTP_PORT           80
#define OTA_PORT            3232

#define UDP_QUEUE_MAX       4
#define WIFI_TX_POWER       WIFI_POWER_11dBm   
// ---------- DISCOVERY (v6.1.0) ----------
#define REDISCOVER_INTERVAL_MS  60000

// ---------- FOL EMI/SEQUENCE BLANKING (v6.1.1/6.1.2) ----------
#define FOUL_BLANK_AFTER_OFF_MS  500    // EMI на выключении реле
#define FOUL_BLANK_AFTER_ON_MS   150    // EMI на включении
#define FOUL_BLANK_AFTER_SEQ_MS  2000   // маска после HALF_CYCLE/STRIKE_PULSE (рейк физически проходит FOL)
#define FOUL_BLANK_BOOT_MS       1000   // маска после boot

// =============================================================================
// v6.1.3 additions — device identity
// =============================================================================
// DEVICE_ID_DEFAULT: fallback если NVS пуст
// Универсальная прошивка = "" (админ задаёт через UI SET_DEVICE_ID)
// Для единичных сборок можно переопределить compile-time:
//   -DDEVICE_ID_DEFAULT="\"f0001\""
#ifndef DEVICE_ID_DEFAULT
#define DEVICE_ID_DEFAULT   ""
#endif
