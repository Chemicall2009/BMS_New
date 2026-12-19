# BoWSys Central Server

Центральный сервер управления боулингом. FastAPI + Vite + React.

## Требования к сети

**Канонический IP сервера: `192.168.2.20` (интерфейс `enp3s0`).**

⚠️ Если на машине включены два интерфейса в одной подсети (`wlan0` и `enp3s0` оба в `192.168.2.0/24`) — отключите один на время работы BoWSys:
- `sudo ip link set wlan0 down` (если FBox32 доступны по кабелю)
- или `sudo ip link set enp3s0 down` (если по Wi-Fi)

Иначе UDP-пакеты к FBox32 могут уходить с разных source IP, и FBox32 будет отвечать не туда.

## Настройка оборудования (FBox32 v6.5.1+)

Для прошивок **v6.5.1+** ручная настройка **не требуется**:
1. В FrontDesk перейдите в **«Оборудование»** -> **«Автопоиск»**.
2. Нажмите **«Запустить автопоиск»**.
3. Система найдет платы и сама пропишет им IP сервера.

Для старых прошивок (**v5.1.x**):
1. Откройте `http://<fbox-ip>/` -> в поле **Server IP** введите `192.168.2.20` -> **Save & Reboot**.

## Разработка

### Backend
```bash
python3 -m server.main
```

### Frontend
```bash
npm run dev
```

## Документация

- Актуальный handoff (5.12.1): [docs/HANDOFF.md](docs/HANDOFF.md)
- Протокол: [docs/protocol.md](docs/protocol.md)
- Пины/уровни: [docs/wiring.md](docs/wiring.md)
- Реклама на TV: [docs/ads/AD_SPEC.md](docs/ads/AD_SPEC.md)
- История версий: [docs/CHANGELOG.md](docs/CHANGELOG.md)

## Актуальная архитектура и автономный режим Edge Failover
Подробная техническая спецификация логики реле пинсеттера AMF, прошивки FBox7 v7.2.0, потоковой установки APK и автономного режима Android TV v6.4.0-edge зафиксирована в [docs/ARCHITECTURE_AND_EDGE_FAILOVER.md](docs/ARCHITECTURE_AND_EDGE_FAILOVER.md).
