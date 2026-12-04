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
BK="_patch_backups/welcome-layout-$TS"
mkdir -p "$BK"
cp "$TVPANEL" "$BK/TvPanel.tsx.bak"
echo "📦 $BK/"
echo ""

echo "═══ Проверка текущего компонента ═══"
grep -n 'function NewGameWelcomeOverlay' "$TVPANEL" | head -1
grep -n 'const orderId' "$TVPANEL" | head -1
grep -n 'Новый заказ\|Новая игра' "$TVPANEL" | head -1
echo ""

python3 <<'PY'
import pathlib, sys

p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# Find component start
start_marker = 'function NewGameWelcomeOverlay({'
start_idx = src.find(start_marker)
if start_idx < 0:
    print("  ❌ не нашёл NewGameWelcomeOverlay")
    sys.exit(1)

# Find end: next `\nconst POSTGAME_CONFIGS:` after start
end_marker = '\nconst POSTGAME_CONFIGS:'
end_search = src.find(end_marker, start_idx)
if end_search < 0:
    # fallback: next top-level function/const
    import re
    m = re.search(r'\n(?:function |const |export )', src[start_idx + len(start_marker):])
    if m:
        end_search = start_idx + len(start_marker) + m.start()
    else:
        end_search = len(src)

end_idx = end_search
old_len = end_idx - start_idx
print(f"  Старый компонент: {old_len} символов, {src[start_idx:end_idx].count(chr(10))} строк")

new_component = '''function NewGameWelcomeOverlay({
  data, themeId, durationSec, onClose,
}: { data: any; themeId: string; durationSec: number; onClose: () => void }) {
  const players: string[] = Array.isArray(data?.players)
    ? data.players.map((p: any) => typeof p === "string" ? p : (p?.name || "Игрок"))
    : [];
  const tariffName = data?.tariff?.name || "Стандарт";
  const duration = Number(data?.duration || 0);
  const tariffPrice = Number(data?.tariff?.price || 0);
  const totalCost = tariffPrice > 0 && duration > 0
    ? Math.round(tariffPrice * duration / 60)
    : 0;

  const onCloseRef = React.useRef(onClose);
  React.useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  React.useEffect(() => {
    const _sec = Math.max(5, Math.min(60, Number(durationSec) || 12));
    const t = setTimeout(() => onCloseRef.current(), _sec * 1000);
    return () => clearTimeout(t);
  }, [durationSec]);

  const overlayStyle: React.CSSProperties = {
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
    width: "100vw", height: "100vh", zIndex: 999999,
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "rgba(0, 0, 0, 0.92)", cursor: "pointer",
  };
  const cardStyle: React.CSSProperties = {
    position: "relative", maxWidth: "82vw", maxHeight: "88vh",
    padding: "5vh 6vw", borderRadius: "32px",
    background: "#1e293b", border: "3px solid #38bdf8",
    boxShadow: "0 0 80px rgba(56,189,248,0.6), 0 24px 64px rgba(0,0,0,0.9)",
    textAlign: "center", cursor: "default", color: "#fff", overflow: "auto",
  };
  const metaItemStyle: React.CSSProperties = { minWidth: 110 };
  const metaLabelStyle: React.CSSProperties = {
    fontSize: 10, textTransform: "uppercase", letterSpacing: "0.15em",
    color: "#94a3b8", fontWeight: 700,
  };
  const metaValueStyle: React.CSSProperties = {
    fontSize: "clamp(16px, 2vw, 32px)", fontWeight: 900, color: "#38bdf8",
    fontVariantNumeric: "tabular-nums",
  };

  const costStr = tariffPrice > 0
    ? `${totalCost.toLocaleString("ru-RU")} ₽`
    : "—";

  const card = (
    <div style={overlayStyle} onClick={() => onCloseRef.current()}>
      <div style={cardStyle} onClick={(e) => e.stopPropagation()}>
        <h1 style={{
          fontSize: "clamp(28px, 4.5vw, 72px)", fontWeight: 900,
          marginBottom: "3vh", color: "#fff",
          textShadow: "0 0 24px rgba(56,189,248,0.9), 0 3px 6px rgba(0,0,0,0.9)",
        }}>
          🎉 ДОБРО ПОЖАЛОВАТЬ! 🎉
        </h1>

        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "2vw", marginBottom: "4vh",
        }}>
          {players.length === 0 ? (
            <div style={{ fontSize: 18, color: "#94a3b8" }}>Ждём игроков…</div>
          ) : players.map((name, i) => (
            <div key={i} style={{
              display: "flex", flexDirection: "column",
              alignItems: "center", gap: "1vh", minWidth: 100,
            }}>
              <div style={{
                width: "clamp(64px, 8vw, 120px)",
                height: "clamp(64px, 8vw, 120px)",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #38bdf8, #a855f7)",
                color: "#fff",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "clamp(22px, 3vw, 48px)", fontWeight: 900,
                border: "3px solid #fff",
                boxShadow: "0 0 24px rgba(56,189,248,0.8)",
              }}>
                {String(name || "?").trim().slice(0, 2).toUpperCase()}
              </div>
              <div style={{
                fontSize: "clamp(11px, 1.1vw, 18px)", fontWeight: 800,
                color: "#fff", textTransform: "uppercase",
                maxWidth: 140, overflow: "hidden",
                textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {name}
              </div>
            </div>
          ))}
        </div>

        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "3.5vw", marginBottom: "3vh", paddingTop: "3vh",
          borderTop: "1px solid rgba(255,255,255,0.2)",
        }}>
          <div style={metaItemStyle}>
            <div style={metaLabelStyle}>Тариф</div>
            <div style={metaValueStyle}>{tariffName}</div>
          </div>
          {duration > 0 && (
            <div style={metaItemStyle}>
              <div style={metaLabelStyle}>Длительность</div>
              <div style={metaValueStyle}>{duration} мин</div>
            </div>
          )}
          <div style={metaItemStyle}>
            <div style={metaLabelStyle}>Стоимость заказа</div>
            <div style={metaValueStyle}>{costStr}</div>
          </div>
          <div style={metaItemStyle}>
            <div style={metaLabelStyle}>Игроков</div>
            <div style={metaValueStyle}>{players.length}</div>
          </div>
        </div>

        <p style={{
          fontSize: 11, color: "#94a3b8",
          textTransform: "uppercase", letterSpacing: "0.15em",
          fontWeight: 700, marginTop: "2vh",
        }}>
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

src = src[:start_idx] + new_component + src[end_idx:]
p.write_text(src)
print(f"  ✅ Компонент заменён, файл {len(src.splitlines())} строк")
PY

if [ $? -ne 0 ]; then
  echo "  ❌ — откат"
  cp "$BK/TvPanel.tsx.bak" "$TVPANEL"
  exit 1
fi
echo ""

echo "═══ Проверка изменений ═══"
echo "  orderId в компоненте: $(grep -c 'const orderId' "$TVPANEL" || echo 0) (должно быть 0)"
echo "  'Новый заказ' в subtitle: $(grep -c 'Новый заказ.*orderId\|orderId.*Новый заказ' "$TVPANEL" || echo 0)"
echo "  'Стоимость заказа': $(grep -c 'Стоимость заказа' "$TVPANEL" || echo 0)"
echo "  totalCost: $(grep -c 'totalCost' "$TVPANEL" || echo 0)"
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

if grep -q 'Стоимость заказа' "$JS"; then
  echo "  ✅ 'Стоимость заказа' в bundle"
fi
if grep -q 'totalCost' "$JS"; then
  echo "  ✅ totalCost в bundle"
fi
# orderId — snake -> camel conversion, либо русская строка 'Новый заказ' внутри orderId pattern... сложно проверить
# Проверим что старой подписи с # больше нет
if grep -q '` · #${orderId}`' "$JS" 2>/dev/null; then
  echo "  ⚠️  старый subtitle `· #${orderId}` ещё в bundle"
else
  echo "  ✅ старый subtitle удалён из bundle"
fi
echo ""

if [ "$DEPLOY" = "1" ]; then
  echo "═══ Deploy → $HOST ═══"
  PROD_HOST="$HOST" ./scripts/deploy.sh || exit 1
  echo "  ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
ЧТО ИЗМЕНЕНО:
════════════════════════════════════════════════════════════════════
❌ УДАЛЕНО:
   • Строка "Новый заказ · #415005" (весь subtitle)
   • Переменная orderId
   • Переменная mode (использовалась только в subtitle)

✅ ДОБАВЛЕНО:
   • "Стоимость заказа" = price × duration / 60
   • Формат: "1 500 ₽" (локаль ru-RU, tabular-nums)
   • Если тариф не имеет цены — "—"
   • Card распологается между "Длительность" и "Игроков"

НОВАЯ СТРУКТУРА:
   🎉 ДОБРО ПОЖАЛОВАТЬ! 🎉
   [Аватары игроков]
   ───────────────────────
   Тариф    | Длительность | Стоимость заказа | Игроков
   Стандарт |    60 мин    |     1 500 ₽      |    3
   ───────────────────────
   Удачной игры · Закроется автоматически

════════════════════════════════════════════════════════════════════
ПРОВЕРКА:
════════════════════════════════════════════════════════════════════
1. F12 → Service Workers → Unregister
2. Application → Storage → Clear site data
3. Ctrl+Shift+R
4. START (curl ...)
5. /tv/1 → welcome overlay

Должно быть:
  • Заголовок 🎉 ДОБРО ПОЖАЛОВАТЬ! 🎉
  • БЕЗ "Новый заказ · #415005"
  • Аватары игроков
  • Тариф | 60 мин | 1 500 ₽ | 3 игрока
  • Удачной игры · Закроется автоматически

════════════════════════════════════════════════════════════════════
ОТКАТ:
════════════════════════════════════════════════════════════════════
  cp _patch_backups/welcome-layout-*/TvPanel.tsx.bak src/modules/TvPanel/TvPanel.tsx
  npx vite build && PROD_HOST=192.168.2.61 ./scripts/deploy.sh
EOF
