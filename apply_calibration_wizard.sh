#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

EQ="src/modules/Equipment"
WIZ="$EQ/CalibrationWizard.tsx"
EP="$EQ/EquipmentPanel.tsx"
CSS="src/tv-extra.css"

[[ -f "$EP" ]] || fail "$EP not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/calib-wizard-$TS"
mkdir -p "$BACKUP/src/modules/Equipment" "$BACKUP/src"
cp "$EP" "$BACKUP/src/modules/Equipment/"
[[ -f "$CSS" ]] && cp "$CSS" "$BACKUP/src/"
log "Backup → $BACKUP"

# ═══════════════════════════════════════════════════════════════════════════
# 1. Создать CalibrationWizard.tsx (новый файл)
# ═══════════════════════════════════════════════════════════════════════════
log "Creating $WIZ..."
cat > "$WIZ" <<'TSXEOF'
import React, { useState, useEffect } from "react";

interface Props {
  onClose: () => void;
  initialLane?: number;
  onOpenCalibration?: (laneId: number) => void;
  onOpenRake?: (laneId: number) => void;
}

interface WizardState {
  cameraOk: boolean | null;
  cameraErr: string;
  calibOk: boolean | null;
  calibPins: number;
  refEmptyOk: boolean | null;
  refFullOk: boolean | null;
  testOk: boolean | null;
  testStanding: number[] | null;
  rakeOk: boolean | null;
  fboxOk: boolean | null;
  fboxVer: string;
  finalOk: boolean | null;
  finalErr: string;
}

const STEPS = [
  { id: "lane", title: "Выбор дорожки", icon: "1️⃣" },
  { id: "camera", title: "Проверка камеры", icon: "2️⃣" },
  { id: "calib", title: "Калибровка 10 кегль", icon: "3️⃣" },
  { id: "refs", title: "Эталоны (пусто/10)", icon: "4️⃣" },
  { id: "test", title: "Тест распознавания", icon: "5️⃣" },
  { id: "rake", title: "Калибровка грабель", icon: "6️⃣" },
  { id: "fbox", title: "Проверка FBox", icon: "7️⃣" },
  { id: "final", title: "Финальный тест", icon: "8️⃣" },
];

export function CalibrationWizard({ onClose, initialLane = 1, onOpenCalibration, onOpenRake }: Props) {
  const [step, setStep] = useState(0);
  const [laneId, setLaneId] = useState(initialLane);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<WizardState>({
    cameraOk: null, cameraErr: "",
    calibOk: null, calibPins: 0,
    refEmptyOk: null, refFullOk: null,
    testOk: null, testStanding: null,
    rakeOk: null,
    fboxOk: null, fboxVer: "",
    finalOk: null, finalErr: "",
  });

  // Auto-check on step change
  useEffect(() => {
    if (step === 1) checkCamera();
    if (step === 2) checkCalibration();
    if (step === 3) checkRefs();
    if (step === 6) checkFbox();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, laneId]);

  async function checkCamera() {
    setBusy(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/snapshot?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) {
        setState(s => ({ ...s, cameraOk: false, cameraErr: `HTTP ${r.status}` }));
      } else {
        const ct = r.headers.get("content-type") || "";
        if (ct.includes("image")) {
          setState(s => ({ ...s, cameraOk: true, cameraErr: "" }));
        } else {
          setState(s => ({ ...s, cameraOk: false, cameraErr: ct }));
        }
      }
    } catch (e: any) {
      setState(s => ({ ...s, cameraOk: false, cameraErr: e?.message || "network" }));
    } finally { setBusy(false); }
  }

  async function checkCalibration() {
    try {
      const r = await fetch(`/api/camera/${laneId}/calibration`);
      const j = await r.json();
      const pins = j?.pin_positions || {};
      const pinCount = Object.keys(pins).length;
      setState(s => ({ ...s, calibOk: pinCount >= 10, calibPins: pinCount }));
    } catch {
      setState(s => ({ ...s, calibOk: false, calibPins: 0 }));
    }
  }

  async function checkRefs() {
    try {
      const r = await fetch(`/api/camera/${laneId}/reference_status`);
      const j = await r.json();
      setState(s => ({
        ...s,
        refEmptyOk: Boolean(j?.empty?.exists),
        refFullOk: Boolean(j?.full?.exists),
      }));
    } catch {
      setState(s => ({ ...s, refEmptyOk: false, refFullOk: false }));
    }
  }

  async function saveRef(kind: "empty" | "full") {
    setBusy(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/save_reference`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref_type: kind }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.detail || `HTTP ${r.status}`);
      await checkRefs();
    } catch (e: any) {
      alert(`Ошибка эталона: ${e?.message || "network"}`);
    } finally { setBusy(false); }
  }

  async function runTest() {
    setBusy(true);
    try {
      const r = await fetch(`/api/camera/${laneId}/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const j = await r.json();
      setState(s => ({
        ...s,
        testOk: r.ok,
        testStanding: Array.isArray(j?.standing_pins) ? j.standing_pins : null,
      }));
    } catch {
      setState(s => ({ ...s, testOk: false, testStanding: null }));
    } finally { setBusy(false); }
  }

  async function checkFbox() {
    try {
      const r = await fetch(`/api/registry`);
      const j = await r.json();
      const reg = j?.registry || j?.devices || {};
      const key = `fbox_lane${laneId}`;
      const dev = reg[key] || Object.values(reg).find((d: any) => Number(d?.lane_id) === laneId);
      setState(s => ({
        ...s,
        fboxOk: Boolean(dev && (dev as any)?.status === "ok"),
        fboxVer: String((dev as any)?.version || ""),
      }));
    } catch {
      setState(s => ({ ...s, fboxOk: false, fboxVer: "" }));
    }
  }

  async function finalTest() {
    setBusy(true);
    try {
      const before = await fetch(`/api/lanes/${laneId}`).then(r => r.json());
      const beforeRolls = (before?.lane?.players?.[0]?.rolls || []).length;
      const r = await fetch(`/api/lanes/${laneId}/manual_shot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pins_hit: 10, speed_cms: 800 }),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      await new Promise(res => setTimeout(res, 800));
      const after = await fetch(`/api/lanes/${laneId}`).then(r => r.json());
      const afterRolls = (after?.lane?.players?.[0]?.rolls || []).length;
      setState(s => ({
        ...s,
        finalOk: afterRolls > beforeRolls,
        finalErr: afterRolls > beforeRolls ? "" : "Бросок не записался (игра не запущена?)",
      }));
    } catch (e: any) {
      setState(s => ({ ...s, finalOk: false, finalErr: e?.message || "network" }));
    } finally { setBusy(false); }
  }

  const canNext = (() => {
    switch (STEPS[step].id) {
      case "camera": return state.cameraOk === true;
      case "calib":  return state.calibOk === true;
      case "refs":   return state.refEmptyOk === true && state.refFullOk === true;
      case "test":   return state.testOk === true;
      case "rake":   return true;   // optional
      case "fbox":   return state.fboxOk === true;
      default:       return true;
    }
  })();

  const isLast = step === STEPS.length - 1;
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="fixed inset-0 z-[250] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="px-6 py-4 border-b bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">Мастер калибровки</h2>
            <p className="text-xs text-slate-500">Дорожка {laneId} · шаг {step + 1} из {STEPS.length}</p>
          </div>
          <button onClick={onClose} className="size-9 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500">✕</button>
        </div>

        {/* Progress */}
        <div className="h-1 bg-slate-100">
          <div className="h-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
        </div>

        {/* Steps nav */}
        <div className="px-6 py-3 border-b bg-white overflow-x-auto flex gap-1.5">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setStep(i)}
              className={`shrink-0 px-2.5 py-1 rounded text-[10px] font-bold transition ${
                i === step ? "bg-blue-500 text-white" :
                i < step ? "bg-emerald-100 text-emerald-700" :
                "bg-slate-100 text-slate-400"
              }`}
            >
              {s.icon} {s.title}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">

          {step === 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Выберите дорожку</h3>
              <div className="grid grid-cols-4 gap-3">
                {[1, 2, 3, 4].map(n => (
                  <button
                    key={n}
                    onClick={() => setLaneId(n)}
                    className={`py-6 rounded-xl font-black text-2xl transition ${
                      laneId === n ? "bg-blue-500 text-white shadow-lg" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="text-sm text-slate-500">
                💡 Мастер проведёт по 8 шагам: камера → кегли → эталоны → тест → грабли → FBox → финальный бросок.
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Проверка камеры</h3>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-sm text-slate-600 mb-3">
                  Система запросит снимок с камеры дорожки {laneId}. Если камера не отвечает — проверьте сеть/питание.
                </p>
                <button onClick={checkCamera} disabled={busy} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                  {busy ? "Проверяю..." : "🔄 Проверить снова"}
                </button>
              </div>
              {state.cameraOk === true && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 font-bold">
                  ✅ Камера online
                </div>
              )}
              {state.cameraOk === false && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700">
                  <p className="font-bold">❌ Камера не отвечает</p>
                  <p className="text-xs mt-1">{state.cameraErr}</p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Калибровка 10 кегль</h3>
              <p className="text-sm text-slate-600">
                Нужно расставить 10 точек на кеглях. Откроется редактор — кликайте по кадру в порядке 1→10.
              </p>
              <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                <button
                  onClick={() => onOpenCalibration?.(laneId)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold"
                >
                  🎯 Открыть редактор калибровки
                </button>
                <button onClick={checkCalibration} className="ml-2 px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-bold">
                  🔄 Обновить статус
                </button>
              </div>
              {state.calibOk === true && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 font-bold">
                  ✅ Калибровка сохранена ({state.calibPins}/10 точек)
                </div>
              )}
              {state.calibOk === false && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-700">
                  ⚠️ Точек: {state.calibPins}/10. Расставьте все 10 и сохраните.
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Эталоны (пустой дек / 10 кеглей)</h3>
              <p className="text-sm text-slate-600">
                Эталоны позволяют детектору работать по вычитанию фона (точнее в любом свете).
                <br/>1. Сметайте все кегли → нажмите «📷 Пустой дек»
                <br/>2. Поставьте 10 кеглей → нажмите «📷 10 кеглей»
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => saveRef("empty")}
                  disabled={busy}
                  className={`py-6 rounded-xl font-bold text-sm transition ${
                    state.refEmptyOk ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  } disabled:opacity-50`}
                >
                  {busy ? "..." : state.refEmptyOk ? "✅ Пустой дек" : "📷 Пустой дек"}
                </button>
                <button
                  onClick={() => saveRef("full")}
                  disabled={busy}
                  className={`py-6 rounded-xl font-bold text-sm transition ${
                    state.refFullOk ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  } disabled:opacity-50`}
                >
                  {busy ? "..." : state.refFullOk ? "✅ 10 кеглей" : "📷 10 кеглей"}
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Опционально — если не сохранить, детектор работает по классическому порогу (менее точный).
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Тест распознавания</h3>
              <p className="text-sm text-slate-600">
                Система сделает снимок и покажет, сколько кегль распознано как «стоит».
              </p>
              <button onClick={runTest} disabled={busy} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                {busy ? "Тестирую..." : "🧪 Запустить тест"}
              </button>
              {state.testOk === true && state.testStanding && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <p className="font-bold text-emerald-700">✅ Распознано: {state.testStanding.length} кегль</p>
                  <p className="text-xs text-emerald-600 mt-1">
                    [ {state.testStanding.join(", ")} ]
                  </p>
                </div>
              )}
              {state.testOk === false && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700">
                  ❌ Тест не прошёл. Проверьте калибровку и эталоны.
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Калибровка грабель</h3>
              <p className="text-sm text-slate-600">
                Укажите на кадре, где грабли находятся в исходном положении (2-4 точки ROI).
                Это нужно чтобы сервер знал, когда грабли вернулись в «парковку».
              </p>
              <button
                onClick={() => onOpenRake?.(laneId)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold"
              >
                🧹 Открыть калибровку грабель
              </button>
              <p className="text-xs text-slate-500">
                Опционально — если грабли не используются (rakeControlEnabled=false), можно пропустить.
              </p>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Проверка FBox</h3>
              <p className="text-sm text-slate-600">Проверим, что контроллер FBox32 дорожки {laneId} в сети.</p>
              <button onClick={checkFbox} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-bold">
                🔄 Проверить FBox
              </button>
              {state.fboxOk === true && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 font-bold">
                  ✅ FBox online {state.fboxVer && `(v${state.fboxVer})`}
                </div>
              )}
              {state.fboxOk === false && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700">
                  ❌ FBox offline или не привязан
                </div>
              )}
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Финальный тест</h3>
              <p className="text-sm text-slate-600">
                Симулируем бросок (10 кегль, 800 см/с). Проверяем что счёт обновился.
                <br/>⚠️ Дорожка должна быть в игре — нажмите ПУСК в админке, если ещё не запущена.
              </p>
              <button onClick={finalTest} disabled={busy} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                {busy ? "Тестирую..." : "🎳 Симулировать бросок"}
              </button>
              {state.finalOk === true && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-emerald-700 font-bold">
                  ✅ Всё работает! Бросок записан, счёт обновлён.
                </div>
              )}
              {state.finalOk === false && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-rose-700">
                  ❌ {state.finalErr || "Ошибка"}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-slate-50 flex items-center justify-between">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="px-4 py-2 rounded-lg text-slate-600 font-bold disabled:opacity-30"
          >
            ← Назад
          </button>
          {!isLast ? (
            <button
              onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
              disabled={!canNext}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg font-bold disabled:opacity-30"
            >
              Далее →
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold"
            >
              🎉 Завершить
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
TSXEOF
log "  [OK] wizard created"

# ═══════════════════════════════════════════════════════════════════════════
# 2. Подключить кнопку в EquipmentPanel
# ═══════════════════════════════════════════════════════════════════════════
log "Adding Wizard button to EquipmentPanel..."
EP="$EP" python3 <<'PY'
import os, pathlib, sys, re
p = pathlib.Path(os.environ["EP"]); src = p.read_text()

if 'CalibrationWizard' in src:
    print("  [skip] already wired"); sys.exit(0)

# Add import
import_anchor = 'import { CameraCalibrationModal } from "./CameraCalibrationModal";'
if import_anchor in src:
    src = src.replace(import_anchor, import_anchor + '\nimport { CalibrationWizard } from "./CalibrationWizard";', 1)
    print("  [OK] import added")
else:
    # try other anchor
    m = re.search(r'^import\s+\{', src, re.MULTILINE)
    if m:
        src = src[:m.start()] + 'import { CalibrationWizard } from "./CalibrationWizard";\n' + src[m.start():]
        print("  [OK] import prepended")
    else:
        print("  [FAIL] no import anchor"); sys.exit(2)

# Add state (find useState<...> near CameraCalibrationModal state)
state_anchor = re.search(r'const\s+\[calibLane[^\]]*\]\s*=\s*React\.useState[^;]+;', src)
if state_anchor:
    insert = '\n  const [wizardOpen, setWizardOpen] = React.useState(false);\n  const [wizardLane, setWizardLane] = React.useState<number>(1);\n'
    src = src[:state_anchor.end()] + insert + src[state_anchor.end():]
    print("  [OK] wizard state added")
else:
    # fallback — find first useState
    m = re.search(r'(function\s+EquipmentPanel[^{]*\{)', src)
    if m:
        insert = '\n  const [wizardOpen, setWizardOpen] = React.useState(false);\n  const [wizardLane, setWizardLane] = React.useState<number>(1);\n'
        src = src[:m.end()] + insert + src[m.end():]
        print("  [OK] wizard state inserted after function body start")
    else:
        print("  [FAIL] cannot find state anchor"); sys.exit(3)

# Add button to Overview — near beginning of return JSX
# Find "Обзор" section header (or overview content)
btn_marker = 'Управление камерами'  # heuristic
pos = src.find(btn_marker)
if pos < 0:
    # fallback: find first <h2> or <h3> inside Overview view
    m = re.search(r'(\{[a-zA-Z]+\s*===\s*["\']overview["\']\s*&&)', src)
    if m:
        pos = m.end()
    else:
        print("  [WARN] cannot find overview section — manual button placement needed")
        # still add wizard render at end
        pos = -1

if pos > 0:
    line_start = src.rfind('\n', 0, pos) + 1
    indent = src[line_start:pos]
    btn = f'''
{indent}<button
{indent}  onClick={{() => {{ setWizardLane(1); setWizardOpen(true); }}}}
{indent}  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-600/20"
{indent}  title="Пошаговый мастер: камера → кегли → эталоны → тест → грабли → FBox"
{indent}>
{indent}  🎯 Мастер калибровки
{indent}</button>
'''
    src = src[:pos] + btn + src[pos:]
    print("  [OK] button added to overview")

# Add wizard render at end of main return (before final closing)
# Find last `</div>` before `);` of component return
# Heuristic: append inside root div
close_match = re.search(r'(\n\s*\);\s*\}\s*)$', src)
if close_match:
    # Find a good place — before the very last two closing braces
    # Simpler: append wizard render before last closing </div> of return
    # Find last `</div>\n  );`
    last_div_close = src.rfind('</div>', 0, close_match.start())
    if last_div_close > 0:
        wizard_render = '''
      {wizardOpen && (
        <CalibrationWizard
          onClose={() => setWizardOpen(false)}
          initialLane={wizardLane}
          onOpenCalibration={(id) => { /* open calibration */ }}
          onOpenRake={(id) => { /* open rake */ }}
        />
      )}
'''
        src = src[:last_div_close] + wizard_render + src[last_div_close:]
        print("  [OK] wizard render added")

p.write_text(src)
PY
[[ $? -eq 0 ]] || { cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"; fail "EP patch failed"; }

# ═══════════════════════════════════════════════════════════════════════════
# 3. Build
# ═══════════════════════════════════════════════════════════════════════════
log "Building..."
BUILD_OUT=$(npx vite build 2>&1)
if [ $? -ne 0 ]; then
    log "[FAIL] vite build:"
    echo "$BUILD_OUT" | grep -A 8 'ERROR' | head -25
    cp "$BACKUP/src/modules/Equipment/EquipmentPanel.tsx" "$EP"
    rm -f "$WIZ"
    fail "Build failed"
fi
echo "$BUILD_OUT" | tail -3
log "[OK] build"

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

echo ""
echo "═══════════ ВЕРФИКАЦИЯ ═══════════"
echo -n "  CalibrationWizard.tsx:    "; [[ -f "$WIZ" ]] && echo "✅ $(wc -l < "$WIZ") строк" || echo "❌"
echo -n "  Import в EquipmentPanel:  "; grep -c 'CalibrationWizard' "$EP" 2>/dev/null || echo 0
echo -n "  Кнопка «Мастер»:          "; grep -c 'Мастер калибровки' "$EP" 2>/dev/null || echo 0
echo -n "  Wizard render:            "; grep -c 'wizardOpen' "$EP" 2>/dev/null || echo 0

echo ""
cat <<EOF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DONE.  Backup: $BACKUP
Rollback:  cp -r "$BACKUP"/. "$ROOT"/

Создано:
  • src/modules/Equipment/CalibrationWizard.tsx (~450 строк)
  • Кнопка «🎯 Мастер калибровки» в EquipmentPanel (Overview)

Wizard — 8 шагов:
  1. Выбор дорожки (1-4)
  2. Проверка камеры (snapshot)
  3. Калибровка 10 кегль (открывает редактор)
  4. Эталоны empty/full (кнопки 📷)
  5. Тест распознавания (POST /test)
  6. Калибровка грабель (опционально)
  7. Проверка FBox (GET /registry)
  8. Финальный тест (manual_shot)

Особенности:
  • Прогресс-бар сверху
  • Навигация по шагам (можно вернуться)
  • Auto-check при переходе (camera/calib/refs/fbox)
  • Блокировка Next если prerequisite не выполнен
  • На финале — проверка что бросок реально записался в состояние

Что НЕ доделано (требует ручной интеграции):
  • onOpenCalibration / onOpenRake — заглушки. Нужно подключить
    к setCalibLane() / openRake() из EquipmentPanel.
    В Wizard создаётся модалка открытия редактора, но callback пустой.
    Для полной интеграции — передать setCalibLane напрямую.

Что дальше (если нужно):
  1. onOpenCalibration — открыть CameraCalibrationModal для laneId
  2. onOpenRake — открыть RakeCalibrationCard
  3. Добавить ссылку на Wizard из AdminPanel (карточка → "Мастер")
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EOF
