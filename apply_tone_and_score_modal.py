#!/usr/bin/env python3
"""BoWSys - tone selector + fix frame edit + proper score modal."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding="utf-8")

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════════
# 1. Backend: POST /api/lanes/{id}/tone
# ═══════════════════════════════════════════════════════════════════════════
TONE_EP = '''    @app.post("/api/lanes/{lane_id}/tone")
    async def set_lane_tone(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """BoWSys: сменить tone (standard/kids/adult) на лету."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        tone = str(payload.get("tone", "")).lower().strip()
        if tone not in ("standard", "kids", "adult"):
            raise HTTPException(400, f"tone must be standard|kids|adult, got {tone!r}")
        old = lane.get("tone", "standard")
        lane["tone"] = tone
        logger.info("Lane %d: tone changed %s -> %s", lane_id, old, tone)
        try:
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        except Exception:
            pass
        return {"success": True, "lane_id": lane_id, "tone": tone, "previous": old}

'''

def patch_tone_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if '"/api/lanes/{lane_id}/tone"' in text:
        return _skip("tone endpoint already exists")
    anchor = '    @app.post("/api/lanes/{lane_id}/preflight")'
    if anchor not in text:
        return _fail("preflight anchor not found")
    text = text.replace(anchor, TONE_EP + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("POST /api/lanes/{id}/tone", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. Backend: PUT /api/lanes/{id}/players/{idx}/rolls
# ═══════════════════════════════════════════════════════════════════════════
ROLLS_EP = '''    @app.put("/api/lanes/{lane_id}/players/{player_idx}/rolls")
    async def replace_player_rolls(
        lane_id: int, player_idx: int, payload: Dict[str, Any] = Body(default={}),
        state_mgr: StateManager = Depends(get_state_mgr),
        ws_hub: WebSocketHub = Depends(get_ws_hub),
    ):
        """BoWSys: заменить ПОЛНЫЙ массив rolls игрока (для модалки редактирования)."""
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        players = lane.get("players", [])
        if player_idx < 0 or player_idx >= len(players):
            raise HTTPException(404, "Player not found")
        new_rolls = payload.get("rolls")
        if not isinstance(new_rolls, list):
            raise HTTPException(400, "rolls must be an array")
        clean = []
        for r in new_rolls:
            try:
                v = int(r)
            except Exception:
                v = 0
            clean.append(max(0, min(10, v)))
        player = players[player_idx]
        player["rolls"] = clean
        max_frames = 10
        if str(lane.get("mode", "")).startswith("mad_"):
            try:
                max_frames = int(str(lane["mode"]).split("_")[1])
            except Exception:
                max_frames = 10
        BowlingScorer.recalculate_player(player, max_frames=max_frames)
        logger.info("Lane %d: player %d rolls replaced with %d rolls", lane_id, player_idx, len(clean))
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        return {"success": True, "lane_id": lane_id, "player_idx": player_idx,
                "player": player, "total": player.get("total_score")}

'''

def patch_rolls_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if '"/api/lanes/{lane_id}/players/{player_idx}/rolls"' in text:
        return _skip("rolls endpoint already exists")
    # Anchor: existing frames edit endpoint
    anchor = '    @app.post("/api/lanes/{lane_id}/players/{player_idx}/frames/{frame_idx}")'
    if anchor not in text:
        return _fail("frames anchor not found")
    text = text.replace(anchor, ROLLS_EP + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("PUT /api/lanes/{id}/players/{idx}/rolls", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. Backend: FIX edit_player_frame (splice instead of replace)
# ═══════════════════════════════════════════════════════════════════════════
def patch_edit_frame_bug(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "BoWSys: splice frame rolls" in text:
        return _skip("edit_player_frame already fixed")
    
    # Find the broken block
    old = '''        player = lane["players"][player_idx]
        player["rolls"] = new_rolls

        max_frames = 10
        if lane.get("mode", "").startswith("mad_"):
            try:
                max_frames = int(lane["mode"].split("_")[1])
            except Exception:
                max_frames = 10

        BowlingScorer.recalculate_player(player, max_frames=max_frames)
        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        return {"success": True, "player": player}'''
    
    new = '''        player = lane["players"][player_idx]
        
        # BoWSys: splice frame rolls into player.rolls (NOT replace whole array!)
        max_frames = 10
        if lane.get("mode", "").startswith("mad_"):
            try:
                max_frames = int(lane["mode"].split("_")[1])
            except Exception:
                max_frames = 10
        
        frames = BowlingScorer.calculate_frame_scores(player.get("rolls", []), max_frames=max_frames)
        if frame_idx < 0 or frame_idx >= max_frames:
            raise HTTPException(400, f"frame_idx {frame_idx} out of range 0..{max_frames-1}")
        
        # Find global_start and length of this frame in the flat array
        gs = 0
        old_len = 0
        if frame_idx < len(frames):
            gs = frames[frame_idx].get("global_start", 0)
            old_len = len(frames[frame_idx].get("rolls", []))
        else:
            # Frame not yet reached - append at end
            gs = len(player.get("rolls", []))
            old_len = 0
        
        # Sanitize new frame rolls
        clean = []
        for r in new_rolls:
            try:
                v = int(r)
            except Exception:
                v = 0
            clean.append(max(0, min(10, v)))
        
        # Splice: [before this frame] + [new frame rolls] + [after this frame]
        flat = list(player.get("rolls", []))
        before = flat[:gs]
        after = flat[gs + old_len:]
        player["rolls"] = before + clean + after
        
        BowlingScorer.recalculate_player(player, max_frames=max_frames)
        await ws_hub.broadcast("GAME_UPDATE", _lane_payload(lane_id, lane))
        return {"success": True, "player": player, "frame_idx": frame_idx, "spliced_at": gs}'''
    
    if old not in text:
        return _fail("edit_player_frame body anchor not found")
    text = text.replace(old, new, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        return _fail(f"syntax: {e}")
    if not dry: _backup(rel); _w(rel, text)
    return _ok("FIX edit_player_frame (splice, not replace)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. Frontend: LaneToneSelector (добавляется в AdminPanel)
# ═══════════════════════════════════════════════════════════════════════════
TONE_SELECTOR = '''
// BoWSys: выбор режима (tone) на карточке дорожки
const LANE_TONES: { value: string; label: string; color: string }[] = [
  { value: "standard", label: "Стандарт", color: "text-slate-600" },
  { value: "kids",     label: "Детский",  color: "text-pink-600" },
  { value: "adult",    label: "18+",      color: "text-rose-600" },
];

function LaneToneSelector({ laneId, currentTone, onChange }: {
  laneId: number;
  currentTone?: string;
  onChange: (t: string) => void;
}) {
  const tone = currentTone || "standard";
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
        Режим
      </span>
      <select
        value={tone}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer"
      >
        {LANE_TONES.map(t => (
          <option key={t.value} value={t.value}>{t.label}</option>
        ))}
      </select>
    </div>
  );
}

async function setLaneTone(laneId: number, tone: string) {
  try {
    await fetch(`/api/lanes/${laneId}/tone`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tone }),
    });
  } catch (e) {
    console.error("setLaneTone failed", e);
  }
}
'''

def patch_tone_selector(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    if not (ROOT/rel).is_file():
        return _fail("AdminPanel.tsx not found")
    text = _r(rel)
    if "function LaneToneSelector" in text:
        return _skip("LaneToneSelector already exists")
    # Insert after last import
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps: return _fail("no imports")
    text = text[:imps[-1].end()] + "\n" + TONE_SELECTOR + "\n" + text[imps[-1].end():]
    if not dry: _backup(rel); _w(rel, text)
    return _ok("AdminPanel.tsx: +LaneToneSelector +setLaneTone", dry)


def patch_tone_in_card(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    text = _r(rel)
    if "<LaneToneSelector" in text:
        return _skip("LaneToneSelector already in card")
    # Insert right after LaneThemeSelector block
    anchor_pattern = re.compile(
        r'(<LaneThemeSelector\s+laneId=\{lane\.id\}[^/]*?/>\s*</div>)',
        re.DOTALL,
    )
    m = anchor_pattern.search(text)
    if not m:
        # Try without </div> wrapper
        anchor_pattern2 = re.compile(r'(<LaneThemeSelector\s+laneId=\{lane\.id\}[^/]*?/>)')
        m = anchor_pattern2.search(text)
        if not m:
            return _fail("LaneThemeSelector not found in card")
        insert = (
            '\n<div className="mt-2">'
            '<LaneToneSelector '
            'laneId={lane.id} '
            'currentTone={(lane as any).tone} '
            'onChange={async (t) => { await setLaneTone(lane.id, t); }} '
            '/></div>'
        )
        text = text[:m.end()] + insert + text[m.end():]
    else:
        insert = (
            '\n<div className="mt-2">'
            '<LaneToneSelector '
            'laneId={lane.id} '
            'currentTone={(lane as any).tone} '
            'onChange={async (t) => { await setLaneTone(lane.id, t); }} '
            '/></div>'
        )
        text = text[:m.end()] + insert + text[m.end():]
    if not dry: _backup(rel); _w(rel, text)
    return _ok("AdminPanel.tsx: +<LaneToneSelector> после темы", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. Frontend: ScoreEditModal.tsx (новый файл)
# ═══════════════════════════════════════════════════════════════════════════
SCORE_MODAL = '''import React, { useMemo, useState } from "react";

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
  if (r === 10) return "X";
  if (idx === 1 && frameRolls[0] !== 10 && frameRolls[0] + r === 10) return "/";
  if (frame === maxFrames && idx === 2 && frameRolls[1] !== 10 && frameRolls[1] + r === 10) return "/";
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
'''

def patch_score_modal(dry):
    rel = "src/modules/Admin/ScoreEditModal.tsx"
    if (ROOT/rel).is_file():
        return _skip("ScoreEditModal.tsx already exists")
    if not dry: _w(rel, SCORE_MODAL)
    return _ok("ScoreEditModal.tsx: created (10 frames + live total)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 6. Frontend: fix handleEditScore в App.tsx (send full rolls to /rolls)
# ═══════════════════════════════════════════════════════════════════════════
def patch_handle_edit_score(dry):
    rel = "src/App.tsx"
    text = _r(rel)
    if "BoWSys: send full rolls array" in text:
        return _skip("App.tsx: handleEditScore already fixed")
    old = '''  const handleEditScore = (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => {
    const lane: any = lanes[laneId];
    const player: any = lane?.players?.[playerIndex];
    const frame = player?.frames?.[frameIndex];
    let rolls: number[] = Array.isArray(frame) ? [...frame] : (Array.isArray(frame?.rolls) ? [...frame.rolls] : []);
    while ((rolls || []).length <= rollIndex) rolls.push(0);
    rolls[rollIndex] = Number(value) || 0;
    postJson(`/api/lanes/${laneId}/players/${playerIndex}/frames/${frameIndex}`, { rolls });
  };'''
    new = '''  const handleEditScore = (laneId: number, playerIndex: number, frameIndex: number, rollIndex: number, value: number) => {
    const lane: any = lanes[laneId];
    const player: any = lane?.players?.[playerIndex];
    if (!player) return;
    // BoWSys: send full rolls array to /rolls endpoint (correct splice by server)
    const flat: number[] = [...(player.rolls || [])];
    const frames: any[] = player.frames || [];
    const frame = frames[frameIndex];
    const gs = typeof frame?.global_start === "number" ? frame.global_start : 0;
    while (flat.length <= gs + rollIndex) flat.push(0);
    flat[gs + rollIndex] = Number(value) || 0;
    putJson(`/api/lanes/${laneId}/players/${playerIndex}/rolls`, { rolls: flat });
  };'''
    if old not in text:
        return _fail("handleEditScore anchor not found")
    text = text.replace(old, new, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("App.tsx: handleEditScore → /rolls (full array)", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 7. Frontend: попытаться заменить inline frame editor на кнопку "Редактировать счёт"
# ═══════════════════════════════════════════════════════════════════════════
def patch_add_modal_trigger(dry):
    """Ищем «Редактирование счета» и добавляем кнопку открытия модалки."""
    rel = "src/modules/Admin/AdminPanel.tsx"
    text = _r(rel)
    if "ScoreEditModal" in text:
        return _skip("ScoreEditModal already imported/used")
    
    # 1. Добавить импорт
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if imps:
        text = text[:imps[-1].end()] + \
            'import { ScoreEditModal } from "./ScoreEditModal";\n' + \
            text[imps[-1].end():]
    
    # 2. Найти "Редактирование счета" и добавить кнопку рядом
    heading_patterns = [
        r'Редактирование счета \(Фреймы\)',
        r'Редактирование счета',
        r'Редактирование счёта',
    ]
    
    found_heading = False
    for pat in heading_patterns:
        m = re.search(pat, text)
        if m:
            found_heading = True
            print(f"  found heading: {pat!r} at pos {m.start()}")
            break
    
    if found_heading:
        # Добавить состояние модалки: { lane: number, player: number, name: string, rolls: number[] } | null
        state_anchor = re.search(r'const \[adminSubTab, setAdminSubTab\]', text)
        if state_anchor:
            state_add = '\n  const [scoreModal, setScoreModal] = useState<{ lane: number; player: number; name: string; rolls: number[] } | null>(null);\n'
            # Find end of the line with adminSubTab
            line_end = text.find("\n", state_anchor.start())
            text = text[:line_end+1] + state_add + text[line_end+1:]
            print(f"  v state scoreModal added near adminSubTab")
        else:
            print(f"  ~ adminSubTab state not found - modal trigger not added")
        
        # Insert modal component at end of AdminPanel return (before final `);`)
        # Find the closing return - typically `  );\n}` for AdminPanel
        m2 = re.search(r'(\n  \);\n\}\s*$)', text)
        if m2 and "scoreModal" in text:
            modal_jsx = '''
      {scoreModal && (
        <ScoreEditModal
          laneId={scoreModal.lane}
          playerIdx={scoreModal.player}
          playerName={scoreModal.name}
          initialRolls={scoreModal.rolls}
          onClose={() => setScoreModal(null)}
          onSaved={() => {
            fetch(`/api/lanes/${scoreModal.lane}`).then(r => r.ok ? r.json() : null).then(j => {
              if (j?.lane) {
                window.dispatchEvent(new CustomEvent("tv:lane-changed", { detail: { lane_id: scoreModal.lane } }));
              }
            }).catch(() => {});
          }}
        />
      )}
'''
            text = text[:m2.start()] + modal_jsx + text[m2.start():]
            print(f"  v ScoreEditModal JSX added")
    
    if not dry: _backup(rel); _w(rel, text)
    return _ok("AdminPanel.tsx: +ScoreEditModal import + state (manual trigger needed)", dry)


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("fastapi_app.py: POST /tone",              patch_tone_endpoint),
    ("fastapi_app.py: PUT /rolls",              patch_rolls_endpoint),
    ("fastapi_app.py: FIX edit_player_frame",   patch_edit_frame_bug),
    ("AdminPanel.tsx: LaneToneSelector",        patch_tone_selector),
    ("AdminPanel.tsx: tone в карточке",         patch_tone_in_card),
    ("ScoreEditModal.tsx (new)",                patch_score_modal),
    ("App.tsx: handleEditScore fix",            patch_handle_edit_score),
    ("AdminPanel.tsx: modal import/state",      patch_add_modal_trigger),
]


def cmd_apply(dry):
    print("BoWSys - tone selector + fix score edit + modal")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        r = fn(dry)
        if not r: continue
        a, s, e = r
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    
    if not dry and ta:
        import subprocess
        for f in ["server/api/fastapi_app.py"]:
            r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                              cwd=str(ROOT), capture_output=True, text=True)
            print(f"  {'v' if r.returncode == 0 else 'x'} {f}: syntax")
        
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("\nВАЖНО: модалка редактирования счёта создана, но нужна кнопка для открытия.")
        print("Скрипт попробовал добавить state — но trigger-кнопку надо вставить вручную")
        print("рядом с 'Редактирование счета (Фреймы)':")
        print('')
        print('  <button onClick={() => setScoreModal({')
        print('    lane: lane.id,')
        print('    player: playerIdx,')
        print('    name: player.name,')
        print('    rolls: player.rolls || [],')
        print('  })} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold">')
        print('    ✏️ Редактировать счёт')
        print('  </button>')
        print('')
        print("Или пришли фрагмент AdminPanel.tsx вокруг 'Редактирование счета' — вставлю точнее.")
    return 1 if te else 0


def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    print("\nНовый файл НЕ удалён автоматически: rm -f src/modules/Admin/ScoreEditModal.tsx")
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)


if __name__ == "__main__":
    sys.exit(main())
