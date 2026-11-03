#pragma once
#include "esp_err.h"
#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

void      mqtt_client_start(void);
bool      mqtt_client_is_connected(void);

esp_err_t mqtt_client_publish_frame(const uint8_t *jpeg, size_t len,
                                    int width, int height, int quality);

void      mqtt_client_publish_discovery(void);
