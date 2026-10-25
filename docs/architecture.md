# BoWSys System Architecture

```text
[FBox32 (ESP32)] <---UDP (8888/8890)---> [Server (Python/FastAPI/asyncio)] <---WebSocket/REST---> [FrontDesk (Web UI)]
       |                                          |
       |                                          +---UDP (Camera Vision) ---> [Camera OpenCV Client]
       |                                          |
       +---UDP (HB) ---> [Registry Manager]       |
                                                  +---WebSocket/UDP ---> [Display ESP32 TFT/TV]
```

## Hardware and Roles
1. **FBox32**: Replaces QubicaAMF chassis. Manages relays and optical sensors.
2. **Server**: Central brain running Shot Controller, Game Rules, Registry Manager, and REST/WS APIs.
3. **FrontDesk**: Cashier interface for lane start/stop, shift management, manual shot correction, player names.
4. **Display**: TV/TFT scoreboard with 10-frame score, pin triangle (pins 1-10), and strike/spare animations.
5. **Camera**: Computer vision module triggered by `SHOT_NOW` to detect standing pins.
