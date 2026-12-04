#!/usr/bin/env bash
set -uo pipefail
ROOT=/home/rog/BoWSys
MODAL=src/modules/Admin/AdsPasteModal.tsx
DEPLOY=0
BUILD=1
for a in "$@"; do
  case "$a" in
    --deploy)    DEPLOY=1 ;;
    --no-deploy) DEPLOY=0 ;;
    --no-build)  BUILD=0 ;;
    --build)     BUILD=1 ;;
    -h|--help)   sed -n '2,12p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$MODAL" ]] || { echo "❌ $MODAL not found"; exit 1; }

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/ads-upload-fix-$TS"
mkdir -p "$BK"
cp "$MODAL" "$BK/AdsPasteModal.tsx.bak"
echo "📦 Backup → $BK/"

python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/Admin/AdsPasteModal.tsx")
src = p.read_text()
orig = src
changes = []

# 1. HTML-ветка: setForm → setName/setHtml/setTarget
html_setform = re.compile(
    r'setForm\s*\(\s*\(\s*f\s*:\s*any\s*\)\s*=>\s*\(\s*\{[^}]*?ad_type\s*:\s*"html"[^}]*?\}\s*\)\s*\)\s*;',
    re.DOTALL,
)
replacement_html = (
    'setEditingId(null);\n'
    '      setName(baseName);\n'
    '      setHtml(text);\n'
    '      setTarget("both");'
)
src, n1 = html_setform.subn(replacement_html, src, count=1)
if n1: changes.append("1: HTML-ветка")

# 2. JSON single: setForm → отдельные setters
json_setform = re.compile(
    r'setForm\s*\(\s*\(\s*f\s*:\s*any\s*\)\s*=>\s*\(\s*\{[^}]*?name\s*:\s*parsed\.name[^}]*?\}\s*\)\s*\)\s*;',
    re.DOTALL,
)
replacement_json = (
    'setEditingId(null);\n'
    '        setName(parsed.name || baseName);\n'
    '        setHtml(parsed.content ?? parsed.html ?? "");\n'
    '        setTarget((parsed.target || "both") as "idle" | "sleep" | "both");\n'
    '        if (parsed.duration_sec) setDuration(Number(parsed.duration_sec));'
)
src, n2 = json_setform.subn(replacement_json, src, count=1)
if n2: changes.append("2: JSON single")

# 3. saveBulkAds: /api/ads → /api/ads/paste
bulk_pattern = re.compile(
    r'const r = await fetch\(\s*"/api/ads"\s*,\s*\{\s*'
    r'method:\s*"POST"\s*,\s*'
    r'headers:\s*\{\s*"Content-Type":\s*"application/json"\s*\}\s*,\s*'
    r'body:\s*JSON\.stringify\(\s*ad\s*\)\s*,?\s*\}\s*\)\s*;',
    re.DOTALL,
)
bulk_replacement = (
    'const r = await fetch("/api/ads/paste", {\n'
    '          method: "POST",\n'
    '          headers: { "Content-Type": "application/json" },\n'
    '          body: JSON.stringify({\n'
    '            name: ad.name,\n'
    '            html: ad.content ?? ad.html ?? "",\n'
    '            duration_sec: 10,\n'
    '            target: ad.target || "both",\n'
    '          }),\n'
    '        });'
)
src, n3 = bulk_pattern.subn(bulk_replacement, src, count=1)
if n3: changes.append("3: saveBulkAds → /api/ads/paste")

# Проверка остатков setForm
remaining = len(re.findall(r'\bsetForm\b', src))
if remaining:
    print(f"   ⚠️  Осталось {remaining} setForm — пришли контекст")
    for m in re.finditer(r'.{80}setForm.{120}', src, re.DOTALL):
        print(f"      ...{m.group(0)[:200]}...")
    sys.exit(1)

if src == orig:
    print("   ℹ️  Изменений нет — уже исправлено?")
    sys.exit(0)

p.write_text(src)
print("   ✅ Исправлено:")
for c in changes: print(f"      • {c}")
PY

if [[ $? -ne 0 ]]; then
    echo "❌ fix failed — откат"
    cp "$BK/AdsPasteModal.tsx.bak" "$MODAL"
    exit 1
fi

echo ""
echo "═══ Diff ═══"
diff -u "$BK/AdsPasteModal.tsx.bak" "$MODAL" | sed 's/^/   /' || true

echo ""
echo "═══ tsc --noEmit ═══"
if npx tsc --noEmit --skipLibCheck --jsx react-jsx --esModuleInterop 2>/tmp/_tsc.log; then
    echo "   ✅ tsc OK"
else
    if grep -q 'AdsPasteModal' /tmp/_tsc.log; then
        echo "   ❌ ошибки в AdsPasteModal:"
        grep 'AdsPasteModal' /tmp/_tsc.log | head -10 | sed 's/^/     /'
        cp "$BK/AdsPasteModal.tsx.bak" "$MODAL"
        echo "   ↩️  откат"
        exit 1
    else
        echo "   ⚠️  tsc ругается на другие файлы — продолжаю"
    fi
fi

if [[ "$BUILD" == "1" ]]; then
    echo ""
    echo "═══ vite build ═══"
    if ! npx vite build; then
        echo "❌ build failed — откат"
        cp "$BK/AdsPasteModal.tsx.bak" "$MODAL"
        exit 1
    fi
    echo "   ✅ Build OK"
fi

if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo ""
    echo "═══ Deploy ═══"
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"
fi

echo ""
echo "════════════════════════════════════════════════════════════════════"
echo "ПРОВЕРКА: F12 → Unregister SW → Clear site data → Ctrl+Shift+R"
echo "/admin → Настройки → Управление рекламой → выбрать файл"
echo "════════════════════════════════════════════════════════════════════"
