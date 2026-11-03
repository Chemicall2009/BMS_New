#pragma once

#include "esp_camera.h"

// ─────────────────────────────────────────────────────────────
// AI-Thinker ESP32-CAM (OV2640)
//
// NOTE: pins per AI-Thinker ESP32-CAM.
// If board is ESP32-S3-CAM / Freenove ESP32-S3 — REPLACE this
// entire block AND change target: esp32 → esp32s3 in sdkconfig.
// ─────────────────────────────────────────────────────────────

#define CAM_PIN_PWDN    32
#define CAM_PIN_RESET   -1
#define CAM_PIN_XCLK     0
#define CAM_PIN_SIOD    26   // SCCB SDA
#define CAM_PIN_SIOC    27   // SCCB SCL
#define CAM_PIN_D7      35
#define CAM_PIN_D6      34
#define CAM_PIN_D5      39
#define CAM_PIN_D4      36
#define CAM_PIN_D3      21
#define CAM_PIN_D2      19
#define CAM_PIN_D1      18
#define CAM_PIN_D0       5
#define CAM_PIN_VSYNC   25
#define CAM_PIN_HREF    23
#define CAM_PIN_PCLK    22

#define CAM_XCLK_HZ        20000000
#define CAM_FRAME_SIZE     FRAMESIZE_VGA    // 640x480
#define CAM_JPEG_QUALITY   12               // 0..63, lower=better
#define CAM_FB_COUNT       2

// ─────────────────────────────────────────────────────────────
// Topic helpers
// ─────────────────────────────────────────────────────────────

#define TOPIC_CAMERA_FRAME_FMT        "lane/%s/camera/frame"
#define TOPIC_CAMERA_CONN_FMT         "lane/%s/camera/connection"
#define TOPIC_CAMERA_CMD_FMT          "lane/%s/camera/cmd"

#define TOPIC_DEVICE_CMD_UPDATE_FMT   "device/%s/cmd/update"
#define TOPIC_DEVICE_CMD_REBOOT_FMT   "device/%s/cmd/reboot"

#define TOPIC_DISCOVERY_REQ           "broadcast/discovery/request"
#define TOPIC_DISCOVERY_RESP          "broadcast/discovery/response"

#define BCORE_FW_VERSION              "0.1.0"
