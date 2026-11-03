#include "mqtt_client.h"
#include "camera_config.h"
#include "device_id.h"
#include "nvs_config.h"
#include "frame_publisher.h"
#include "ota_handler.h"

#include "esp_log.h"
#include "esp_timer.h"
#include "esp_random.h"
#include "esp_netif.h"
#include "mqtt_client.h"
#include "cJSON.h"

#include <stdio.h>
#include <string.h>

static const char *TAG = "[CAM]";
static esp_mqtt_client_handle_t s_client;
static bool s_connected;

// ── helpers ──────────────────────────────────────────────────

static void topic_lane(char *out, size_t n, const char *suffix)
{
    snprintf(out, n, "lane/%s/%s", nvs_config_get_lane_id(), suffix);
}

static void topic_device(char *out, size_t n, const char *suffix)
{
    snprintf(out, n, "device/%s/%s", device_id_get_serial(), suffix);
}

static void current_ip(char *out, size_t n)
{
    snprintf(out, n, "0.0.0.0");
    esp_netif_t *netif = esp_netif_get_handle_from_ifkey("WIFI_STA_DEF");
    if (!netif) return;
    esp_netif_ip_info_t info;
    if (esp_netif_get_ip_info(netif, &info) != ESP_OK) return;
    snprintf(out, n, IPSTR, IP2STR(&info.ip));
}

// ── event handling ──────────────────────────────────────────

static void publish_connection_online(void)
{
    char t[96];
    topic_lane(t, sizeof(t), "camera/connection");
    const char *payload = "{\"link\":\"wifi\"}";
    esp_mqtt_client_publish(s_client, t, payload, 0, 1, 1);
    ESP_LOGI(TAG, "retained %s = %s", t, payload);
}

static void subscribe_all(void)
{
    char t[96];

    topic_lane(t, sizeof(t), "camera/cmd");
    esp_mqtt_client_subscribe(s_client, t, 1);
    ESP_LOGI(TAG, "sub %s", t);

    topic_device(t, sizeof(t), "cmd/update");
    esp_mqtt_client_subscribe(s_client, t, 1);
    ESP_LOGI(TAG, "sub %s", t);

    topic_device(t, sizeof(t), "cmd/reboot");
    esp_mqtt_client_subscribe(s_client, t, 1);
    ESP_LOGI(TAG, "sub %s", t);

    esp_mqtt_client_subscribe(s_client, TOPIC_DISCOVERY_REQ, 1);
    ESP_LOGI(TAG, "sub %s", TOPIC_DISCOVERY_REQ);
}

static void handle_camera_cmd(const char *data, int len)
{
    cJSON *root = cJSON_ParseWithLength(data, len);
    if (!root) { ESP_LOGW(TAG, "camera/cmd bad json"); return; }

    const cJSON *a = cJSON_GetObjectItem(root, "action");
    const cJSON *r = cJSON_GetObjectItem(root, "reason");

    if (cJSON_IsString(a) && strcmp(a->valuestring, "snap") == 0) {
        ESP_LOGI(TAG, "camera/cmd snap, reason=%s",
                 cJSON_IsString(r) ? r->valuestring : "?");
        frame_publisher_trigger();
    }
    cJSON_Delete(root);
}

static void on_mqtt(void *arg, esp_event_base_t base,
                    int32_t id, void *event_data)
{
    (void)arg; (void)base;
    esp_mqtt_event_handle_t e = event_data;

    switch ((esp_mqtt_event_id_t)id) {
    case MQTT_EVENT_CONNECTED:
        ESP_LOGI(TAG, "MQTT connected");
        s_connected = true;
        publish_connection_online();
        subscribe_all();
        mqtt_client_publish_discovery();
        break;

    case MQTT_EVENT_DISCONNECTED:
        ESP_LOGW(TAG, "MQTT disconnected");
        s_connected = false;
        break;

    case MQTT_EVENT_DATA: {
        char t[96];
        int tl = e->topic_len < (int)sizeof(t) - 1
                    ? e->topic_len : (int)sizeof(t) - 1;
        memcpy(t, e->topic, tl);
        t[tl] = '\0';

        if (strstr(t, "/camera/cmd")) {
            handle_camera_cmd(e->data, e->data_len);
        } else if (strstr(t, "/cmd/update")) {
            ota_handle_mqtt_update(e->data, e->data_len);
        } else if (strstr(t, "/cmd/reboot")) {
            ESP_LOGW(TAG, "reboot command");
            esp_restart();
        } else if (strcmp(t, TOPIC_DISCOVERY_REQ) == 0) {
            mqtt_client_publish_discovery();
        }
        break;
    }

    case MQTT_EVENT_ERROR:
        if (e->error_handle) {
            ESP_LOGE(TAG, "MQTT error type=%d",
                     e->error_handle->error_type);
        }
        break;

    default:
        break;
    }
}

// ── public API ─────────────────────────────────────────────

void mqtt_client_start(void)
{
    char lwt_topic[96];
    topic_lane(lwt_topic, sizeof(lwt_topic), "camera/connection");

    static char lwt_payload[] = "{\"link\":\"offline\"}";

    esp_mqtt_client_config_t cfg = {0};
    cfg.broker.address.uri             = CONFIG_BCORE_MQTT_URI;
    cfg.credentials.client_id          = device_id_get_serial();
    cfg.session.protocol_ver           = MQTT_PROTOCOL_V_5;
    cfg.network.reconnect_timeout_ms   = 5000;

    cfg.session.last_will.topic        = lwt_topic;
    cfg.session.last_will.msg          = lwt_payload;
    cfg.session.last_will.msg_len      = sizeof(lwt_payload) - 1;
    cfg.session.last_will.qos          = 1;
    cfg.session.last_will.retain       = 1;

    cfg.buffer.size     = 65536;
    cfg.buffer.out_size = 8192;

    s_client = esp_mqtt_client_init(&cfg);
    esp_mqtt_client_register_event(s_client, ESP_EVENT_ANY_ID, on_mqtt, NULL);
    esp_mqtt_client_start(s_client);
}

bool mqtt_client_is_connected(void) { return s_connected; }

esp_err_t mqtt_client_publish_frame(const uint8_t *jpeg, size_t len,
                                    int width, int height, int quality)
{
    if (!s_connected || !jpeg || len == 0) return ESP_FAIL;

    char topic[96];
    topic_lane(topic, sizeof(topic), "camera/frame");

    // event_id (uuid-v4-like из esp_random)
    char event_id[40];
    uint32_t r1 = esp_random(), r2 = esp_random();
    snprintf(event_id, sizeof(event_id),
             "%08lx-%04lx-4%03lx-8%03lx-%08lx%04lx",
             (unsigned long)r1, (unsigned long)(r2 >> 16),
             (unsigned long)(r2 & 0xFFF),
             (unsigned long)((r1 >> 8) & 0xFFF),
             (unsigned long)esp_random(),
             (unsigned long)(esp_random() & 0xFFFF));

    char ts[24], w[8], h[8], q[8];
    snprintf(ts, sizeof(ts), "%lld", (long long)(esp_timer_get_time() / 1000));
    snprintf(w,  sizeof(w),  "%d", width);
    snprintf(h,  sizeof(h),  "%d", height);
    snprintf(q,  sizeof(q),  "%d", quality);

    esp_mqtt5_publish_property_config_t pp = {0};
    esp_mqtt5_user_property_item_t items[6] = {
        { "lane_id",  (char *)nvs_config_get_lane_id() },
        { "event_id", event_id },
        { "ts",       ts },
        { "width",    w },
        { "height",   h },
        { "quality",  q },
    };
    esp_mqtt5_client_set_user_property(&pp.user_property, items, 6);
    esp_mqtt5_client_set_publish_property(s_client, &pp);

    int msg_id = esp_mqtt_client_publish(s_client, topic,
                                         (const char *)jpeg, len, 1, 0);

    esp_mqtt5_client_delete_user_property(pp.user_property);

    if (msg_id < 0) {
        ESP_LOGE(TAG, "publish frame failed");
        return ESP_FAIL;
    }
    ESP_LOGI(TAG, "frame %zu B, event_id=%s, msg_id=%d", len, event_id, msg_id);
    return ESP_OK;
}

void mqtt_client_publish_discovery(void)
{
    if (!s_connected) return;

    char mac[18], ip[16];
    device_id_get_mac(mac, sizeof(mac));
    current_ip(ip, sizeof(ip));

    char payload[256];
    snprintf(payload, sizeof(payload),
        "{"
          "\"serial\":\"%s\","
          "\"mac\":\"%s\","
          "\"ip\":\"%s\","
          "\"firmware\":\"%s\","
          "\"type\":\"camera\","
          "\"channel_count\":1,"
          "\"uptime_s\":%lld"
        "}",
        device_id_get_serial(), mac, ip, BCORE_FW_VERSION,
        (long long)(esp_timer_get_time() / 1000000));

    int rc = esp_mqtt_client_publish(s_client, TOPIC_DISCOVERY_RESP,
                                     payload, 0, 1, 0);
    ESP_LOGI(TAG, "discovery resp (rc=%d): %s", rc, payload);
}
