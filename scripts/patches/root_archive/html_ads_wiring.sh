#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys

AP="src/modules/Admin/AdminPanel.tsx"
PLAYER="src/modules/TvPanel/AdPlayer.tsx"
CSS="src/tv-extra.css"
for f in "$AP" "$PLAYER" "$CSS"; do [[ -f "$f" ]] || { echo "no $f"; exit 1; }; done

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/ads-html-wire-$TS"
mkdir -p "$BACKUP/src/modules/Admin" "$BACKUP/src/modules/TvPanel" "$BACKUP/src"
cp "$AP" "$BACKUP/src/modules/Admin/"
cp "$PLAYER" "$BACKUP/src/modules/TvPanel/"
cp "$CSS" "$BACKUP/src/"
echo "Backup → $BACKUP"

# ── 1. AdminPanel — заменить AdsManagerModal на AdsPasteModal ──
AP="$AP" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["AP"]); src = p.read_text()

if 'from "./AdsPasteModal"' not in src:
    if 'from "./AdsManagerModal"' in src:
        src = src.replace('from "./AdsManagerModal"', 'from "./AdsPasteModal"', 1)
        print("  [1a] import заменён")
    else:
        m = re.search(r'^import[^\n]+\n', src, re.MULTILINE)
        src = src[:m.end()] + 'import { AdsPasteModal } from "./AdsPasteModal";\n' + src[m.end():]
        print("  [1a] import добавлен")

if '<AdsManagerModal' in src:
    src = src.replace('<AdsManagerModal', '<AdsPasteModal', 1)
    print("  [1b] usage заменён")

p.write_text(src)
PY

# ── 2. AdPlayer — iframe + polling 15s ──
PLAYER="$PLAYER" python3 <<'PY'
import os, pathlib, re, sys
p = pathlib.Path(os.environ["PLAYER"]); src = p.read_text()

# 2a. ad_type + raw_url
src = src.replace('ad_type: "video" | "css_template";', 'ad_type: "video" | "css_template" | "html";', 1)
if 'raw_url' not in src:
    src = src.replace('  url: string | null;', '  url: string | null;\n  raw_url?: string | null;', 1)
    print("  [2a] raw_url добавлен")

# 2b. polling 15s
src = src.replace('setInterval(load, 60000)', 'setInterval(load, 15000)', 1)
print("  [2b] polling 15s")

# 2c. iframe branch
old = '''  if (playing.ad_type === "css_template" && playing.css_template) {
    content = <CssTemplateAd ad={playing} onFinish={finish} />;
  } else if (playing.kind === "video") {'''
new = '''  if (playing.ad_type === "css_template" && playing.css_template) {
    content = <CssTemplateAd ad={playing} onFinish={finish} />;
  } else if (playing.ad_type === "html") {
    const rawUrl = (playing as any).raw_url;
    const durMs = Math.max(3000, (playing.duration_sec || 10) * 1000);
    content = rawUrl ? (
      <>
        <iframe key={playing.id} src={`${rawUrl}?t=${Date.now()}`}
          className="tv-ad-html-frame" sandbox="allow-scripts"
          title={playing.name} />
        <ImageTimer ms={durMs} onFire={finish} />
      </>
    ) : null;
  } else if (playing.kind === "video") {'''
if old in src:
    src = src.replace(old, new, 1)
    print("  [2c] iframe branch")
else:
    print("  [2c] WARN — pattern не найден")

p.write_text(src)
PY

# ── 3. CSS ──
CSS="$CSS" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["CSS"]); src = p.read_text()
if '.tv-ad-html-frame' in src:
    print("  [3] skip (уже есть)")
else:
    p.write_text(src + '''

/* ══════ HTML ad (iframe) ══════ */
.tv-ad-html-frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: #000;
  display: block;
  pointer-events: none;
}
''')
    print("  [3] .tv-ad-html-frame добавлен")
PY

# ── Verification + Build ──
echo ""
echo "── Verification ──"
echo -n "  AdsPasteModal.tsx:  "; wc -l < src/modules/Admin/AdsPasteModal.tsx 2>/dev/null || echo 0
echo -n "  AdminPanel import:  "; grep -c 'from "./AdsPasteModal"' "$AP"
echo -n "  AdminPanel render:  "; grep -c '<AdsPasteModal' "$AP"
echo -n "  AdPlayer iframe:    "; grep -c 'tv-ad-html-frame' "$PLAYER"
echo -n "  AdPlayer 15s poll:  "; grep -c 'setInterval(load, 15000)' "$PLAYER"
echo -n "  CSS html-frame:     "; grep -c '.tv-ad-html-frame' "$CSS"

echo ""
echo "── BUILD ──"
BUILD_LOG=$(mktemp)
if npx vite build > "$BUILD_LOG" 2>&1; then
    tail -5 "$BUILD_LOG"
    NEW_HASH=$(ls -t dist/assets/index-*.js | head -1 | sed 's|.*/index-||;s|\.js||')
    echo "  ✓ New hash: $NEW_HASH"
    rm -f "$BUILD_LOG"
else
    echo "[FAIL]"; tail -40 "$BUILD_LOG"; rm -f "$BUILD_LOG"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$AP"
    cp "$BACKUP/src/modules/TvPanel/AdPlayer.tsx" "$PLAYER"
    cp "$BACKUP/src/tv-extra.css" "$CSS"
    rm -f src/modules/Admin/AdsPasteModal.tsx
    exit 1
fi

python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'SW: {m.group(0)} -> {new}')
"

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Дальше:"
echo "  PROD_HOST=192.168.2.62 ./scripts/deploy.sh"
