#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

ADMIN="src/modules/Admin/AdminPanel.tsx"
[[ -f "$ADMIN" ]] || fail "AdminPanel.tsx not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/faults-modal-$TS"
mkdir -p "$BACKUP/src/modules/Admin"
cp "$ADMIN" "$BACKUP/src/modules/Admin/AdminPanel.tsx"
log "Backup → $BACKUP"

log "Patching AdminPanel.tsx..."
ADMIN="$ADMIN" python3 <<'PY'
import os, pathlib
p = pathlib.Path(os.environ["ADMIN"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# 1. Добавляем состояние модалки
if 'const [showEquipmentFaults' not in src:
    anchor = 'const [scoreModal, setScoreModal]'
    pos = src.find(anchor)
    if pos >= 0:
        nl = src.find('\n', pos)
        src = src[:nl+1] + '  const [showEquipmentFaults, setShowEquipmentFaults] = useState(false);\n' + src[nl+1:]
        log("[OK] Добавлено состояние showEquipmentFaults")
    else:
        log("[WARN] Якорь scoreModal не найден")

# 2. Заменяем огромный блок на кнопку
old_block = '''{equipmentFaults.length > 0 && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4">
            <div className="flex items-center gap-2 mb-2">
              <MaterialIcon name="report" className="text-rose-600" />
              <p className="text-xs font-black uppercase tracking-widest text-rose-700">
                Неполадки оборудования · {equipmentFaults.length}
              </p>
            </div>
            <div className="space-y-1.5">
              {equipmentFaults.map(f => (
                <div key={f.key} className="flex items-start gap-2 text-rose-800">
                  <span className="text-rose-400 mt-0.5">•</span>
                  <div>
                    <p className="text-xs font-bold">{f.title}</p>
                    <p className="text-[10px] text-rose-500">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}'''

new_block = '''{equipmentFaults.length > 0 && (
          <div className="mb-6 flex">
            <button
              onClick={() => setShowEquipmentFaults(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 transition-colors shadow-sm"
            >
              <MaterialIcon name="report" className="text-rose-600 animate-pulse" />
              <span className="text-xs font-black uppercase tracking-widest text-rose-700">
                Неполадки оборудования · {equipmentFaults.length}
              </span>
            </button>
          </div>
        )}'''

if old_block in src:
    src = src.replace(old_block, new_block, 1)
    log("[OK] Огромный блок заменен на компактную кнопку")
else:
    log("[WARN] Точный блок неполадок не найден (возможно, уже заменен)")

# 3. Вставляем модалку перед scoreModal
if 'showEquipmentFaults &&' not in src:
    anchor = '{scoreModal && ('
    pos = src.find(anchor)
    if pos >= 0:
        line_start = src.rfind('\n', 0, pos) + 1
        modal = '''      <AnimatePresence>
        {showEquipmentFaults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowEquipmentFaults(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-rose-50">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                    <MaterialIcon name="report" className="text-xl" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase">Неполадки оборудования</h3>
                    <p className="text-xs text-slate-500 font-medium">Найдено проблем: {equipmentFaults.length}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEquipmentFaults(false)}
                  className="size-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                  <MaterialIcon name="close" className="text-lg" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[60vh] space-y-3">
                {equipmentFaults.map(f => (
                  <div key={f.key} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-rose-500"></span>
                      {f.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 ml-3.5">{f.detail}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                <button
                  onClick={() => setShowEquipmentFaults(false)}
                  className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-black uppercase tracking-wider hover:bg-black transition-colors"
                >
                  Понятно
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

'''
        src = src[:line_start] + modal + src[line_start:]
        log("[OK] Модалка добавлена в JSX")
    else:
        log("[WARN] Якорь scoreModal не найден для вставки модалки")

p.write_text(src)
PY

log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] build success"
else
    log "[FAIL] build failed — restoring"
    cp "$BACKUP/src/modules/Admin/AdminPanel.tsx" "$ADMIN"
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

log "DONE. На ПК админки: Unregister SW → Clear site data → Ctrl+Shift+R"
