# BoWSys v5.1 — протокол FBox ↔ сервер

## Порты
| Порт | Протокол | Направление | Назначение |
|---|---|---|---|
| 8888 | UDP | FBox → сервер | события `<EVENT>[:key=val]...`, HB |
| 8890 | UDP | сервер → FBox | команды `<CMD>[:ms]` |
| 3000 | TCP | сервер | REST + WebSocket + фронт |
| 80 | HTTP | камера | JPEG/ONVIF snapshot |
| 554 | RTSP | камера | видеопоток |
| 3232 | TCP | FBox | ArduinoOTA |

## Геометрия (значения `fbox32/Fbox7/config.h`)
- `DIST_BD1_BD2_CM = 30.0` — расстояние между BD1 и BD2, см;
- `DIST_BD2_PINS_CM = 260.0` — от BD2 до пин-дека, см;
- `POST_IMPACT_MS = 2600` — пауза после удара до `SHOT_NOW` (может переопределяться `SET_TIMERS`).

```
spd (см/с) = DIST_BD1_BD2_CM * 1000 / dt_ms
to_pins (мс) = DIST_BD2_PINS_CM * 1000 / spd
скорость км/ч = spd * 0.036
```

> Физические расстояния на конкретной дорожке нужно проверять рулеткой; при замене датчиков/геометрии константы корректируются в `config.h`, прошивка пересобирается.

## События FBox → сервер (8888)
`BD1_TRIP`
`BD2_TRIP:dt=<ms>:spd=<cm/s>:to=<ms>:kmh=<...>`
`SHOT_NOW:spd=<cm/s>:to=<ms>:kmh=<...>`
`PWR_ON`, `PWR_OFF`, `PWR_TIMEOUT:timeout_s=<s>`, `PWR_WAKEUP_LOCAL`
`CYC_PULSE`, `HALF_CYCLE_PULSE`, `STRIKE_PULSE_SENT`, `SHOT_ACKED`
`BD2_TIMEOUT`, `SHOT_TIMEOUT`
`SENSOR_FAULT:sensor=<BD1|BD2|FOL>`, `SENSOR_OK`
`FOL_DETECTED`, `2ND_PULSE`
`HB:lane1:up=<s>:r=0XXXX:mac=<hex>:did=<id>:ver=<fw>:bd1=<0|1>:bd2=<0|1>:fol=<0|1>:2nd=<0|1>:lamp=<0|1>:rssi=<dBm>`

`GUARD_SAFETY_FIRED` в прошивке 6.1.7+ отключён.

## Команды сервер → FBox (8890)
`POWER_ON`, `POWER_OFF`
`CYCLE[:<ms>]` — импульс CYC (грабли в гард), по умолчанию 500 мс
`HALF_CYCLE[:<ms>]` — CYC + импульс 1/2 (возврат грабель / первый бросок)
`STRIKE_PULSE` — в 6.3.0 **только PIN_LAMP (G15)**, без CYC
`SHOT_ACK` — закрыть броск без механики
`RESET` — снять все реле
`GET_PINS` — вернуть `PINS:...`
`SET_IDLE_TIMEOUT:<sec>` — переопределить Power Save (по умолчанию 70 с)
`SET_TIMERS:bd2=..:safety=..:post=..:foul=..:guard=..` — только FW ≥ 6.2.0
`PING` — проверка связи, ответ `PONG`

## Уровни сигналов
- Выходы реле/лампа: активный **HIGH**.
- Входы BD1/BD2/FOL/2ND: активный **HIGH** (оптомодуль), прерывания RISING.
