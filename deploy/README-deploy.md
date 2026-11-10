# BoWSys — установка на боевой ПК

## Первичная установка
```bash
ssh bowling@192.168.2.68
cd /home/bowling/BoWSys
sudo ./deploy/install.sh
```

## Автозапуск
- `bowsys.service` — сервер, `Restart=always`, старт после сети.
- `bowsys-watchdog.timer` — каждые 30 с проверяет `/api/health`; после 3 неудач перезапускает сервис.

## Полезные команды
```bash
systemctl status bowsys
journalctl -u bowsys -f
systemctl restart bowsys
systemctl list-timers bowsys-watchdog.timer
```

## Смена адреса сервера (после переноса в боевую сеть)
```bash
# в админке: Настройки → сеть, canonicalIp = 192.168.2.20
# или:
python3 - <<'PY'
import json
p='data/settings.json'; d=json.load(open(p))
d['networkSettings']['canonicalIp']='192.168.2.20'
json.dump(d,open(p,'w'),ensure_ascii=False,indent=2)
PY
sudo systemctl restart bowsys
```
