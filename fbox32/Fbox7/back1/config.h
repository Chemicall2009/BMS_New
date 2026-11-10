#pragma once
// =============================================================================
// AMF F-Box — Configuration v6.1.7
// =============================================================================

// ---------- ИДЕНТИФИКАЦИЯ ----------
#define LANE_ID_DEFAULT     "lane1"
#define FW_VERSION          "6.1.7"
#define OTA_HOST            "amf-fbox-01"
#define AP_SSID             "AMF-FBox-01"
#define AP_PASS             "bowling123"

// ---------- ПИНЫ ----------
#define PIN_BD1             16
#define PIN_BD2             17
#define PIN_FOL             27
#define PIN_2ND             32

#define PIN_LED             2

// ---------- ПИНЫ (ESP32_Relay_X4) ----------
#define PIN_PWR             12
#define PIN_CYC             13
#define PIN_1_2             14
#define PIN_LAMP            15 
#define PIN_SPARE           PIN_LAMP   // alias (не используется)
#define PWR_AUTO_WAKE_ON_SHOT   1

// ---------- УРОВНИ РЕЛЕ ----------
#define RELAY_ON_LEVEL      HIGH
#define RELAY_OFF_LEVEL     LOW

// ---------- v6.1.6: ЛИМИТ ОДНОВРЕМЕННО АКТИВНЫХ РЕЛЕ ----------
#define MAX_ACTIVE_RELAYS   2

// ---------- ГЕОМЕТРИЯ ДОРОЖКИ (см) ----------
#define DIST_BD1_BD2_CM     300.0f
#define DIST_BD2_PINS_CM    2600.0f

// ---------- ВАЛИДАЦИЯ СКОРОСТИ ----------
#define MIN_DT_MS           20
#define MAX_DT_MS           3500
#define MAX_TO_PINS_MS      3000
#define DEF_TO_PINS_MS      250

// ---------- ТАЙМИНГ КАМЕРЫ ----------
#define POST_IMPACT_MS      2600

// ---------- ДЕФОЛТНЫЕ ИМПУЛЬСЫ РЕЛЕ (мс) ----------
#define DEF_CYC_MS          500
#define RELAY_MAX_PULSE_MS  10000

// ---------- HALF-CYCLE SEQUENCE ----------
#define HALF_CYC_CYC_MS     300
#define HALF_CYC_GAP_MS     400
#define HALF_CYC_HALF_MS    800

// ---------- STRIKE_PULSE ----------
#define STRIKE_CYC_MS       300
#define STRIKE_GAP_MS       200
#define STRIKE_LAMP_MS      500

// ---------- АНТИДРЕБЕЗГ ВХОДОВ (мс) ----------
#define DEBOUNCE_BD_MS      500
#define DEBOUNCE_FOL_MS     500
#define DEBOUNCE_2ND_MS     200

// ---------- ТАЙМАУТЫ СОСТОЯНИЙ (RESERVED — блоки удалены как недостижимые в v6.1.6) ----------
// #define BD2_WIN_MS          7000   // перекрывается SAFE_BD2_WAIT_MS
// #define SHOT_READY_TIMEOUT  5000   // перекрывается SAFE_GUARD_MS

// ---------- ЗАЩИТНЫЕ ТАЙМЕРЫ ----------
#define SAFE_BD2_WAIT_MS    4600
#define SAFE_TO_PINS_MS     3500
#define SAFE_GUARD_MS       2500
#define FOUL_CYC_LOCK_MS    800
#define PWR_TIMEOUT_MS      20000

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

// ---------- DISCOVERY ----------
#define REDISCOVER_INTERVAL_MS  60000

// ---------- FOL EMI/SEQUENCE BLANKING ----------
#define FOUL_BLANK_AFTER_OFF_MS  500
#define FOUL_BLANK_AFTER_ON_MS   150
#define FOUL_BLANK_AFTER_SEQ_MS  2000
#define FOUL_BLANK_BOOT_MS       1000

// ---------- v6.1.6: BOOT BLANK ВХОДОВ (инвертированная логика) ----------
// При RISING-фронте датчик может «дёрнуться» HIGH при стабилизации питания
// после boot → фантомный удар. Маскируем ISR BD1/BD2/2ND в первые N мс.
#define INPUT_BOOT_BLANK_MS      1500

// =============================================================================
// device identity
// =============================================================================
#ifndef DEVICE_ID_DEFAULT
#define DEVICE_ID_DEFAULT   ""
#endif