#include "camera_init.h"
#include "wifi_manager.h"
#include "device_id.h"
#include "nvs_config.h"
#include "frame_publisher.h"
#include "mqtt_client.h"
#include "camera_config.h"

#include "esp_log.h"
#include "nvs_flash.h"

static const char *TAG = "[CAM]";

void app_main(void)
{
    ESP_LOGI(TAG, "=== BowlingCore Camera v%s ===", BCORE_FW_VERSION);

    // 1. NVS
    esp_err_t err = nvs_flash_init();
    if (err == ESP_ERR_NVS_NO_FREE_PAGES ||
        err == ESP_ERR_NVS_NEW_VERSION_FOUND) {
        ESP_ERROR_CHECK(nvs_flash_erase());
        err = nvs_flash_init();
    }
    ESP_ERROR_CHECK(err);

    // 2. Identity
    device_id_init();
    ESP_LOGI(TAG, "device serial: %s", device_id_get_serial());

    // 3. NVS config (lane_id)
    ESP_ERROR_CHECK(nvs_config_init());
    ESP_LOGI(TAG, "lane_id: %s", nvs_config_get_lane_id());

    // 4. WiFi (блокирующее до connected)
    ESP_ERROR_CHECK(wifi_manager_start());

    // 5. Camera
    ESP_ERROR_CHECK(camera_init());

    // 6. MQTT (subscribe + retained connection + LWT + discovery)
    mqtt_client_start();

    // 7. Frame publisher task (triggered by camera/cmd)
    frame_publisher_start();

    ESP_LOGI(TAG, "ready, waiting for events");
}
