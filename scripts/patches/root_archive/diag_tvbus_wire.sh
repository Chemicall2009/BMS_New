#!/usr/bin/env bash
set -uo pipefail
HOST=${HOST:-192.168.2.62}

echo "═══ 1. Файл на проде: контекст патча ═══"
ssh bowling@$HOST 'grep -n -B2 -A8 "TV_BUS_WS_WIRED_V1" /home/bowling/BoWSys/server/main.py' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 2. Лог: последние 200 строк с фильтром BOOT/tv_bus/error ═══"
ssh bowling@$HOST 'journalctl -u bowsys -n 200 --no-pager 2>/dev/null | grep -iE "BOOT|tv_bus|ws.*wire|error|traceback" | tail -30' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 3. Когда стартовал сервис (последний раз) ═══"
ssh bowling@$HOST 'systemctl show bowsys -p ActiveEnterTimestamp --value' 2>&1 | sed 's/^/   started: /'
ssh bowling@$HOST 'systemctl is-active bowsys' 2>&1 | sed 's/^/   active:  /'
echo ""

echo "═══ 4. Полный лог старта (30 строк от старта, не от сейчас) ═══"
ssh bowling@$HOST 'journalctl -u bowsys --no-pager -o cat 2>/dev/null | grep -A30 "Starting\|BOOT" | head -40' 2>&1 | sed 's/^/   /'
echo ""

echo "═══ 5. Прямой тест: /show_rating → WS доставка? ═══"
# 5a. Отправляем
echo "   POST /show_rating..."
curl -s -X POST "http://$HOST:3000/api/lanes/1/show_rating" | head -c 200
echo ""
# 5b. Проверяем WS-клиент
echo ""
echo "   Тест WS-доставки через websocat / python-websockets..."
which websocat >/dev/null 2>&1 || echo "   (websocat нет — пропускаю)"

python3 - <<'PY'
import asyncio, json, sys
try:
    import websockets
except ImportError:
    print("   ⚠️  pip install websockets — пропускаю WS-тест")
    sys.exit(0)

async def test():
    try:
        async with websockets.connect("ws://192.168.2.62:3000/ws") as ws:
            print("   ✅ WS подключён к /ws")
            # подписаться на lane 1
            await ws.send(json.dumps({"action": "subscribe", "lane_id": 1, "role": "operator"}))
            print("   ✅ подписан на lane 1")

            # отправить show_rating
            import urllib.request
            req = urllib.request.Request(
                "http://192.168.2.62:3000/api/lanes/1/show_rating",
                method="POST"
            )
            urllib.request.urlopen(req).read()
            print("   ✅ POST /show_rating отправлен")

            # ждать TV_MESSAGE
            got = []
            try:
                async with asyncio.timeout(3.0):
                    while True:
                        raw = await ws.recv()
                        try:
                            msg = json.loads(raw)
                        except Exception:
                            continue
                        if msg.get("type") == "TV_MESSAGE":
                            got.append(msg)
                            kind = msg.get("data", {}).get("kind")
                            print(f"   ✅ получен TV_MESSAGE kind={kind}")
                            break
            except asyncio.TimeoutError:
                print("   ❌ TIMEOUT: WS-сообщение не пришло за 3 сек")

            if not got:
                print("   ❌ WS не доставил order_rating")
                sys.exit(1)
    except Exception as e:
        print(f"   ❌ WS error: {e}")
        sys.exit(1)

asyncio.run(test())
PY
echo ""

echo "═══ 6. Итог ═══"
echo "   Если секция 5 показала '✅ получен TV_MESSAGE' — WS работает."
echo "   Если секция 5 показала '❌ TIMEOUT' — WS не доставляет, чиним backend."
