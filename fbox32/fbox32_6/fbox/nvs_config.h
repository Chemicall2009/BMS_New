#pragma once
#include "esp_err.h"

esp_err_t   nvs_config_init(void);
const char *nvs_config_get_lane_id(void);   // "1"
