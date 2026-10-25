# BoWSys v5.1 Communication Protocol Specification

## 1. Network Overview
| Port | Protocol | Direction | Description |
|---|---|---|---|
| **8888** | UDP | FBox32 → Server | Event stream (`<EVENT>[:key=val]...`) |
| **8890** | UDP | Server → FBox32 | Commands (`<CMD>[:ms]`) |
| **81** | WebSocket | FBox32 → Browser | Debug stream (telemetry, live state) |
| **80** | HTTP | Client → FBox32 | Network configuration page |
| **3232**| TCP | Arduino/ESP | OTA firmware updates |

## 2. Geometry & Physics
- `BD1` to `BD2` = **30 cm**
- `BD2` to `PinDeck` = **200 cm**
- Post Impact Snapshot Offset = **2600 ms**

Ball speed calculation:
$$\text{spd (cm/s)} = \frac{30.0 \times 1000}{t_{12\_ms}}$$
Time to impact:
$$\text{to\_pins (ms)} = \frac{200.0 \times 1000}{\text{spd}}$$

## 3. Events (Port 8888)
- `BD1_TRIP`: Ball passed BD1 sensor.
- `BD2_TRIP:dt=<ms>:spd=<cm/s>:to=<ms>`: Ball passed BD2 sensor with measured velocity.
- `SHOT_NOW:spd=<cm/s>:to=<ms>`: Ball hit pin deck + 2600ms settling time.
- `FOL_DETECTED`: Foul line sensor tripped.
- `2ND_PULSE`: Machine cycled to 2nd roll.
- `PWR_ON` / `PWR_OFF`: Power relay status change.
- `CYC_PULSE`: Cycle relay pulse fired.
- `HALF_CYCLE_PULSE`: Half cycle relay pulse fired.
- `SHOT_ACKED`: FBox acknowledged SHOT_ACK.
- `BD2_TIMEOUT`: 7 seconds passed after BD1 without BD2.
- `SHOT_TIMEOUT`: 30 seconds passed in SHOT_READY without command.
- `HB:<lane_id>:up=<sec>:r=<4bits>:ver=<fw>`: Heartbeat every 30s.

## 4. Commands (Port 8890)
- `POWER_ON`: Turn pinsetter on.
- `POWER_OFF`: Turn pinsetter off.
- `CYCLE[:<ms>]`: Sweep pin deck and set new rack (default 500 ms).
- `HALF_CYCLE[:<ms>]`: Drop sweep guard without moving pins (default 1000 ms).
- `SHOT_ACK`: Close shot cycle without hardware action.
- `PING`: Keepalive check (expects `PONG`).
