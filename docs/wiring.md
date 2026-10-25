# FBox32 Hardware Pinout & Wiring

## ESP32 Pin Assignment
| ESP32 Pin | Signal | Type | Active Level | Meaning |
|---|---|---|---|---|
| **GPIO 12** | PWR | Output (Relay Latch) | Active HIGH | Pinsetter 3-phase motor power control |
| **GPIO 13** | CYC | Output (Relay Pulse)| Active HIGH | Full cycle solenoid (sweep & set new pins) |
| **GPIO 14** | 1/2 | Output (Relay Pulse)| Active HIGH | Half cycle solenoid (sweep guard down) |
| **GPIO 15** | SPARE | Output | Active HIGH | Reserved (lamp or aux trigger) |
| **GPIO 16** | BD1 | Input (Pulse) | Active LOW (PULLUP) | Optical ball detect #1 |
| **GPIO 17** | BD2 | Input (Pulse) | Active LOW (PULLUP) | Optical ball detect #2 (200cm before pins) |
| **GPIO 27** | FOL | Input (Pulse) | Active LOW (PULLUP) | Foul line photobeam sensor |
| **GPIO 32** | 2ND | Input (Pulse) | Active LOW (PULLUP) | Pinsetter cam switch for 2nd ball |
