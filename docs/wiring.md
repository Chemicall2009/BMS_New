# FBox32 — пины и уровни (FW 6.5.1)

| GPIO | Сигнал | Тип | Активный уровень |
|---|---|---|---|
| 12 | PWR | выход, реле | HIGH |
| 13 | CYC | выход, реле | HIGH (импульс) |
| 14 | 1/2 | выход, реле | HIGH (импульс MOD_1_2/HALF) |
| 15 | LAMP/STR | выход | HIGH |
| 16 | BD1 | вход | настраивается (`sensorPolarity.bd1`) |
| 17 | BD2 | вход | настраивается (`sensorPolarity.bd2`) |
| 27 | FOL | вход | сейчас отключён (`PIN_FOL -1`); конфиг LOW |
| 32 | 2ND | вход | LOW (настраивается) |

- `SET_POLARITY:bd1=high:bd2=high:fol=low:2nd=low` — FW 6.5.0+.
- `PWR_TIMEOUT_MS=60000` — Power Save прошивки; сервер может переопределить `SET_IDLE_TIMEOUT`.
- `MOD_1_2` — только реле 1/2 без CYC.
- `STRIKE_PULSE` — только G15 (LAMP).
- FOL/2ND через оптомодуль; полярность проверить по факту.
