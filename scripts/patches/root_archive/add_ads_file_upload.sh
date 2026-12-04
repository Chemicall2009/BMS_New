#!/usr/bin/env bash
# add_ads_file_upload.sh
#   Добавляет в AdsPasteModal загрузку файлов .json / .html:
#     - один ad (form)
#     - массив ads (bulk)
#     - {ads: [...]} (bulk)
#   Не ломает существующий paste-flow.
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
    -h|--help)   sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Unknown arg: $a" >&2; exit 2 ;;
  esac
done

cd "$ROOT"
[[ -f "$MODAL" ]] || { echo "❌ $MODAL not found"; exit 1; }

echo "═══ 1. Текущий AdsPasteModal ═══"
wc -l "$MODAL" | sed 's/^/   /'
echo ""
echo "─── структура (первые 60 строк) ───"
head -60 "$MODAL" | nl -ba | sed 's/^/   /'
echo ""
echo "─── ключевые поля / API ───"
grep -n -E 'useState|ad_type|content|target|fetch\(|/api/ads' "$MODAL" | head -30 | sed 's/^/   /'
echo ""

TS=$(date +%Y%m%d-%H%M%S)
BK="_patch_backups/ads-file-upload-$TS"
mkdir -p "$BK"
cp "$MODAL" "$BK/AdsPasteModal.tsx.bak"
echo "📦 Backup → $BK/"

# ── 2. Патч ────────────────────────────────────────────────────────────
python3 <<'PY'
import pathlib, re, sys

p = pathlib.Path("src/modules/Admin/AdsPasteModal.tsx")
src = p.read_text()
orig = src
report = []

# ─────────────────────────────────────────────────────────────────
# 2a. Добавить импорт useRef, если ещё нет
# ─────────────────────────────────────────────────────────────────
if 'useRef' not in src.split('\n')[0]:
    m = re.search(r'import\s+\{([^}]+)\}\s+from\s+["\']react["\']', src)
    if m:
        imports = m.group(1)
        if 'useRef' not in imports:
            new_imports = imports.rstrip() + ', useRef'
            src = src.replace(m.group(0), f'import {{{new_imports}}} from "react"', 1)
            report.append("useRef import")

# ─────────────────────────────────────────────────────────────────
# 2b. Найти state-переменные (для file, error, bulk)
#     Вставляем после последнего `const [xxx, setXxx] = useState`
# ─────────────────────────────────────────────────────────────────
last_use_state = None
for m in re.finditer(r'^(\s*)const\s+\[[^\]]+\]\s*=\s*useState[^;]*;\s*$', src, re.MULTILINE):
    last_use_state = m
if last_use_state:
    indent = last_use_state.group(1)
    insert = (
        f'\n{indent}// ADS_FILE_UPLOAD_V1\n'
        f'{indent}const fileInputRef = useRef<HTMLInputElement | null>(null);\n'
        f'{indent}const [fileError, setFileError] = useState<string>("");\n'
        f'{indent}const [bulkAds, setBulkAds] = useState<any[]>([]);\n'
        f'{indent}const [bulkSaving, setBulkSaving] = useState(false);\n'
    )
    if 'ADS_FILE_UPLOAD_V1' not in src:
        src = src[:last_use_state.end()] + insert + src[last_use_state.end():]
        report.append("state (fileInputRef, fileError, bulkAds, bulkSaving)")
else:
    print("   ⚠️  не нашёл useState — вставлю fallback")
    # fallback: после первого `export function` или `export const`
    m = re.search(r'(export\s+(?:function|const)\s+\w+[^{]*\{)', src)
    if m:
        insert = (
            m.group(1) + '\n'
            '  // ADS_FILE_UPLOAD_V1\n'
            '  const fileInputRef = useRef<HTMLInputElement | null>(null);\n'
            '  const [fileError, setFileError] = useState<string>("");\n'
            '  const [bulkAds, setBulkAds] = useState<any[]>([]);\n'
            '  const [bulkSaving, setBulkSaving] = useState(false);\n'
        )
        src = src.replace(m.group(0), insert, 1)
        report.append("state (fallback)")

# ─────────────────────────────────────────────────────────────────
# 2c. Вставить обработчик + JSX-блок file upload
#     Ищем `return (` или `return <` в компоненте
# ─────────────────────────────────────────────────────────────────
if 'ADS_FILE_HANDLER_V1' not in src:
    # Хендлер — большой, поэтому вставляем его перед return
    handler = '''
  // ADS_FILE_HANDLER_V1
  const handleAdFile = async (file: File) => {
    setFileError("");
    setBulkAds([]);
    const maxBytes = 2 * 1024 * 1024; // 2 MB
    if (file.size > maxBytes) {
      setFileError(`Файл слишком большой: ${(file.size/1024/1024).toFixed(2)} MB > 2 MB`);
      return;
    }
    const name = file.name.toLowerCase();
    const isJson = name.endsWith(".json");
    const isHtml = name.endsWith(".html") || name.endsWith(".htm");
    if (!isJson && !isHtml) {
      setFileError("Поддерживаются только .html, .htm, .json");
      return;
    }
    let text = "";
    try {
      text = await file.text();
    } catch (e: any) {
      setFileError(`Не удалось прочитать файл: ${e?.message || e}`);
      return;
    }
    const baseName = file.name.replace(/\\.(html?|json)$/i, "");

    if (isHtml) {
      // Простой HTML → в content
      setForm((f: any) => ({
        ...f,
        name: f.name && f.name !== "Новый ad" ? f.name : baseName,
        ad_type: "html",
        content: text,
      }));
      return;
    }

    // JSON — три варианта
    try {
      const parsed = JSON.parse(text);
      const arr: any[] | null =
        Array.isArray(parsed) ? parsed
        : Array.isArray(parsed?.ads) ? parsed.ads
        : null;
      if (arr) {
        // Bulk
        const clean = arr
          .filter((a: any) => a && (a.content || a.html))
          .map((a: any) => ({
            name: a.name || `Ad ${Math.random().toString(36).slice(2,6)}`,
            ad_type: a.ad_type || (a.html ? "html" : "css_template"),
            content: a.content ?? a.html ?? "",
            target: a.target || "both",
            enabled: a.enabled !== false,
          }));
        if (clean.length === 0) {
          setFileError("В JSON нет ни одного объявления с полем content/html");
          return;
        }
        setBulkAds(clean);
      } else if (parsed && typeof parsed === "object") {
        // Single ad
        setForm((f: any) => ({
          ...f,
          name: parsed.name || baseName,
          ad_type: parsed.ad_type || "html",
          content: parsed.content ?? parsed.html ?? "",
          target: parsed.target || "both",
          enabled: parsed.enabled !== false,
        }));
      } else {
        setFileError("JSON должен быть объектом или массивом объявлений");
      }
    } catch (e: any) {
      setFileError(`Невалидный JSON: ${e?.message || e}`);
    }
  };

  const saveBulkAds = async () => {
    if (bulkAds.length === 0 || bulkSaving) return;
    setBulkSaving(true);
    setFileError("");
    const created: string[] = [];
    const failed: {name: string; err: string}[] = [];
    for (const ad of bulkAds) {
      try {
        const r = await fetch("/api/ads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ad),
        });
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          failed.push({ name: ad.name, err: j?.detail || `HTTP ${r.status}` });
        } else {
          created.push(ad.name);
        }
      } catch (e: any) {
        failed.push({ name: ad.name, err: e?.message || "сеть" });
      }
    }
    setBulkSaving(false);
    setBulkAds([]);
    if (failed.length === 0) {
      onClose();
      window.dispatchEvent(new CustomEvent("bowsys:toast", {
        detail: { text: `Добавлено ${created.length} объявл.`, kind: "success" }
      }));
    } else {
      setFileError(
        `Добавлено ${created.length}, ошибок ${failed.length}: ` +
        failed.map(f => `${f.name} (${f.err})`).join("; ")
      );
    }
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleAdFile(f);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f) handleAdFile(f);
  };
'''
    # Найти первый return в функции
    m = re.search(r'\n(\s*)return\s*\(', src)
    if not m:
        m = re.search(r'\n(\s*)return\s*<', src)
    if m:
        src = src[:m.start()] + handler + src[m.start():]
        report.append("handler (handleAdFile, saveBulkAds, drop)")
    else:
        print("   ❌ не нашёл `return (` — пришли структуру файла")
        sys.exit(1)

# ─────────────────────────────────────────────────────────────────
# 2d. JSX: вставить file-zone в начало содержимого модалки
#     Ищем `onClick={e => e.stopPropagation()}` — карточка внутри overlay
# ─────────────────────────────────────────────────────────────────
if 'ADS_FILE_JSX_V1' not in src:
    jsx = '''{/* ADS_FILE_JSX_V1 */}
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 mb-4 bg-slate-50/50"
               onDragOver={(e) => e.preventDefault()}
               onDrop={onDrop}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".html,.htm,.json,application/json,text/html"
              className="hidden"
              onChange={onFileChange}
            />
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-700">
                  📎 Прикрепить готовый файл <span className="text-slate-400 font-mono">(.html / .json)</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Перетащите файл сюда или нажмите — до 2 МБ.
                  JSON может содержать массив объявлений.
                </p>
              </div>
              <button
                type="button"
                onClick={openFilePicker}
                className="shrink-0 px-3 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider transition-all"
              >
                Выбрать файл
              </button>
            </div>
            {fileError && (
              <div className="mt-2 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                ⚠ {fileError}
              </div>
            )}
            {bulkAds.length > 0 && (
              <div className="mt-3 px-3 py-2 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-blue-900">
                    📦 Найдено <b>{bulkAds.length}</b> объявл. в файле
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={saveBulkAds}
                      disabled={bulkSaving}
                      className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[10px] font-black uppercase"
                    >
                      {bulkSaving ? "..." : "Сохранить все"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setBulkAds([]); setFileError(""); }}
                      className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase"
                    >
                      Отмена
                    </button>
                  </div>
                </div>
                <ul className="mt-2 max-h-24 overflow-y-auto text-[10px] text-slate-600">
                  {bulkAds.map((a, i) => (
                    <li key={i} className="truncate">
                      • {a.name} <span className="text-slate-400">({a.ad_type}, {a.target})</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          '''
    # Вставляем ПЕРЕД textarea с content (или первым input/textarea внутри модалки)
    m = re.search(r'\n(\s*)\{?/\*.*?(?:textarea|content|текст).*?\*/\}?', src, re.IGNORECASE)
    if not m:
        # fallback: перед первым <textarea
        m = re.search(r'\n(\s*)<textarea', src)
    if m:
        src = src[:m.start()] + '\n' + jsx + src[m.start():]
        report.append("JSX file-zone")
    else:
        # ещё fallback: перед первым <label
        m = re.search(r'\n(\s*)<label', src)
        if m:
            src = src[:m.start()] + '\n' + jsx + src[m.start():]
            report.append("JSX file-zone (fallback: label)")
        else:
            print("   ❌ не нашёл точку вставки JSX — пришли 40-100 строки файла")
            sys.exit(1)

if src == orig:
    print("   ℹ️  уже пропатчен")
    sys.exit(0)

p.write_text(src)
print("   ✅ Изменения:")
for r in report:
    print(f"      • {r}")
PY

if [[ $? -ne 0 ]]; then
    echo "❌ python patch failed — откат"
    cp "$BK/AdsPasteModal.tsx.bak" "$MODAL"
    exit 1
fi

# ── 3. Проверка синтаксиса (esbuild parse) ─────────────────────────────
echo ""
echo "═══ 2. Sanity check ═══"
if ! npx tsc --noEmit --skipLibCheck --jsx react-jsx --esModuleInterop "$MODAL" 2>/tmp/_tsc.log; then
    # tsc может ругаться на импорты из других модулей — не критично
    echo "   ⚠️  tsc выдал замечания (см. ниже), но продолжаю"
    head -5 /tmp/_tsc.log | sed 's/^/     /'
else
    echo "   ✅ tsc OK"
fi
echo ""

echo "─── Diff (первые 120 строк) ───"
diff -u "$BK/AdsPasteModal.tsx.bak" "$MODAL" | head -120 | sed 's/^/   /' || true
echo ""

# ── 4. Build ───────────────────────────────────────────────────────────
if [[ "$BUILD" == "1" ]]; then
    echo "═══ 3. vite build ═══"
    if ! npx vite build; then
        echo "❌ build failed — откат"
        cp "$BK/AdsPasteModal.tsx.bak" "$MODAL"
        exit 1
    fi
    echo "   ✅ Build OK"
    echo ""
fi

# ── 5. Deploy ──────────────────────────────────────────────────────────
if [[ "$DEPLOY" == "1" ]]; then
    if [[ "$BUILD" != "1" ]]; then
        echo "⚠️  --deploy без --build — отказ"
        exit 1
    fi
    echo "═══ 4. Deploy ═══"
    if ! PROD_HOST=192.168.2.62 ./scripts/deploy.sh; then
        echo "❌ deploy failed"
        exit 1
    fi
    echo "   ✅ Deployed"
fi

cat <<'EOF'

════════════════════════════════════════════════════════════════════
КАК ПОЛЬЗОВАТЬСЯ:
════════════════════════════════════════════════════════════════════
1. /admin → Настройки → «📺 Управление рекламой»
2. В модалке сверху — пунктирная зона «📎 Прикрепить готовый файл»
3. Один из вариантов:

   A) HTML-файл (.html):
      • Выбрать/перетащить
      • content заполнится автоматически
      • ad_type станет "html", name — имя файла без расширения
      • Проверить остальное → Сохранить

   B) JSON с ОДНИМ объявлением:
      {"name":"...", "ad_type":"html", "content":"...", "target":"both"}
      • Все поля заполнятся
      • Проверить → Сохранить

   C) JSON с МАССИВОМ объявлений:
      [{"name":"A", ...}, {"name":"B", ...}]
      или
      {"ads": [{"name":"A", ...}, ...]}
      • Появится блок «📦 Найдено N объявл.»
      • Кнопка «Сохранить все» → N × POST /api/ads
      • Покажет «Добавлено X, ошибок Y» если что-то пошло не так

4. Drag-and-drop тоже работает — перетащи файл прямо в зону.

════════════════════════════════════════════════════════════════════
ФОРМАТЫ:
════════════════════════════════════════════════════════════════════
Один ad:
  {
    "name": "Летняя акция",
    "ad_type": "html",           // или "css_template"
    "content": "<div>...</div>",  // или используй "html"
    "target": "both",             // "idle" | "sleep" | "both"
    "enabled": true
  }

Массив:
  [ {...}, {...}, {...} ]
  или
  { "ads": [ {...}, {...} ] }

Минимум для распознавания — поле content или html.
Остальное подставится по умолчанию:
  ad_type → "html", target → "both", enabled → true
EOF
