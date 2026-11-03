#include "frame_publisher.h"
#include "camera_config.h"
#include "mqtt_client.h"

#include "esp_camera.h"
#include "esp_log.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/queue.h"

static const char *TAG = "[CAM]";
static QueueHandle_t s_q;

static void capture_task(void *arg)
{
    (void)arg;
    uint8_t dummy;

    while (1) {
        if (xQueueReceive(s_q, &dummy, portMAX_DELAY) != pdTRUE) continue;

        camera_fb_t *fb = esp_camera_fb_get();
        if (!fb) {
            ESP_LOGE(TAG, "esp_camera_fb_get failed");
            continue;
        }

        if (fb->format != PIXFORMAT_JPEG) {
            ESP_LOGW(TAG, "unexpected pixel format %d", fb->format);
            esp_camera_fb_return(fb);
            continue;
        }

        esp_err_t err = mqtt_client_publish_frame(
            fb->buf, fb->len, fb->width, fb->height, CAM_JPEG_QUALITY);
        if (err != ESP_OK) {
            ESP_LOGW(TAG, "publish frame failed: %s", esp_err_to_name(err));
        }

        esp_camera_fb_return(fb);
    }
}

void frame_publisher_start(void)
{
    s_q = xQueueCreate(4, sizeof(uint8_t));
    xTaskCreate(capture_task, "cam_snap", 4096, NULL, 5, NULL);
}

void frame_publisher_trigger(void)
{
    if (!s_q) return;
    uint8_t d = 0;
    if (xQueueSend(s_q, &d, 0) != pdTRUE) {
        ESP_LOGW(TAG, "capture queue full, snap dropped");
    }
}
