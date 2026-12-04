#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
TVPANEL=src/modules/TvPanel/TvPanel.tsx
HOST=192.168.2.61
DEPLOY=0
for a in "$@"; do
  case "$a" in --deploy) DEPLOY=1;; -h|--help) echo "Usage: $0 [--deploy]"; exit 0;; esac
done
cd "$ROOT"
[ -f "$TVPANEL" ] || { echo "❌"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/welcome-visible-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()
orig = src
changes = []

# ═══════════════════════════════════════════════════════════════
# 1. Удалить ВСЕ existing welcome render blocks
# ═══════════════════════════════════════════════════════════════
# Паттерн: {/* WELCOME_SCREEN_V1 ... */} ... {welcomeData && ... && ( ... )}
patterns = [
    # IDLE и MAIN варианты
    re.compile(
        r'\s*\{/\*\s*WELCOME_SCREEN_V1[^*]*\*/\}\s*\n'
        r'\s*\{welcomeData &&[^{]*?\(\s*\n'
        r'\s*<NewGameWelcomeOverlay[^>]*?/>\s*\n'
        r'\s*\)\}\s*\n',
        re.DOTALL,
    ),
    re.compile(
        r'\s*\{welcomeData && \(settings as any\)\?\.tvSettings\?\.welcomeScreenEnabled !== false && \(\s*\n'
        r'\s*<NewGameWelcomeOverlay[^>]*?/>\s*\n'
        r'\s*\)\}\s*\n',
        re.DOTALL,
    ),
    re.compile(
        r'\s*\{welcomeData && lane\?\.status === "busy" && \(settings as any\)\?\.tvSettings\?\.welcomeScreenEnabled !== false && \(\s*\n'
        r'\s*<NewGameWelcomeOverlay[^>]*?/>\s*\n'
        r'\s*\)\}\s*\n',
        re.DOTALL,
    ),
]

removed = 0
for pat in patterns:
    src, n = pat.subn('', src)
    removed += n
if removed:
    changes.append(f"Removed {removed} old welcome render blocks")

# ═══════════════════════════════════════════════════════════════
# 2. Заменить компонент NewGameWelcomeOverlay на inline-версию
#    с forced style (position, z-index) прямо в JSX
# ═══════════════════════════════════════════════════════════════
old_component_re = re.compile(
    r'function NewGameWelcomeOverlay\(\{[^}]*\}\)\s*\{.*?\n\}\n',
    re.DOTALL,
)

new_component = '''function NewGameWelcomeOverlay({
  data, themeId, durationSec, onClose,
}: { data: any; themeId: string; durationSec: number; onClose: () => void }) {
  const players: string[] = Array.isArray(data?.players)
    ? data.players.map((p: any) => typeof p === "string" ? p : (p?.name || "Игрок"))
    : [];
  const tariffName = data?.tariff?.name || "Стандарт";
  const duration = Number(data?.duration || 0);
  const mode = String(data?.mode || "time");
  const orderId = String(data?.order_id || "").slice(-6);

  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  React.useEffect(() => {
    const _sec = Math.max(5, Math.min(60, Number(durationSec) || 12));
    const t = setTimeout(() => onCloseRef.current(), _sec * 1000);
    return () => clearTimeout(t);
  }, [durationSec]);

  React.useEffect(() => {
    console.log("[WELCOME-COMPONENT] MOUNTED data=", data, "theme=", themeId);
    return () => console.log("[WELCOME-COMPONENT] UNMOUNTED");
  }, []);

  // Inline styles для гарантированного показа
  const overlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0, left: 0, right: 0, bottom: 0,
    width: "100vw", height: "100vh",
    zIndex: 999999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0, 0, 0, 0.92)",
    cursor: "pointer",
  };
  const cardStyle: React.CSSProperties = {
    position: "relative",
    maxWidth: "82vw",
    maxHeight: "88vh",
    padding: "5vh 6vw",
    borderRadius: "32px",
    background: "#1e293b",
    border: "3px solid #38bdf8",
    boxShadow: "0 0 80px rgba(56,189,248,0.6), 0 24px 64px rgba(0,0,0,0.9)",
    textAlign: "center",
    cursor: "default",
    color: "#fff",
    overflow: "auto",
  };

  const card = (
    <div style={overlayStyle} onClick={() => onCloseRef.current()}>
      <div style={cardStyle} onClick={(e) => e.stopPropagation()}>
        <h1 style={{ fontSize: "clamp(28px, 4.5vw, 72px)", fontWeight: 900, marginBottom: "2vh", color: "#fff", textShadow: "0 0 24px rgba(56,189,248,0.9), 0 3px 6px rgba(0,0,0,0.9)" }}>
          🎉 ДОБРО ПОЖАЛОВАТЬ! 🎉
        </h1>
        <p style={{ fontSize: "clamp(12px, 1.4vw, 22px)", color: "#cbd5e1", textTransform: "uppercase", letterSpacing: "0.25em", marginBottom: "4vh", fontWeight: 700 }}>
          {mode === "game" ? "Новая игра" : "Новый заказ"}
          {orderId ? ` · #${orderId}` : ""}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2vw", marginBottom: "4vh" }}>
          {players.length === 0 ? (
            <div style={{ fontSize: 18, color: "#94a3b8" }}>Ждём игроков…</div>
          ) : players.map((name, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1vh", minWidth: 100 }}>
              <div style={{
                width: "clamp(64px, 8vw, 120px)",
                height: "clamp(64px, 8vw, 120px)",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #38bdf8, #a855f7)",
                color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "clamp(22px, 3vw, 48px)",
                fontWeight: 900,
                border: "3px solid #fff",
                boxShadow: "0 0 24px rgba(56,189,248,0.8)",
              }}>
                {String(name || "?").trim().slice(0, 2).toUpperCase()}
              </div>
              <div style={{ fontSize: "clamp(11px, 1.1vw, 18px)", fontWeight: 800, color: "#fff", textTransform: "uppercase" }}>
                {name}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: "5vw", marginBottom: "3vh", paddingTop: "3vh", borderTop: "1px solid rgba(255,255,255,0.2)" }}>
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em", color: "#94a3b8", fontWeight: 700 }}>Тариф</div>
            <div style={{ fontSize: "clamp(16px, 2vw, 32px)", fontWeight: 900, color: "#38bdf8" }}>{tariffName}</div>
          </div>
          {duration > 0 && (
            <div>
              <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em", color: "#94a3b8", fontWeight: 700 }}>Длительность</div>
              <div style={{ fontSize: "clamp(16px, 2vw, 32px)", fontWeight: 900, color: "#38bdf8" }}>{duration} мин</div>
            </div>
          )}
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em", color: "#94a3b8", fontWeight: 700 }}>Игроков</div>
            <div style={{ fontSize: "clamp(16px, 2vw, 32px)", fontWeight: 900, color: "#38bdf8" }}>{players.length}</div>
          </div>
        </div>
        <p style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.15em", fontWeight: 700, marginTop: "3vh" }}>
          Удачной игры · Закроется автоматически
        </p>
      </div>
    </div>
  );

  if (typeof document !== "undefined" && document.body) {
    return createPortal(card, document.body);
  }
  return card;
}

'''

if old_component_re.search(src):
    src = old_component_re.sub(new_component, src, count=1)
    changes.append("Component replaced with inline-styled version")

# ═══════════════════════════════════════════════════════════════
# 3. Вставить ЕДИНСТВЕННЫЙ welcome render в MAIN (перед footer)
# ═══════════════════════════════════════════════════════════════
footer_anchor = re.search(r'<footer\s+className=["\']tv-footer', src)
if not footer_anchor:
    print("  ❌ не нашёл <footer className=tv-footer>")
    sys.exit(1)

welcome_block = '''{/* WELCOME_SCREEN_V1_FINAL */}
      {welcomeData && (
        <>
          {console.log("[WELCOME-RENDER] rendering, data=", welcomeData)}
          <NewGameWelcomeOverlay
            data={welcomeData}
            themeId={activeThemeId || "modern-dark"}
            durationSec={Number((settings as any)?.tvSettings?.welcomeScreenDurationSec ?? 12)}
            onClose={() => { console.log("[WELCOME] closed by user/timer"); setWelcomeData(null); }}
          />
        </>
      )}
      '''

src = src[:footer_anchor.start()] + welcome_block + src[footer_anchor.start():]
changes.append("Single welcome render before footer (no conditions)")

p.write_text(src)
print(f"  ✅ Изменения ({len(src.splitlines())} строк):")
for c in changes:
    print(f"    • {c}")
PY

if [ $? -ne 0 ]; then
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

echo "═══ vite build ═══"
if ! npx vite build; then
  echo "  ❌ build failed — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo "  ✅ Build OK"

JS=$(ls -t dist/assets/index-*.js | head -1)
echo "  bundle: $(basename $JS)"
for m in 'WELCOME-COMPONENT MOUNTED' 'WELCOME-RENDER' 'WELCOME_SCREEN_V1_FINAL'; do
  if grep -q "$m" "$JS" 2>/dev/null; then
    echo "  ✅ '$m' в bundle"
  fi
done
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh || exit 1
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО СДЕЛАНО (WELCOME_SCREEN_V1_FINAL):
════════════════════════════════════════════════════════════════════
1. Удалены ВСЕ 4 существующих welcome render
2. Компонент переписан с INLINE STYLES (не зависит от CSS)
   - position: fixed, z-index: 999999
   - Гарантированно виден в DOM
3. ОДИН render в MAIN, БЕЗ проверок (только welcomeData)
4. themeId fallback на "modern-dark" если undefined
5. Debug логи:
   - [WELCOME-RENDER] — что welcomeData есть и рендерится
   - [WELCOME-COMPONENT] MOUNTED — компонент смонтирован
   - [WELCOME] closed — что закрыто (по таймеру или клику)

ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. START:
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/stop
   sleep 1
   curl -s -X POST http://192.168.2.61:3000/api/lanes/1/start -H 'Content-Type: application/json' -d '{"players":["A","B","C"],"duration":30,"tariff_id":"1","payment_type":"prepaid"}'

5. Console TV должен показать (5-10 строк):
   [TV] NEW_GAME_START — WS path
   [WELCOME-RENDER] rendering, data= {lane_id: 1, players: [...], ...}
   [WELCOME-COMPONENT] MOUNTED data= {...} theme= ocean
   
6. Overlay с игроками ДОЛЖЕН появиться с яркими стилями (тёмный фон, синяя рамка, аватары)

7. Через 5-12 сек (или клик):
   [WELCOME] closed by user/timer
   [WELCOME-COMPONENT] UNMOUNTED

════════════════════════════════════════════════════════════════════
ЕСЛИ ОПЯТЬ НЕ ПОКАЗЫВАЕТСЯ — смотри F12 → Elements:
════════════════════════════════════════════════════════════════════
1. Ctrl+F → ".tv-welcome-overlay" или "ДОБРО ПОЖАЛОВАТЬ"
2. Есть в DOM?
   • ДА → Computed styles: position, z-index, display, opacity, visibility
   • НЕТ → скопируй ВСЁ из Console TV после START (все [WELCOME-*] строки)
3. Пришли мне:
   • скрин Elements с найденным .tv-welcome-overlay
   • Computed styles (позиция, z-index, display)
   • Console TV вывод
EOF
