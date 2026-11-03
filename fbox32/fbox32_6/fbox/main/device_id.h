#pragma once
#include <stddef.h>

void        device_id_init(void);
const char *device_id_get_serial(void);       // "BC-XXXXXX"
void        device_id_get_mac(char *out, size_t n); // "AA:BB:CC:DD:EE:FF"
