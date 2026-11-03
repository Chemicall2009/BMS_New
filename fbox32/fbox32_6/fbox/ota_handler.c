#include "ota_handler.h"

#include "esp_log.h"
#include "esp_https_ota.h"
#include "esp_ota_ops.h"
#include "esp_http_client.h"
#include "cJSON.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "mbedtls/sha256.h"

#include <string.h>
#include <strings.h>

static const char *TAG = "[CAM]";

static bool is_hex64(const char *s)
{
    if (!s || strlen(s) != 64) return false;
    for (int i = 0; i < 64; i++) {
        char c = s[i];
        bool ok = (c >= '0' && c <= '9') ||
                  (c >= 'a' && c <= 'f') ||
                  (c >= 'A' && c <= 'F');
        if (!ok) return false;
    }
    return true;
}

static esp_err_t do_ota(const char *url, const char *expected_hex)
{
    esp_http_client_config_t http = {
        .url = url,
        .timeout_ms = 30000,
        .keep_alive_enable = true,
    };
    esp_https_ota_config_t ota_cfg = { .http_config = &http };

    esp_https_ota_handle_t handle = NULL;
    esp_err_t err = esp_https_ota_begin(&ota_cfg, &handle);
    if (err != ESP_OK) return err;

    mbedtls_sha256_context sha;
    mbedtls_sha256_init(&sha);
    mbedtls_sha256_starts(&sha, 0);

    uint8_t buf[4096];
    while (1) {
        int n = esp_https_ota_read(handle, buf, sizeof(buf));
        if (n == 0) break;
        if (n < 0) {
            ESP_LOGE(TAG, "ota read error: %d", n);
            mbedtls_sha256_free(&sha);
            esp_https_ota_abort(handle);
            return ESP_FAIL;
        }
        mbedtls_sha256_update(&sha, buf, n);
        esp_err_t we = esp_https_ota_write(handle, buf, n);
        if (we != ESP_OK) {
            ESP_LOGE(TAG, "ota write error: %s", esp_err_to_name(we));
            mbedtls_sha256_free(&sha);
            esp_https_ota_abort(handle);
            return we;
        }
    }

    uint8_t digest[32];
    mbedtls_sha256_finish(&sha, digest);
    mbedtls_sha256_free(&sha);

    char hex[65];
    for (int i = 0; i < 32; i++)
        snprintf(hex + i * 2, 3, "%02x", digest[i]);
    hex[64] = '\0';

    if (strcasecmp(hex, expected_hex) != 0) {
        ESP_LOGE(TAG, "sha256 mismatch: got %s want %s", hex, expected_hex);
        esp_https_ota_abort(handle);
        return ESP_ERR_INVALID_CRC;
    }
    ESP_LOGI(TAG, "sha256 OK: %s", hex);

    return esp_https_ota_finish(handle);
}

esp_err_t ota_handle_mqtt_update(const char *data, int data_len)
{
    cJSON *root = cJSON_ParseWithLength(data, data_len);
    if (!root) { ESP_LOGE(TAG, "OTA: bad json"); return ESP_FAIL; }

    const cJSON *url    = cJSON_GetObjectItem(root, "url");
    const cJSON *sha256 = cJSON_GetObjectItem(root, "sha256");
    const cJSON *ver    = cJSON_GetObjectItem(root, "version");

    if (!cJSON_IsString(url) || !cJSON_IsString(sha256) ||
        !is_hex64(sha256->valuestring)) {
        ESP_LOGE(TAG, "OTA: missing/invalid url or sha256");
        cJSON_Delete(root);
        return ESP_ERR_INVALID_ARG;
    }

    ESP_LOGW(TAG, "OTA start: version=%s url=%s",
             cJSON_IsString(ver) ? ver->valuestring : "?", url->valuestring);

    esp_err_t err = do_ota(url->valuestring, sha256->valuestring);
    cJSON_Delete(root);

    if (err == ESP_OK) {
        ESP_LOGI(TAG, "OTA success, rebooting");
        vTaskDelay(pdMS_TO_TICKS(1000));
        esp_restart();
    } else {
        ESP_LOGE(TAG, "OTA failed: %s", esp_err_to_name(err));
    }
    return err;
}
