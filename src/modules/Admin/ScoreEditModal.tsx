import React, { useMemo, useState } from "react";

interface ScoreEditModalProps {
  laneId: number;
  playerIdx: number;
  playerName: string;
  initialRolls: number[];
  maxFrames?: number;
  onClose: () => void;
  onSaved?: () => void;
}

interface FrameCalc {
  frame: number;
  rolls: number[];
  cum: number | null;
  completed: boolean;
  isStrike: boolean;
  isSpare: boolean;
}

// JS-порт BowlingScorer.calculate_frame_scores для live-preview
function computeFrames(rolls: number[], maxFrames: number = 10): FrameCalc[] {
  const out: FrameCalc[] = [];
  let i = 0;
  let cum = 0;
  for (let f = 1; f <= maxFrames; f++) {
    if (i >= rolls.length) {
      out.push({ frame: f, rolls: [], cum: null, completed: false, isStrike: false, isSpare: false });
      continue;
    }
    if (f < maxFrames) {
      if (rolls[i] === 10) {
        if (i + 2 < rolls.length) {
          const s = 10 + rolls[i+1] + rolls[i+2];
          cum += s;
          out.push({ frame: f, rolls: [10], cum, completed: true, isStrike: true, isSpare: false });
        } else {
          out.push({ frame: f, rolls: [10], cum: null, completed: false, isStrike: true, isSpare: false });
        }
        i += 1;
      } else if (i + 1 < rolls.length) {
        const r1 = rolls[i], r2 = rolls[i+1];
        if (r1 + r2 === 10) {
          if (i + 2 < rolls.length) {
            const s = 10 + rolls[i+2];
            cum += s;
            out.push({ frame: f, rolls: [r1, r2], cum, completed: true, isStrike: false, isSpare: true });
          } else {
            out.push({ frame: f, rolls: [r1, r2], cum: null, completed: false, isStrike: false, isSpare: true });
          }
        } else {
          cum += r1 + r2;
          out.push({ frame: f, rolls: [r1, r2], cum, completed: true, isStrike: false, isSpare: false });
        }
        i += 2;
      } else {
        out.push({ frame: f, rolls: [rolls[i]], cum: null, completed: false, isStrike: false, isSpare: false });
        i += 1;
      }
    } else {
      const fr = rolls.slice(i, i + 3);
      const s = fr.reduce((a, b) => a + b, 0);
      cum += s;
      const isStrike = fr[0] === 10;
      const isSpare = !isStrike && fr.length >= 2 && fr[0] + fr[1] === 10;
      const completed = isStrike || isSpare ? fr.length >= 3 : fr.length >= 2;
      out.push({ frame: f, rolls: fr, cum: completed ? cum : null, completed, isStrike, isSpare });
      i += fr.length;
    }
  }
  return out;
}

function rollLabel(r: number, idx: number, frameRolls: number[], frame: number, maxFrames: number): string {
  if (r === 0) return "–";
  if (idx === 1 && frameRolls[0] !== 10 && frameRolls[0] + r === 10) return "/";
  if (frame === maxFrames && idx === 2 && frameRolls[0] === 10 && frameRolls[1] !== 10 && frameRolls[1] + r === 10) return "/";
  if (r === 10) return "X";
  return String(r);
}

export function ScoreEditModal({
  laneId, playerIdx, playerName, initialRolls, maxFrames = 10, onClose, onSaved,
}: ScoreEditModalProps) {
  const [rolls, setRolls] = useState<number[]>(() => [...initialRolls]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const frames = useMemo(() => computeFrames(rolls, maxFrames), [rolls, maxFrames]);
  const totalScore = useMemo(() => {
    for (let i = frames.length - 1; i >= 0; i--) {
      if (frames[i].cum !== null) return frames[i].cum!;
    }
    return 0;
  }, [frames]);

  // Найти global_start этого фрейма в текущем массиве rolls
  const frameStartIdx = (frameIdx: number): number => {
    let s = 0;
    for (let f = 0; f < frameIdx; f++) s += frames[f].rolls.length;
    return s;
  };

  const setFrameRoll = (frameIdx: number, rollIdx: number, value: number) => {
    const cleanVal = Math.max(0, Math.min(10, value || 0));
    const targetFrame = frames[frameIdx];
    const gs = frameStartIdx(frameIdx);
    const oldLen = targetFrame.rolls.length;

    const newFrameRolls = [...targetFrame.rolls];
    while (newFrameRolls.length <= rollIdx) newFrameRolls.push(0);
    newFrameRolls[rollIdx] = cleanVal;

    const before = rolls.slice(0, gs);
    const after = rolls.slice(gs + oldLen);
    setRolls([...before, ...newFrameRolls, ...after]);
  };

  const addRoll = (frameIdx: number) => {
    const targetFrame = frames[frameIdx];
    const gs = frameStartIdx(frameIdx);
    const oldLen = targetFrame.rolls.length;
    const before = rolls.slice(0, gs);
    const after = rolls.slice(gs + oldLen);
    setRolls([...before, ...targetFrame.rolls, 0, ...after]);
  };

  const removeLastRoll = (frameIdx: number) => {
    const targetFrame = frames[frameIdx];
    if (targetFrame.rolls.length === 0) return;
    const gs = frameStartIdx(frameIdx);
    const oldLen = targetFrame.rolls.length;
    const before = rolls.slice(0, gs);
    const after = rolls.slice(gs + oldLen);
    setRolls([...before, ...targetFrame.rolls.slice(0, -1), ...after]);
  };

  const clearAll = () => { if (confirm("Стереть все броски?")) setRolls([]); };
  const clearFrame = (frameIdx: number) => {
    const targetFrame = frames[frameIdx];
    const gs = frameStartIdx(frameIdx);
    const before = rolls.slice(0, gs);
    const after = rolls.slice(gs + targetFrame.rolls.length);
    setRolls([...before, ...after]);
  };

  const save = async () => {
    setSaving(true); setError(null);
    try {
      const r = await fetch(`/api/lanes/${laneId}/players/${playerIdx}/rolls`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rolls }),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        setError(j?.detail || `HTTP ${r.status}`);
        return;
      }
      onSaved?.();
      onClose();
    } catch (e: any) {
      setError(e?.message || "Сеть недоступна");
    } finally {
      setSaving(false);
    }
  };

  const maxRollsPerFrame = (f: number) => f === maxFrames ? 3 : 1;

  return (
    <div className="fixed inset-0 z-[250] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3"
         onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl"
           onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base font-black uppercase tracking-wide text-slate-900">
              Редактирование счёта
            </h2>
            <p className="text-xs text-slate-500 font-bold">
              {playerName} · Дорожка {laneId} · {rolls.length} бросков
            </p>
          </div>
          <button onClick={onClose}
            className="size-9 rounded-lg hover:bg-slate-200 flex items-center justify-center text-slate-500">
            ✕
          </button>
        </div>

        {/* Body: frame grid */}
        <div className="flex-1 overflow-auto p-4">
          {/* Header row */}
          <div className="grid grid-cols-[60px_1fr_80px_80px] gap-2 mb-2 px-2 text-[10px] font-black uppercase tracking-wider text-slate-400">
            <div>Фрейм</div>
            <div>Броски</div>
            <div className="text-right">Счёт</div>
            <div className="text-right">Итого</div>
          </div>

          {frames.map((fr, fIdx) => (
            <div key={fIdx}
              className={`grid grid-cols-[60px_1fr_80px_80px] gap-2 items-center px-2 py-2 rounded-lg mb-1 ${
                fr.isStrike ? "bg-amber-50" : fr.isSpare ? "bg-blue-50" : "bg-slate-50"
              }`}>
              <div className="text-xs font-black text-slate-500">
                F{fr.frame}
                {fr.isStrike && <span className="ml-1 text-amber-600">X</span>}
                {fr.isSpare && <span className="ml-1 text-blue-600">/</span>}
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                {fr.rolls.map((r, rIdx) => (
                  <div key={rIdx} className="flex items-center gap-0.5">
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={r}
                      onChange={(e) => setFrameRoll(fIdx, rIdx, parseInt(e.target.value) || 0)}
                      className="w-12 px-1 py-1 text-center border border-slate-200 rounded text-sm font-bold outline-none focus:border-blue-500"
                    />
                    <span className="text-[9px] text-slate-500 font-bold w-3">
                      {rollLabel(r, rIdx, fr.rolls, fr.frame, maxFrames)}
                    </span>
                  </div>
                ))}

                {/* Add/Remove buttons */}
                {(fr.rolls.length === 0 ||
                  (fr.rolls.length < maxRollsPerFrame(fr.frame) &&
                    !fr.completed &&
                    fr.rolls[0] !== 10)) && fr.rolls.length < 3 && (
                  <button onClick={() => addRoll(fIdx)}
                    className="text-xs px-2 py-1 rounded bg-emerald-100 text-emerald-700 hover:bg-emerald-200 font-bold"
                    title="Добавить бросок">+</button>
                )}
                {fr.rolls.length > 0 && (
                  <button onClick={() => removeLastRoll(fIdx)}
                    className="text-xs px-2 py-1 rounded bg-rose-100 text-rose-700 hover:bg-rose-200 font-bold"
                    title="Убрать последний бросок">−</button>
                )}
                {fr.rolls.length > 0 && (
                  <button onClick={() => clearFrame(fIdx)}
                    className="text-[10px] px-2 py-1 rounded bg-slate-200 text-slate-600 hover:bg-slate-300 font-bold ml-1"
                    title="Очистить фрейм">×</button>
                )}
              </div>

              <div className="text-right text-sm font-bold text-slate-700">
                {fr.isStrike ? "X" : fr.isSpare ? "/" : fr.rolls.length === 2 ? fr.rolls[0] + fr.rolls[1] : "—"}
              </div>
              <div className="text-right text-base font-black text-slate-900">
                {fr.cum !== null ? fr.cum : "—"}
              </div>
            </div>
          ))}

          {/* Total */}
          <div className="mt-4 px-3 py-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
            <span className="text-sm font-black uppercase tracking-wider text-blue-700">Итог партии</span>
            <span className="text-2xl font-black text-blue-900">{totalScore}</span>
          </div>

          {error && (
            <div className="mt-3 px-3 py-2 bg-rose-50 border border-rose-200 rounded text-sm text-rose-800 font-bold">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button onClick={clearAll}
            className="px-4 py-2 rounded-lg bg-rose-100 text-rose-700 text-xs font-bold uppercase hover:bg-rose-200">
            Очистить всё
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose}
              className="px-4 py-2 rounded-lg text-slate-700 text-xs font-bold uppercase hover:bg-slate-200">
              Отмена
            </button>
            <button onClick={save} disabled={saving}
              className="px-6 py-2 rounded-lg bg-blue-600 text-white text-xs font-black uppercase hover:bg-blue-700 disabled:opacity-50">
              {saving ? "Сохраняю..." : "Сохранить"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
