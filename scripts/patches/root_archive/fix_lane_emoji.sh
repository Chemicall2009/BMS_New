#!/usr/bin/env bash
# fix_lane_emoji.sh
#   Главный баг: frontend шлёт на /api/system/tv/message (singular),
#   backend слушает /api/system/tv/messages (plural) → 404 → "✗ error".
#
#   Попутно:
#   1. r.ok вместо j.ok (не зависим от формата ответа)
#   2. AbortController 5s — не висим навсегда
#   3. Backdrop не закрывает при sending и недавней ошибке
#   4. Error живёт 4s, success 2s
#   5. Ошибка крупно в модалке (баннер под tabs)
#
#   Идемпотентен. Бэкап в _patch_backups/lane-emoji-fix-<ts>/
set -euo pipefail

ROOT=/home/rog/BoWSys
FILE=src/modules/Admin/LaneEmojiButton.tsx
BACKEND=server/api/system_api.py
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$FILE" ]] || { echo "❌ $FILE not found" >&2; exit 1; }

# ── 0. Проверить backend: какой путь реально слушается ────────────────
echo "🔎 Backend endpoints:"
grep -n -E '@(router|app)\.(post|get).*(tv/message)' "$BACKEND" 2>/dev/null \
  | sed 's/^/   /' || echo "   (ничего не найдено)"
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/lane-emoji-fix-$TS"
mkdir -p "$BK"
cp "$FILE" "$BK/LaneEmojiButton.tsx.bak"
echo "📦 Backup → $BK/LaneEmojiButton.tsx.bak"
echo ""

# ── 1. Патч ───────────────────────────────────────────────────────────
python3 <<'PY'
import pathlib, sys, re

p = pathlib.Path("src/modules/Admin/LaneEmojiButton.tsx")
src = p.read_text()
orig = src

# ── 1a. Endpoint: singular → plural ───────────────────────────────────
if '"/api/system/tv/message"' in src:
    src = src.replace(
        '"/api/system/tv/message"',
        '"/api/system/tv/messages"',
    )
    print("✅ 1a: endpoint /tv/message → /tv/messages")
elif '"/api/system/tv/messages"' in src:
    print("ℹ️  1a: endpoint уже plural")
else:
    print("❌ 1a: не нашёл строку с endpoint — пропускаю")

# ── 1b. Заменить функцию send() целиком ───────────────────────────────
# Ищем блок: const send = async (...) => { ... };
# с любым содержимым между `const send = async` и соответствующей `};`
send_re = re.compile(
    r'const\s+send\s*=\s*async\s*\([^)]*\)\s*=>\s*\{.*?\n\s*\};',
    re.DOTALL,
)
new_send = '''const send = async (kind: "emoji" | "text", content: string) => {
    if (!content.trim() || sending) return;
    setSending(true);
    setMsg("");
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 5000);
    try {
      const r = await fetch("/api/system/tv/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lane_id: laneId,
          kind,
          content: content.trim(),
          duration_ms: duration,
          style,
        }),
        signal: ac.signal,
      });
      if (r.ok) {
        setMsg(`✓ ${content}`);
        setTimeout(() => setMsg((m) => (m.startsWith("✓") ? "" : m)), 2000);
      } else {
        const j = await r.json().catch(() => ({}));
        const detail = j?.detail || j?.message || `HTTP ${r.status}`;
        setMsg(`✗ ${detail}`);
        setTimeout(() => setMsg((m) => (m.startsWith("✗") ? "" : m)), 4000);
      }
    } catch (e: any) {
      const detail = e?.name === "AbortError" ? "таймаут 5с" : (e?.message || "сеть");
      setMsg(`✗ ${detail}`);
      setTimeout(() => setMsg((m) => (m.startsWith("✗") ? "" : m)), 4000);
    } finally {
      clearTimeout(to);
      setSending(false);
    }
  };'''

new_src, n = send_re.subn(new_send, src, count=1)
if n == 1:
    src = new_src
    print("✅ 1b: send() переписан (r.ok, abort, разные TTL)")
else:
    print("❌ 1b: не нашёл send() — нужна ручная правка")

# ── 1c. Backdrop: не закрывать во время sending / недавней ошибки ─────
# Старый: onClick={() => setOpen(false)} на backdrop-диве
old_backdrop = 'onClick={() => setOpen(false)}>'
new_backdrop = 'onClick={() => { if (!sending && !msg.startsWith("✗")) setOpen(false); }}>'
# Только для backdrop, не для кнопки ✕ — ищем в контексте fixed inset-0
# Проще: если в файле есть `fixed inset-0 z-[300]` рядом с `onClick={() => setOpen(false)}`
if old_backdrop in src:
    # Заменяем только первое вхождение (backdrop идёт раньше ✕)
    src = src.replace(old_backdrop, new_backdrop, 1)
    print("✅ 1c: backdrop не закрывает при sending/ошибке")

# ── 1d. Баннер ошибки под tabs ────────────────────────────────────────
# Вставляем после `{/* Tabs */}` блока — ищем первую `{/* Content */}`
# и вставляем перед ней блок с msg (если ещё нет)
marker = '{/* Content */}'
if marker in src and 'border-rose-500' not in src:
    error_banner = '''{msg && (
                    <div className={`mx-4 mb-2 px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 ${
                      msg.startsWith("✗")
                        ? "bg-rose-500/15 text-rose-300 border border-rose-500/40"
                        : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                    }`}>
                      <span className="text-base">{msg.startsWith("✗") ? "⚠" : "✓"}</span>
                      <span className="truncate">{msg.replace(/^[✓✗]\\s*/, "")}</span>
                    </div>
                  )}

                  '''
    src = src.replace(marker, error_banner + marker, 1)
    print("✅ 1d: баннер ошибки/успеха под tabs")

# ── 1e. Кнопка ✕ disabled во время sending ────────────────────────────
old_close = '''<button onClick={() => setOpen(false)}
                      className="size-10 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center text-lg transition">
                      ✕
                    </button>'''
new_close = '''<button
                      onClick={() => { if (!sending) setOpen(false); }}
                      disabled={sending}
                      className="size-10 rounded-full bg-white/5 hover:bg-white/10 disabled:opacity-40 text-white flex items-center justify-center text-lg transition">
                      ✕
                    </button>'''
if old_close in src:
    src = src.replace(old_close, new_close, 1)
    print("✅ 1e: ✕ disabled при sending")

if src == orig:
    print("ℹ️  файл не изменён")
    sys.exit(0)

p.write_text(src)
print("")
print(f"✅ записано: {p}")
PY

# ── 2. Diff ───────────────────────────────────────────────────────────
echo ""
echo "🔎 Diff:"
diff -u "$BK/LaneEmojiButton.tsx.bak" "$FILE" | sed 's/^/   /' || true

# ── 3. Sanity ─────────────────────────────────────────────────────────
echo ""
echo "🔎 Проверка:"
echo "   endpoint (должен быть /api/system/tv/messages):"
grep -n 'api/system/tv/message' "$FILE" | sed 's/^/     /'
echo "   r.ok (должен быть r.ok, не j.ok):"
grep -c 'r\.ok' "$FILE" | sed 's/^/     r.ok count: /'
grep -c 'j\.ok' "$FILE" | sed 's/^/     j.ok count: /'

# ── 4. Build ──────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  vite build ..."
    npx vite build
    echo "✅ Build OK"
fi

# ── 5. Deploy ─────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploy → 192.168.2.62 ..."
    PROD_HOST=192.168.2.62 ./scripts/deploy.sh
    echo "✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (backend сначала — из bash):
════════════════════════════════════════════════════════════════════
1. Прямой curl (должен вернуть 200 и JSON):
   curl -s -X POST http://192.168.2.62:3000/api/system/tv/messages \
     -H 'Content-Type: application/json' \
     -d '{"lane_id":1,"kind":"emoji","content":"🎳","duration_ms":3000,"style":"celebration"}'

2. На TV /tv/1 должен мигнуть 🎳.

3. Если шаг 1 = 404 — значит backend всё-таки singular.
   В этом случае поменяй в скрипте /tv/messages → /tv/message и запусти снова.

════════════════════════════════════════════════════════════════════
ПРОВЕРКА (браузер):
════════════════════════════════════════════════════════════════════
1. /admin → карточка дорожки → «Реакции»
2. Клик по эмодзи — должен появиться ✓ и мигнуть на TV
3. Если ошибка — крупный красный баннер с текстом причины
4. F12 → Network → найди POST /api/system/tv/messages → статус 200
════════════════════════════════════════════════════════════════════
EOF
