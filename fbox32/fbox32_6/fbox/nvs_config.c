#include "nvs_config.h"

#include "nvs.h"
#include "esp_log.h"
#include <string.h>

static const char *TAG   = "[CAM]";
static const char *NS    = "bcfg";
static char        s_lane[8] = "1";

esp_err_t nvs_config_init(void)
{
    nvs_handle_t h;
    esp_err_t err = nvs_open(NS, NVS_READONLY, &h);
    if (err == ESP_ERR_NVS_NOT_FOUND) {
        ESP_LOGI(TAG, "nvs ns '%s' absent, lane_id default = '1'", NS);
        return ESP_OK;
    }
    if (err != ESP_OK) return err;

    size_t len = sizeof(s_lane);
    err = nvs_get_str(h, "lane_id", s_lane, &len);
    nvs_close(h);

    if (err == ESP_ERR_NVS_NOT_FOUND) {
        strncpy(s_lane, "1", sizeof(s_lane) - 1);
        return ESP_OK;
    }
    return err;
}

const char *nvs_config_get_lane_id(void) { return s_lane; }
