#!/usr/bin/env python3
"""Fix: UI калибровка полярности (v2 — точный anchor)."""
from __future__ import annotations
import re, shutil
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def fix(dry):
    rel = "src/modules/Equipment/EquipmentPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")

    if "polCalibrating" in text or "polarity-calibrate" in text:
        print("  = UI уже есть")
        return 0, 1, 0

    # ── 1. Найти строку "const setTv = (patch: any) => ..." — точный anchor
    m_settv = re.search(
        r'(  const setTv = \(patch: any\) => onUpdateSettings\?\.\(\{ \.\.\.settings, tvSettings: \{ \.\.\.tv, \.\.\.patch \} \}\);\n)',
        text
    )
    if not m_settv:
        print("  ! anchor 'const setTv = ...' не найден")
        # Fallback — ищем любую "const setTv"
        m_alt = re.search(r'(  const setTv = [^\n]+\n)', text)
        if not m_alt:
            print("  ! даже fallback не нашёл")
            return 0, 0, 1
        m_settv = m_alt

    # ── 2. State + handlers — вставить после setTv
    state_inject = (
        "\n"
        "  // v5.10.0: polarity auto-calibration\n"
        "  const [polCalibrating, setPolCalibrating] = React.useState(false);\n"
        "  const [polResult, setPolResult] = React.useState<any>(null);\n"
        "  const [polLane, setPolLane] = React.useState(1);\n"
        "  const runPolCalibrate = async () => {\n"
        "    setPolCalibrating(true);\n"
        "    try {\n"
        "      const r = await fetch(`/api/debug/lanes/${polLane}/polarity-calibrate`, {\n"
        "        method: 'POST', headers: {'Content-Type':'application/json'}, body: '{}'\n"
        "      });\n"
        "      const j = await r.json();\n"
        "      if (r.ok) setPolResult(j);\n"
        "      else alert('Ошибка: ' + (j.detail || 'unknown'));\n"
        "    } catch (e) { alert('Ошибка: ' + e); }\n"
        "    finally { setPolCalibrating(false); }\n"
        "  };\n"
        "  const applyPolCalibrate = async () => {\n"
        "    if (!polResult?.recommendations) return;\n"
        "    const pol: any = {};\n"
        "    for (const k of ['bd1','bd2','fol','2nd']) {\n"
        "      if (polResult.recommendations[k]) pol[k] = polResult.recommendations[k].recommended_polarity;\n"
        "    }\n"
        "    const r = await fetch(`/api/debug/lanes/${polLane}/polarity-apply`, {\n"
        "      method: 'POST', headers: {'Content-Type':'application/json'},\n"
        "      body: JSON.stringify({ polarity: pol })\n"
        "    });\n"
        "    const j = await r.json();\n"
        "    if (r.ok) {\n"
        "      alert('✓ Применено на ' + j.devices_updated + ' устройство(а)');\n"
        "      setPolResult(null);\n"
        "      onUpdateSettings?.({...settings, gameSettings: {...gs, sensorPolarity: j.sensorPolarity}});\n"
        "    } else alert('Ошибка: ' + (j.detail || 'unknown'));\n"
        "  };\n"
    )

    text = text[:m_settv.end()] + state_inject + text[m_settv.end():]
    print("  v +polCalibrating state + handlers")

    # ── 3. UI блок — найти "📡 Применить на FBox" в блоке полярности
    # Используем точный поиск
    pol_btn_anchor = re.search(
        r'(\s*📡 Применить на FBox[\s\S]*?</button>\n)',
        text
    )
    if not pol_btn_anchor:
        print("  ! anchor '📡 Применить на FBox</button>' не найден")
        return 0, 0, 1

    ui_inject = '''
            {/* v5.10.0: авто-калибровка полярности */}
            <div className="mt-3 pt-3 border-t border-slate-200">
              <div className="text-xs font-bold text-slate-600 mb-2">📐 Калибровка полярности (авто)</div>
              <p className="text-[10px] text-slate-500 mb-2">
                1. Убери шар с дорожки, не касайся датчиков.<br/>
                2. Нажми «Зафиксировать покой» — прочитаю raw GPIO и предложу полярность.
              </p>
              <div className="flex items-center gap-2 mb-2">
                <select value={polLane} onChange={e => setPolLane(Number(e.target.value))}
                        className="px-2 py-1 rounded border border-slate-200 text-xs font-bold">
                  {[1,2,3,4].map(n => <option key={n} value={n}>Дорожка {n}</option>)}
                </select>
                <button type="button" onClick={runPolCalibrate} disabled={polCalibrating}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-[10px] font-black uppercase disabled:opacity-40">
                  {polCalibrating ? 'Читаю...' : '📐 Зафиксировать покой'}
                </button>
              </div>
              {polResult?.recommendations && (
                <div className="bg-slate-50 border border-slate-200 rounded p-2 text-[10px] font-mono space-y-1">
                  <div className="font-black text-slate-700 mb-1">Рекомендации:</div>
                  {['bd1','bd2','fol','2nd'].map(k => {
                    const r = polResult.recommendations[k];
                    if (!r) return null;
                    const changed = r.recommended_polarity !== r.current_polarity;
                    return (
                      <div key={k} className={changed ? 'text-amber-700 font-black' : 'text-slate-600'}>
                        {k.toUpperCase()}: idle={r.idle_level} → recommend=<b>{String(r.recommended_polarity).toUpperCase()}</b>
                        {' '}(текущая: {String(r.current_polarity).toUpperCase()})
                        {changed && ' ⚠'}
                      </div>
                    );
                  })}
                  {polResult.warnings?.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-slate-300 text-rose-700">
                      ⚠ Отличий: {polResult.warnings.length} — применить?
                    </div>
                  )}
                  <button type="button" onClick={applyPolCalibrate}
                          className="w-full mt-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase">
                    ✓ Применить рекомендованные
                  </button>
                </div>
              )}
            </div>
'''

    text = text[:pol_btn_anchor.end()] + ui_inject + text[pol_btn_anchor.end():]
    print("  v +UI блок калибровки полярности")

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return 1, 0, 0

def main(dry):
    print("v5.10.0: UI калибровка полярности (v2)")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    a, s, e = fix(dry)
    print(f"\nItogo: v {a} primeneno . = {s} uzhe bylo . x {e} oshibok")
    if not dry and a:
        print("\nДальше:")
        print("  npx vite build")
        print("  sudo systemctl restart bowsys")
    return 0 if e == 0 else 1

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
