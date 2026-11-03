#include "device_id.h"

#include "esp_mac.h"
#include <stdio.h>
#include <string.h>

static char s_serial[16];
static char s_mac[18];

void device_id_init(void)
{
    uint8_t m[6];
    esp_read_mac(m, ESP_MAC_WIFI_STA);

    snprintf(s_mac, sizeof(s_mac),
             "%02X:%02X:%02X:%02X:%02X:%02X",
             m[0], m[1], m[2], m[3], m[4], m[5]);

    // BC-XXXXXX — последние 3 байта MAC
    snprintf(s_serial, sizeof(s_serial),
             "BC-%02X%02X%02X", m[3], m[4], m[5]);
}

const char *device_id_get_serial(void) { return s_serial; }

void device_id_get_mac(char *out, size_t n)
{
    snprintf(out, n, "%s", s_mac);
}
