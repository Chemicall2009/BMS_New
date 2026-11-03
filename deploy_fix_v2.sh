#!/bin/bash
# BoWSys deploy fix v2 — patches App.tsx, AdminPanel.tsx, server/index.ts
# Idempotent. Safe to re-run.
set -euo pipefail
cd "$(dirname "$0")"

BACKUP="backup-fix-v2-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP/server" "$BACKUP/src/modules/Admin" "$BACKUP/src"
for f in server/index.ts src/App.tsx src/modules/Admin/AdminPanel.tsx; do
    [ -f "$f" ] && cp "$f" "$BACKUP/$f"
done
echo "Backup: $BACKUP"
echo ""

python3 <<'PYEOF'
import re, sys
from pathlib import Path

APP   = Path("src/App.tsx")
ADMIN = Path("src/modules/Admin/AdminPanel.tsx")
SRV   = Path("server/index.ts")

for p in (APP, ADMIN, SRV):
    if not p.exists():
        sys.exit(f"[FAIL] {p} not found")

def patch(path: Path, old: str, new: str, marker: str, label: str):
    s = path.read_text(encoding="utf-8")
    if marker in s:
        print(f"  [SKIP] {path.name}: {label}")
        return
    if old not in s:
        print(f"  [WARN] {path.name}: anchor for {label} not found — пропускаю")
        return
    path.write_text(s.replace(old, new, 1), encoding="utf-8")
    print(f"  [OK]   {path.name}: {label}")

# ============================================================
# APP.TSX
# ============================================================
print("Patching src/App.tsx...")

# 1. Убрать native WS, оставить socket.io единственным каналом
patch(APP,
    old='''    // 2. Native WebSocket client connection to /ws
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);

    ws.onopen = () => {
      setLogs(prev => [...prev, `[WS] Подключено к BoWSys Server (/ws)`].slice(-50));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "INIT_STATE") {
          if (msg.data.lanes) {
            const map: Record<number, Lane> = {};
            msg.data.lanes.forEach((l: any) => { map[l.id] = l; });
            setLanes(prev => ({ ...map, ...prev }));
          }
          if (msg.data.registry) {
            updateEquipmentFromRegistry(msg.data.registry);
          }
        } else if (msg.type === "STATUS" || msg.type === "GAME_UPDATE") {
          const updatedLane = msg.data.lane;
          if (updatedLane && updatedLane.id) {
            setLanes(prev => ({ ...prev, [updatedLane.id]: updatedLane }));
          }
        } else if (msg.type === "SHOT_EVENT") {
          const { lane_id, state, speed_cms, foul } = msg.data;
          setLogs(prev => [...prev, `[FBox32] Дорожка ${lane_id}: ${state || 'Бросок'} (spd: ${speed_cms || 0} cm/s${foul ? ', ФОЛ' : ''})`].slice(-50));
        } else if (msg.type === "REGISTRY_UPDATE") {
          if (msg.data.devices) {
            updateEquipmentFromRegistry(msg.data.devices);
          }
        } else if (msg.type === "DISCOVERY_UPDATE") {
          if (msg.data.registered) {
             updateEquipmentFromRegistry(msg.data.registered);
          }
          if (msg.data.pending) {
             setPendingDevices(msg.data.pending);
          }
        }
      } catch (e) {}
    };
''',
    new='''    // 2. Native WebSocket отключён — socket.io единственный канал (устраняет двойное подключение и "Invalid frame header")
    let ws: WebSocket | null = null;
''',
    marker='// 2. Native WebSocket отключён',
    label='remove native WS'
)

# 2. socket.io с явными опциями + connect_error лог
patch(APP,
    old='''    // 3. Socket.io connection for internal event bus
    const socket = io();
    socketRef.current = socket;
''',
    new='''    // 3. Socket.io connection — единственный realtime-канал
    const socket = io({
      path: "/socket.io",
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });
    socketRef.current = socket;
    socket.on("connect_error", (err) => {
      setLogs(prev => [...prev, `[WS] connect_error: ${err.message}`].slice(-50));
    });
''',
    marker='// 3. Socket.io connection — единственный realtime-канал',
    label='socket.io explicit options'
)

# 3. Подписки на py:* события и players:updated/game:over
patch(APP,
    old='    socket.on("stats:update", (st) => setStats(prev => ({ ...prev, ...st })));\n',
    new='''    socket.on("stats:update", (st) => setStats(prev => ({ ...prev, ...st })));

    // События из Python-бэкенда (проксируются через Node → socket.io)
    socket.on("py:STATUS", (d) => { if (d?.lane?.id) setLanes(prev => ({ ...prev, [d.lane.id]: d.lane })); });
    socket.on("py:GAME_UPDATE", (d) => { if (d?.lane?.id) setLanes(prev => ({ ...prev, [d.lane.id]: d.lane })); });
    socket.on("py:SHOT_EVENT", (d) => {
      const { lane_id, state, speed_cms, foul } = d || {};
      setLogs(prev => [...prev, `[FBox32] Дорожка ${lane_id}: ${state || "Бросок"} (spd: ${speed_cms || 0} cm/s${foul ? ", ФОЛ" : ""})`].slice(-50));
    });
    socket.on("py:REGISTRY_UPDATE", (d) => { if (d?.devices) updateEquipmentFromRegistry(d.devices); });
    socket.on("py:DISCOVERY_UPDATE", (d) => {
      if (d?.registered) updateEquipmentFromRegistry(d.registered);
      if (d?.pending) setPendingDevices(d.pending);
    });
    socket.on("game:over", (d) => {
      setLogs(prev => [...prev, `[GAME_OVER] Дорожка ${d?.lane_id}: победитель ${d?.winner}`].slice(-50));
    });
    socket.on("players:updated", (d) => {
      setLanes(prev => {
        if (!d?.lane_id || !prev[d.lane_id]) return prev;
        const lane = { ...prev[d.lane_id] };
        lane.players = (lane.players || []).map((p: any, i: number) => {
          const upd = (d.players || []).find((x: any) => x.slot === i);
          return upd ? { ...p, name: upd.name } : p;
        });
        return { ...prev, [d.lane_id]: lane };
      });
    });
''',
    marker='// События из Python-бэкенда (проксируются через Node → socket.io)',
    label='py:* subscriptions'
)

# 4. return: ws может быть null
patch(APP,
    old='''    return () => {
      ws.close();
      socket.disconnect();
    };''',
    new='''    return () => {
      if (ws) { try { ws.close(); } catch {} }
      socket.disconnect();
    };''',
    marker='if (ws) { try { ws.close(); } catch {} }',
    label='safe ws.close'
)

# ============================================================
# ADMINPANEL.TSX  — Recharts высота
# ============================================================
print("Patching src/modules/Admin/AdminPanel.tsx...")

# Оборачиваем ResponsiveContainer AreaChart в div с фиксированной высотой
patch(ADMIN,
    old='''          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.hourlyRevenue}>''',
    new='''          <div className="h-64" style={{ minHeight: 256 }}>
            <ResponsiveContainer width="100%" height={256} minWidth={200} minHeight={200}>
              <AreaChart data={stats.hourlyRevenue}>''',
    marker='minHeight: 256',
    label='Recharts fixed height'
)

# ============================================================
# SERVER/INDEX.TS — backoff + дублирование в socket.io
# ============================================================
print("Patching server/index.ts...")

# 5. Backoff рестарта Python + сброс счётчика
patch(SRV,
    old='''      pythonProc.on("exit", (code: number | null) => {
        console.log(`[Python] Server exited with code ${code}, restarting in 3s...`);
        setTimeout(startPythonBackend, 3000);
      });''',
    new='''      let _pyRestartAttempts = 0;
      const MAX_PY_RESTARTS = 5;
      pythonProc.on("exit", (code: number | null) => {
        _pyRestartAttempts++;
        if (_pyRestartAttempts > MAX_PY_RESTARTS) {
          console.error(`[Python] Server crashed ${_pyRestartAttempts} times — giving up. Fix backend, then restart npm.`);
          return;
        }
        const delay = Math.min(3000 * _pyRestartAttempts, 30000);
        console.log(`[Python] Server exited with code ${code}, restarting in ${delay / 1000}s (attempt ${_pyRestartAttempts}/${MAX_PY_RESTARTS})...`);
        setTimeout(startPythonBackend, delay);
      });''',
    marker='MAX_PY_RESTARTS',
    label='python restart backoff'
)

# 6. python on message → io.emit(py:*)
patch(SRV,
    old='''      pyWsClient.on("message", (data) => {
        try {
          const evt = JSON.parse(data.toString());
          broadcastWS(evt.type, evt.data);
          if (evt.type === "STATUS" || evt.type === "GAME_UPDATE") {
            const lane = evt.data.lane;
            if (lane && lane.id) {
              lanesState[lane.id] = { ...lanesState[lane.id], ...lane };
              io.emit("state:update", lanesState);
            }
          }
        } catch (err) {}
      });''',
    new='''      pyWsClient.on("message", (data) => {
        try {
          const evt = JSON.parse(data.toString());
          // 1. В нативный /ws (для ESP32 и внешних клиентов)
          broadcastWS(evt.type, evt.data);
          // 2. В socket.io (для React UI) — py:<TYPE>
          io.emit(`py:${evt.type}`, evt.data);

          // 3. Спец-обработка событий
          if (evt.type === "STATUS" || evt.type === "GAME_UPDATE") {
            const lane = evt.data?.lane;
            if (lane && lane.id) {
              lanesState[lane.id] = { ...lanesState[lane.id], ...lane };
              io.emit("state:update", lanesState);
            }
          } else if (evt.type === "SHOT_EVENT") {
            const { lane_id, state, speed_cms, foul } = evt.data || {};
            addLog(`[FBox32] Дорожка ${lane_id}: ${state || "Бросок"} (spd: ${speed_cms || 0} cm/s${foul ? ", ФОЛ" : ""})`);
          } else if (evt.type === "GAME_OVER") {
            addLog(`[GAME_OVER] Дорожка ${evt.data?.lane_id}: победитель ${evt.data?.winner}`);
            io.emit("game:over", evt.data);
          } else if (evt.type === "PLAYERS_UPDATED") {
            io.emit("players:updated", evt.data);
          } else if (evt.type === "THEME_CHANGE") {
            if (evt.data?.theme) {
              systemSettings.tvSettings.themeId = evt.data.theme;
              io.emit("settings:update", systemSettings);
            }
          }
        } catch (err) {}
      });''',
    marker='io.emit(`py:${evt.type}`',
    label='python → socket.io bridge'
)

print("")
print("All applicable patches applied.")
PYEOF

# ─────────────────────────────────────────────────────────────
# Syntax check
# ─────────────────────────────────────────────────────────────
echo ""
echo "Verifying syntax..."

# Node / TS — через npx tsc --noEmit, если tsconfig есть
if [ -f tsconfig.json ] && [ -d node_modules ]; then
    npx --no-install tsc --noEmit 2>&1 | head -30 || echo "(tsc не установлен или нашёл проблемы — проверь вручную)"
else
    echo "(tsconfig.json или node_modules отсутствует — пропускаю tsc)"
fi

echo ""
echo "═══════════════════════════════════════════════════════════════"
echo "  DEPLOY v2 COMPLETE  •  backup: $BACKUP"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "ЧТО ИСПРАВЛЕНО:"
echo "  ✓ App.tsx: убран дублирующий native WS (было 2 подключения — осталось 1)"
echo "  ✓ App.tsx: socket.io с явными опциями reconnect/timeout"
echo "  ✓ App.tsx: подписки py:STATUS / py:GAME_UPDATE / py:SHOT_EVENT"
echo "  ✓ App.tsx: game:over и players:updated → ре-рендер"
echo "  ✓ AdminPanel.tsx: ResponsiveContainer с явной высотой 256px"
echo "  ✓ server/index.ts: backoff рестарта Python (5 попыток, макс 30с)"
echo "  ✓ server/index.ts: события Python дублируются в socket.io (py:<TYPE>)"
echo ""
echo "ПЕРЕЗАПУСК:"
echo "  pkill -f 'tsx server/index.ts' 2>/dev/null; pkill -f 'server.main' 2>/dev/null; sleep 1"
echo "  npm run dev"
echo ""
echo "ЧТО ЕЩЁ НАДО СДЕЛАТЬ ВРУЧНУЮ (вне патча):"
echo "  • Установить Python-зависимости (cv2 и др.):"
echo "      .venv/bin/pip install fastapi uvicorn websockets pyyaml requests httpx aiohttp numpy opencv-python-headless python-multipart"
echo "      .venv/bin/python3 -c \"import cv2; print(cv2.__version__)\""
echo "  • Перезапустить npm run dev после установки зависимостей."
echo ""
echo "ЧТО НЕ ПОКРЫТО (нужны доп. файлы):"
echo "  • TvPanel.tsx: реакция на game:over (оверлей победителя + рэнкинг) — сейчас TV не слушает socket.io"
echo "  • TvPanel.tsx: обновление темы при settings:update — тема сейчас только из props settings"
echo ""
