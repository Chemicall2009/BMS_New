#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"
[[ -f "$TV" ]] || fail "TvPanel.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/meme-ru-$TS"
mkdir -p "$BACKUP/src/modules/TvPanel"
cp "$TV" "$BACKUP/src/modules/TvPanel/TvPanel.tsx"
log "Backup → $BACKUP"

log "Patching TvPanel.tsx..."
TV="$TV" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["TV"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# 1. Ensure useRef is imported
m_import = re.search(r'import\s+(React,\s*)?\{([^}]+)\}\s*from\s*["\']react["\'];', src)
if m_import:
    if 'useRef' not in m_import.group(2):
        new_imports = m_import.group(2).rstrip() + ', useRef '
        src = src[:m_import.start()] + f'import {m_import.group(1) or ""}{{{new_imports}}} from "react";' + src[m_import.end():]
        log("[OK] useRef imported")

# 2. Replace CORNER_MEMES with Russian translations
start_marker = 'const CORNER_MEMES: Record<string, Record<string, { text: string; emoji: string }[]>> = {'
start = src.find(start_marker)
if start < 0:
    log("[FAIL] CORNER_MEMES not found"); sys.exit(2)

brace = src.find('{', start)
depth = 0
i = brace
while i < len(src):
    if src[i] == '{': depth += 1
    elif src[i] == '}':
        depth -= 1
        if depth == 0: break
    i += 1
end = i + 1
if end < len(src) and src[end] == ';':
    end += 1

new_memes = '''const CORNER_MEMES: Record<string, Record<string, { text: string; emoji: string }[]>> = {
  standard: {
    STRIKE:  [{ text: "ИЗИ", emoji: "😎" }, { text: "БУМ!", emoji: "💥" }, { text: "ВАУ", emoji: "🗿" }, { text: "БОЖЕСТВЕННО", emoji: "⚡" }],
    TURKEY:  [{ text: "НЕОСТАНОВИМЫЙ", emoji: "🔥" }, { text: "БОЖЕСТВЕННО", emoji: "👑" }],
    PERFECT: [{ text: "ЛЕГЕНДА", emoji: "🏆" }, { text: "БЕЗУПРЕЧНО", emoji: "💎" }],
    SPARE:   [{ text: "НАЙС", emoji: "👌" }, { text: "ВЫТАЩИЛ", emoji: "😮‍💨" }],
    FOUL:    [{ text: "ЛОЛ", emoji: "🐸" }, { text: "ПРОБЛЕМА СКИЛЛА", emoji: "🤡" }, { text: "F", emoji: "🪦" }],
    GUTTER:  [{ text: "НА СКАМЕЙКУ", emoji: "🪑" }, { text: "УФ", emoji: "📉" }],
    MISS:    [{ text: "УПС", emoji: "🙈" }, { text: "ПОЧТИ", emoji: "🤏" }]
  },
  kids: {
    STRIKE:  [{ text: "КЛАСС!", emoji: "⭐" }, { text: "ВАУ!", emoji: "🎉" }, { text: "СУПЕР!", emoji: "🦄" }],
    TURKEY:  [{ text: "НЕВЕРОЯТНО!", emoji: "🌈" }, { text: "ТЫ ЛУЧШИЙ!", emoji: "🏆" }],
    PERFECT: [{ text: "ЧЕМПИОН!", emoji: "👑" }],
    SPARE:   [{ text: "УМНИЦА!", emoji: "👏" }, { text: "ПОЛУЧИЛОСЬ!", emoji: "✨" }],
    FOUL:    [{ text: "ОЙ-ОЙ", emoji: "🐻" }, { text: "БЫВАЕТ", emoji: "☁️" }],
    GUTTER:  [{ text: "НИЧЕГО СТРАШНОГО", emoji: "🐣" }],
    MISS:    [{ text: "ПОЧТИ!", emoji: "🤏" }]
  },
  adult: {
    STRIKE:  [{ text: "ХУЯК!", emoji: "💀" }, { text: "ЕБАТЬ!", emoji: "🗿" }, { text: "ВОТ ЭТО ПУШКА!", emoji: "💥" }, { text: "ЕБАШЬ!", emoji: "🔥" }],
    TURKEY:  [{ text: "ОХУЕТЬ!", emoji: "👽" }, { text: "ТЫ МОНСТР!", emoji: "🧟‍♂️" }, { text: "СУКА, КРАСАВА!", emoji: "🥂" }],
    PERFECT: [{ text: "БОГ БОУЛИНГА!", emoji: "⚡" }, { text: "ПИЗДЕЦ КАКОЙ КРУТОЙ!", emoji: "🏆" }],
    SPARE:   [{ text: "ВЫТАЩИЛ!", emoji: "😮‍💨" }, { text: "ЕЛЕ-ЕЛЕ, БЛЯДЬ!", emoji: "😅" }],
    FOUL:    [{ text: "РУКИ ИЗ ЖОПЫ", emoji: "🤡" }, { text: "ДОЛБОЁБ", emoji: "🐸" }, { text: "FATALITY", emoji: "🩸" }],
    GUTTER:  [{ text: "ИДИ ДОМОЙ", emoji: "🚪" }, { text: "ТЫ ЧЁ, СЛЕПОЙ?", emoji: "🦯" }],
    MISS:    [{ text: "ХУЙНЯ", emoji: "🗑️" }, { text: "МИМО, ЕБЛАН", emoji: "🐒" }]
  }
};'''

src = src[:start] + new_memes + src[end:]
log("[OK] CORNER_MEMES translated to Russian")

# 3. Add "6-7" meme trigger logic
if 'shown67Ref' not in src:
    anchor_state = 'const cornerTimerRef = useRef<any>(null);'
    pos = src.find(anchor_state)
    if pos < 0:
        log("[FAIL] cornerTimerRef not found"); sys.exit(3)
    nl = src.find('\n', pos)
    
    six_seven_code = '''
  const shown67Ref = useRef<Set<string>>(new Set());
  const prevOrderIdRef = useRef<string>("");

  React.useEffect(() => {
    const oid = (lane as any)?.order_id || (lane as any)?.orderId || "";
    if (oid !== prevOrderIdRef.current) {
      prevOrderIdRef.current = oid;
      shown67Ref.current.clear();
    }
  }, [(lane as any)?.order_id, (lane as any)?.orderId]);

  React.useEffect(() => {
    if (!lane?.players) return;
    if (lane.status === "free" || lane.status === "finished") {
      shown67Ref.current.clear();
      return;
    }
    for (const p of lane.players) {
      if (!p.frames) continue;
      for (let i = 0; i < p.frames.length; i++) {
        const f = p.frames[i];
        if (f?.completed && f?.cumulative_score === 67) {
          const key = `${p.name}-${i}`;
          if (!shown67Ref.current.has(key)) {
            shown67Ref.current.add(key);
            setCornerPopup({ text: "SIX SEVEN", emoji: "6️⃣7️⃣", id: Date.now() });
            if (cornerTimerRef.current) clearTimeout(cornerTimerRef.current);
            cornerTimerRef.current = setTimeout(() => setCornerPopup(null), 3000);
            return;
          }
        }
      }
    }
  }, [lane?.players, lane?.status]);
'''
    src = src[:nl] + six_seven_code + src[nl:]
    log("[OK] 6-7 meme effect added")

p.write_text(src)
PY

log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/TvPanel/TvPanel.tsx" "$TV"
    fail "Build failed"
fi

log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js'); s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. На TV: Unregister SW → Clear site data → Ctrl+Shift+R"
