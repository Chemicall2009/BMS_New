#!/usr/bin/env bash
# =====================================================================
# fix_adplayer_idle.sh
#   Patches AdPlayer idle gating so lanes with status time_expired or
#   finished also show ads (previously only status === "free" did).
#
#   Idempotent — safe to re-run.
#
# Usage:
#   ./fix_adplayer_idle.sh              # patch + build (no deploy)
#   ./fix_adplayer_idle.sh --deploy     # patch + build + deploy
#   ./fix_adplayer_idle.sh --no-build   # patch only
#   ./fix_adplayer_idle.sh -h           # help
# =====================================================================
set -euo pipefail

print_help() {
cat <<'EOF'
fix_adplayer_idle.sh — patch AdPlayer idle gating

Usage:
  ./fix_adplayer_idle.sh              patch + build (no deploy)
  ./fix_adplayer_idle.sh --deploy     patch + build + deploy to 192.168.2.62
  ./fix_adplayer_idle.sh --no-build   patch only
  ./fix_adplayer_idle.sh -h           this help

Backup: _patch_backups/adplayer-idle-fix-<timestamp>/
EOF
}

ROOT="/home/rog/BoWSys"
DEPLOY=0
BUILD=1

for arg in "$@"; do
    case "$arg" in
        --deploy)    DEPLOY=1 ;;
        --no-deploy) DEPLOY=0 ;;
        --no-build)  BUILD=0 ;;
        --build)     BUILD=1 ;;
        -h|--help)   print_help; exit 0 ;;
        *) echo "Unknown arg: $arg" >&2; exit 2 ;;
    esac
done

cd "$ROOT"
FILE="src/modules/TvPanel/AdPlayer.tsx"

if [[ ! -f "$FILE" ]]; then
    echo "❌ Not found: $FILE (run from BoWSys repo root)" >&2
    exit 1
fi

# ── 1. Backup ─────────────────────────────────────────────────────────
TS=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="_patch_backups/adplayer-idle-fix-$TS"
mkdir -p "$BACKUP_DIR"
cp "$FILE" "$BACKUP_DIR/AdPlayer.tsx.bak"
echo "📦 Backup → $BACKUP_DIR/AdPlayer.tsx.bak"

# ── 2. Patch ──────────────────────────────────────────────────────────
echo ""
echo "🔧 Patching $FILE ..."

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/TvPanel/AdPlayer.tsx")
src = p.read_text()

NEW_EXPR = '(lane?.status === "time_expired" || lane?.status === "finished") ? "idle" :'

# Matches the *unpatched* form: `lane?.status === "free" ? "idle" :`
# followed on the next line by `tvMode === "sleep"`. Captures the
# original indentation so both blocks (line 135, line 150) match even
# if they use different indentation.
old_re = re.compile(
    r'(lane\?\.status === "free" \? "idle" :)(\s*\n)(\s*)(tvMode === "sleep")',
    re.MULTILINE
)

def repl(m):
    indent = m.group(3)
    return (
        m.group(1) + m.group(2) +
        indent + NEW_EXPR + '\n' +
        indent + m.group(4)
    )

new_src, n = old_re.subn(repl, src)

if n > 0:
    p.write_text(new_src)
    print(f"✅ Patched {n} occurrence(s)")
else:
    if NEW_EXPR in src:
        print("ℹ️  Already patched — 0 remaining unpatched patterns")
    else:
        print("❌ Pattern not found and NEW_EXPR absent")
        print("   Inspect: grep -n 'status === \"free\"' src/modules/TvPanel/AdPlayer.tsx")
        sys.exit(1)
PY

# ── 3. Verify ─────────────────────────────────────────────────────────
echo ""
echo "🔎 Verification:"
OLD_COUNT=$(grep -c 'lane?.status === "free" ? "idle" :' "$FILE" || true)
NEW_COUNT=$(grep -c '(lane?.status === "time_expired" || lane?.status === "finished") ? "idle"' "$FILE" || true)
echo "   OLD pattern (unpatched) : $OLD_COUNT  (expect 0 after fix)"
echo "   NEW pattern (patched)   : $NEW_COUNT  (expect ≥ 2)"
if [[ "$NEW_COUNT" -lt 2 ]]; then
    echo "   ⚠️  Fewer than 2 patched blocks — inspect manually if you expected 2"
fi
echo ""
echo "   Diff:"
diff -u "$BACKUP_DIR/AdPlayer.tsx.bak" "$FILE" | sed 's/^/     /' || true

# ── 4. Build ──────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "🏗️  Building (vite) ..."
    if ! npx vite build; then
        echo "❌ Build failed — aborting" >&2
        exit 1
    fi
    echo "✅ Build complete"
    echo ""
    echo "   Bundle sanity — 'time_expired' in dist:"
    if grep -l 'time_expired' dist/assets/*.js 2>/dev/null; then
        :
    else
        echo "     (string not found — check dist/ was regenerated)"
    fi
fi

# ── 5. Deploy ─────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    echo ""
    echo "🚀 Deploying to 192.168.2.62 ..."
    if [[ ! -x scripts/deploy.sh ]]; then
        echo "❌ scripts/deploy.sh missing or not executable" >&2
        exit 1
    fi
    PROD_HOST=192.168.2.62 ./scripts/deploy.sh
    echo "✅ Deployed"
else
    echo ""
    echo "ℹ️  Deploy skipped (pass --deploy to push to 192.168.2.62)"
fi

# ── 6. Next steps ─────────────────────────────────────────────────────
cat <<'EOF'

════════════════════════════════════════════════════════════════════
NEXT STEPS  (browser, not bash)
════════════════════════════════════════════════════════════════════

1. Open  http://192.168.2.62:3000/tv/1
2. F12 → Application → Service Workers → Unregister
3. Application → Storage → Clear site data
4. Ctrl+Shift+R

5. F12 → Console → paste:

   console.log('=== ADS CHECK ===');
   fetch('/api/ads').then(r=>r.json()).then(j => {
     console.log('ads:', j.ads?.length, 'enabled:', j.settings?.enabled,
                 'showOnIdle:', j.settings?.showOnIdle,
                 'idleIntervalSec:', j.settings?.idleIntervalSec);
   });
   fetch('/api/lanes/1').then(r=>r.json()).then(j => {
     console.log('lane.status:', j.lane?.status);
   });
   let n = 0;
   const iv = setInterval(() => {
     n++;
     const ov = document.querySelector('.tv-ad-overlay');
     const iframe = document.querySelector('.tv-ad-html-frame');
     const css = document.querySelector('.tv-ad-css');
     console.log(`[${n*3}s] overlay=${ov?'OK':'--'} html=${iframe?'OK':'--'} css=${css?'OK':'--'}`);
     if (n >= 10) clearInterval(iv);
   }, 3000);

   Expected: within 10–15 s overlay=OK and either html=OK or css=OK.

════════════════════════════════════════════════════════════════════
EOF
