# BoWSys — протокол FBox ↔ сервер (актуально 5.12.1 / FW 6.5.1)

## Порты
| Порт | Протокол | Направление |
|---|---|---|
| 8888/udp | события FBox → сервер |
| 8890/udp | команды сервер → FBox |
| 3000/tcp | REST + WebSocket + SPA |
| 80/tcp | HTTP-конфиг/FBox, JPEG-камера |
| 554/tcp | RTSP-камера |
| 3232/tcp | ArduinoOTA |

## Геометрия (config.h)
- `DIST_BD1_BD2_CM = 30.0`
- `DIST_BD2_PINS_CM = 260.0`
- `POST_IMPACT_MS = 2600` (может переопределяться SET_TIMERS)
- `spd = DIST_BD1_BD2_CM*1000/dt`; `to = DIST_BD2_PINS_CM*1000/spd`; км/ч = spd*0.036

## Команды сервер → FBox (8890)
```
POWER_ON / POWER_OFF
CYCLE[:ms]            полный цикл, default 700
HALF_CYCLE[:ms]       CYC + 1/2
MOD_1_2[:ms]          только 1/2, без CYC (в окне после CYCLE)
STRIKE_PULSE[:ms]     только LAMP/G15
SHOT_ACK
RESET
GET_PINS
SET_IDLE_TIMEOUT:<sec>
SET_TIMERS:bd2=..:safety=..:post=..:foul=..:guard=..
SET_POLARITY:bd1=high:bd2=high:fol=low:2nd=low
SET_LANE / SET_SERVER / SET_DEVICE_ID / PING
```

## События FBox → сервер (8888)
```
BD1_TRIP
BD2_TRIP:dt=<ms>:spd=<cm/s>:to=<ms>:kmh=<...>
SHOT_NOW:spd=<...>:to=<...>:kmh=<...>
PWR_ON / PWR_OFF / PWR_TIMEOUT:timeout_s=<s> / PWR_WAKEUP_LOCAL
CYC_PULSE / HALF_CYCLE_PULSE / MOD_1_2_SENT / STRIKE_PULSE_SENT
SHOT_ACKED / BD2_TIMEOUT / SHOT_TIMEOUT
SENSOR_FAULT:sensor=<BD1|BD2|FOL> / SENSOR_OK
FOL_DETECTED / 2ND_PULSE
HB:lane1:up=...:r=0XXX:mac=...:did=...:ver=6.5.1:bd1=..:bd2=..:fol=..:2nd=..:lamp=..:rssi=..:drops=..
```

## Логика реле (сервер)
- `ball=1, standing=0` → `STRIKE_PULSE`
- `ball=1, standing=10` или сбита только 7/10 → `MOD_1_2`
- `ball=2, standing=10` → `MOD_1_2`
- `ball=3, standing=0` → `STRIKE_PULSE`; иначе по таблице
- `standard` — без дополнительных команд
- Ранний гард упразднён: `CYCLE` уходит по `SHOT_NOW`, затем окно `strikeModifierWindowMs`.

## Датчики
Полярность задаётся `sensorPolarity` и командой `SET_POLARITY` (FW 6.5.0+).
Текущий конфиг: BD1/BD2 HIGH, FOL/2ND LOW; FOL в прошивке сейчас отключён (`PIN_FOL -1`).
