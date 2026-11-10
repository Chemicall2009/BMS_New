# Скрипты BoWSys

## Локальный ПК (/home/rog/BoWSys)
```bash
./scripts/start.sh   # запуск (systemd bowsys, иначе dev-процесс)
./scripts/stop.sh    # остановка
```

## Боевой сервер 192.168.2.68
```bash
./scripts/prod.sh status
./scripts/prod.sh start
./scripts/prod.sh stop
./scripts/prod.sh restart
./scripts/prod.sh logs
./scripts/prod.sh health
```

## Заливка новой версии
```bash
./scripts/deploy.sh            # сборка frontend + rsync + pip + restart + health
BUILD=0 ./scripts/deploy.sh    # без пересборки frontend
```
Параметры переопределяются переменными окружения:
`PROD_HOST`, `PROD_USER`, `PROD_PASS`, `PROD_DIR`, `BUILD`.

Важно: `data/` и `registry/` на боевом ПК не перезаписываются — настройки,
тарифы, активные игры и привязки оборудования сохраняются.
