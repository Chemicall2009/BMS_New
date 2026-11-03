# bcore_camera — ESP32-CAM firmware for BowlingCore

Target: `esp32` (AI-Thinker ESP32-CAM, OV2640).
Protocol: MQTT5, binary JPEG in `lane/{id}/camera/frame`.
OTA: `device/{serial}/cmd/update` with SHA-256 verification.

## Build

Prod-safe:
```bash
idf.py set-target esp32
idf.py build
```

Dev (http OTA allowed):
```bash
idf.py set-target esp32
idf.py -D SDKCONFIG_DEFAULTS="sdkconfig.defaults;sdkconfig.defaults.dev" build
```

## Flash

```bash
idf.py -p /dev/ttyUSB0 flash monitor
```

## Configure

`idf.py menuconfig` → `BowlingCore Camera`:
- `BCORE_WIFI_SSID`, `BCORE_WIFI_PASSWORD`
- `BCORE_MQTT_URI` (e.g. `mqtt://192.168.1.10:1883`)

Device serial: derived from MAC → `BC-XXXXXX`.
Lane: from NVS namespace `bcfg`, key `lane_id` (string). Default `"1"`.

## Set lane_id in NVS

```bash
# one-shot:
idf.py -p /dev/ttyUSB0 erase-flash
# after flash, in your app or via nvs_partition_gen:
# ns=bcfg, key=lane_id, type=string, value="1"
```

## Topics (frozen)

| Topic | Dir | QoS | Retain | Note |
|---|---|---|---|---|
| `lane/{id}/camera/frame` | ESP→hub | 1 | no | binary JPEG + UserProps |
| `lane/{id}/camera/connection` | ESP→hub | 1 | **yes** | LWT `{"link":"offline"}` — *pending PR* |
| `lane/{id}/camera/cmd` | hub→ESP | 1 | no | `{"action":"snap"}` — *pending PR* |
| `device/{serial}/cmd/update` | hub→ESP | 1 | no | OTA |
| `device/{serial}/cmd/reboot` | hub→ESP | 1 | no | reboot |
| `broadcast/discovery/request` | hub→ESP | 1 | no | → responds |
| `broadcast/discovery/response` | ESP→hub | 1 | no | type=`camera` |
