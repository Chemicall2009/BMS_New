#pragma once
#include "esp_err.h"

esp_err_t ota_handle_mqtt_update(const char *data, int data_len);
