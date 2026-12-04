#!/usr/bin/env python3
"""BoWSys - применить SERVER_VERSION + /api/version + CSS + LaneThemeSelector."""
from __future__ import annotations
import argparse, re, shutil, sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP_DIR = ROOT / "_patch_backups" / TS

SERVER_VERSION = "5.2.0"
FBOX_MIN_VERSION = "6.3.0"

def _backup(rel):
    src = ROOT / rel
    if not src.is_file(): return
    dst = BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0
def _fail(m): print(f"  x {m}"); return 0, 0, 1


# ═══════════════════════════════════════════════════════════════════════════
# 1. Backend: SERVER_VERSION + /api/version
# ═══════════════════════════════════════════════════════════════════════════
def patch_server_constants(dry):
    rel = "server/api/fastapi_app.py"
    text = (ROOT/rel).read_text(encoding="utf-8")
    if "SERVER_VERSION = " in text and "FBOX_MIN_VERSION" in text:
        return _skip("fastapi_app.py: SERVER_VERSION already")
    anchor = 'logger = logging.getLogger("BoWSys.FastAPI")'
    if anchor not in text:
        # Fallback — ищем любой logger = logging.getLogger
        m = re.search(r'logger\s*=\s*logging\.getLogger\([^\n]+\n', text)
        if not m:
            return _fail("logger anchor not found")
        anchor = m.group(0)
    insert = (
        f'# BoWSys версии\n'
        f'SERVER_VERSION = "{SERVER_VERSION}"\n'
        f'FBOX_MIN_VERSION = "{FBOX_MIN_VERSION}"\n'
        f'\n'
        + anchor
    )
    text = text.replace(anchor, insert, 1)
    if not dry: _backup(rel); (ROOT/rel).write_text(text, encoding="utf-8")
    return _ok("fastapi_app.py: +SERVER_VERSION +FBOX_MIN_VERSION", dry)


def patch_version_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = (ROOT/rel).read_text(encoding="utf-8")
    if '"/api/version"' in text:
        return _skip("fastapi_app.py: /api/version already")
    # Anchor: @app.get("/api/health")
    anchors = [
        '    @app.get("/api/health")',
        '@app.get("/api/health")',
    ]
    used = None
    for a in anchors:
        if a in text:
            used = a
            break
    if not used:
        return _fail("/api/health anchor not found")
    indent = "    " if used.startswith("    ") else ""
    ep = (
        f'{indent}@app.get("/api/version")\n'
        f'{indent}async def get_version():\n'
        f'{indent}    import sys, platform\n'
        f'{indent}    return {{\n'
        f'{indent}        "server": SERVER_VERSION,\n'
        f'{indent}        "fbox_min": FBOX_MIN_VERSION,\n'
        f'{indent}        "admin": SERVER_VERSION,\n'
        f'{indent}        "python": sys.version.split()[0],\n'
        f'{indent}        "platform": platform.platform(),\n'
        f'{indent}    }}\n'
        f'\n'
    )
    text = text.replace(used, ep + used, 1)
    if not dry: _backup(rel); (ROOT/rel).write_text(text, encoding="utf-8")
    return _ok("fastapi_app.py: +/api/version", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. CSS admin-lane-card-fix
# ═══════════════════════════════════════════════════════════════════════════
CSS_FIX = '''
/* BoWSys: Admin Lane Cards — fix tiny text + truncation */
.admin-lane-card-fix .text-\\[8px\\]  { font-size: 10px   !important; line-height: 1.3 !important; }
.admin-lane-card-fix .text-\\[9px\\]  { font-size: 11px   !important; line-height: 1.35 !important; }
.admin-lane-card-fix .text-\\[10px\\] { font-size: 12px   !important; line-height: 1.4 !important; }
.admin-lane-card-fix .text-\\[11px\\] { font-size: 13px   !important; line-height: 1.4 !important; }
.admin-lane-card-fix .truncate {
    overflow: visible !important;
    text-overflow: clip !important;
    white-space: normal !important;
    word-break: break-word !important;
}
.admin-lane-card-fix button {
    min-height: 32px !important;
    font-size: 12px !important;
    padding: 6px 12px !important;
}
.admin-lane-card-fix select {
    font-size: 12px !important;
    padding: 6px 10px !important;
    min-height: 32px !important;
}
.admin-lane-card-fix .p-6 { padding: 14px !important; }
.admin-lane-card-fix .p-5 { padding: 12px !important; }
.admin-lane-card-fix .p-4 { padding: 10px !important; }
.admin-lane-card-fix .flex-wrap {
    flex-wrap: wrap !important;
    gap: 6px !important;
}
@media (max-width: 1100px) {
    .admin-lane-card-fix { grid-template-columns: 1fr !important; }
}
'''

def patch_css(dry):
    candidates = ["src/index.css", "src/tv-extra.css", "src/App.css"]
    fp = None
    for c in candidates:
        if (ROOT/c).is_file():
            fp = ROOT/c; rel = c; break
    if not fp:
        return _fail("css file not found")
    text = fp.read_text(encoding="utf-8")
    if ".admin-lane-card-fix" in text:
        return _skip(f"{rel}: admin-lane-card-fix already")
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + CSS_FIX, encoding="utf-8")
    return _ok(f"{rel}: +CSS admin-lane-card-fix", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. LaneThemeSelector component (в AdminPanel.tsx)
# ═══════════════════════════════════════════════════════════════════════════
LANE_SELECTOR = '''
// BoWSys: выбор темы на карточке дорожки
const LANE_THEMES = [
  "modern-dark", "classic-wood", "neon-night", "minimal-light", "retro-8bit",
  "pro-league", "cosmic", "ocean", "cyber-neon", "royal-gold", "kids-pop",
  "matrix-green", "cartoon-modern", "kids-cartoon", "minecraft", "handoff",
  "russia", "labubu", "popit",
] as const;

function LaneThemeSelector({ laneId, currentTheme, onChange }: {
  laneId: number;
  currentTheme?: string;
  onChange: (t: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
        Тема
      </span>
      <select
        value={currentTheme || ""}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold outline-none focus:border-blue-500 cursor-pointer"
      >
        <option value="">Глобальная</option>
        {LANE_THEMES.map(t => (
          <option key={t} value={t}>{t.replace(/-/g, " ")}</option>
        ))}
      </select>
    </div>
  );
}

async function setLaneTheme(laneId: number, theme: string) {
  try {
    await fetch(`/api/display/lane/${laneId}/theme`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme }),
    });
  } catch (e) {
    console.error("setLaneTheme failed", e);
  }
}
'''

def patch_lane_selector(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    if not (ROOT/rel).is_file():
        return _fail("AdminPanel.tsx not found")
    text = (ROOT/rel).read_text(encoding="utf-8")
    if "function LaneThemeSelector" in text:
        return _skip("AdminPanel.tsx: LaneThemeSelector already")
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps: return _fail("no imports in AdminPanel.tsx")
    last = imps[-1]
    text = text[:last.end()] + "\n" + LANE_SELECTOR + "\n" + text[last.end():]
    if not dry: _backup(rel); (ROOT/rel).write_text(text, encoding="utf-8")
    return _ok("AdminPanel.tsx: +LaneThemeSelector +setLaneTheme", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. admin-lane-card-fix в cn() карточки + LaneThemeSelector в карточку
# ═══════════════════════════════════════════════════════════════════════════
def patch_lane_cards(dry):
    rel = "src/modules/Admin/AdminPanel.tsx"
    if not (ROOT/rel).is_file():
        return _fail("AdminPanel.tsx not found")
    text = (ROOT/rel).read_text(encoding="utf-8")
    applied = 0

    # Найти filteredLanes.map((lane) => {
    m_map = re.search(r'filteredLanes\.map\(\(lane\)\s*=>', text)
    if not m_map:
        return _fail("filteredLanes.map not found")

    # Найти `<div className={cn(` после map
    m_div = re.search(r'<div\s+className=\{cn\(', text[m_map.end():])
    if not m_div:
        return _fail("card `<div className={cn(` not found")
    div_pos = m_map.end() + m_div.start()

    # 4.1. admin-lane-card-fix — вставить в cn() первым аргументом
    if "admin-lane-card-fix" not in text[div_pos:div_pos+500]:
        cn_end = div_pos + m_div.end()
        insert_class = '"admin-lane-card-fix", '
        text = text[:cn_end] + insert_class + text[cn_end:]
        print(f"  {'~' if dry else 'v'} admin-lane-card-fix в cn()")
        applied += 1

    # 4.2. LaneThemeSelector — вставить в конец карточки
    if "<LaneThemeSelector" not in text:
        # Ищем `lane.tariff?.name}` — стабильный якорь в конце карточки
        m_tariff = re.search(r'lane\.tariff\?\.name\}', text[div_pos:])
        if m_tariff:
            anchor_pos = div_pos + m_tariff.end()
            # Ищем закрывающий тег: </p>, </span>, </div> — что встретится первым
            best = None
            for close in ["</p>", "</span>", "</div>"]:
                p = text.find(close, anchor_pos)
                if p > 0:
                    end = p + len(close)
                    if best is None or end < best:
                        best = end
            if best:
                insert_jsx = (
                    '\n<div className="mt-2">'
                    '<LaneThemeSelector '
                    'laneId={lane.id} '
                    'currentTheme={(lane as any).theme} '
                    'onChange={async (t) => { await setLaneTheme(lane.id, t); }} '
                    '/>'
                    '</div>'
                )
                text = text[:best] + insert_jsx + text[best:]
                print(f"  {'~' if dry else 'v'} <LaneThemeSelector> после тарифа")
                applied += 1
            else:
                print(f"  ~ не нашёл закрывающий тег после lane.tariff?.name")
        else:
            print(f"  ~ не нашёл lane.tariff?.name — LaneThemeSelector не вставлен")
    else:
        print(f"  = <LaneThemeSelector> уже есть")

    if applied and not dry:
        _backup(rel)
        (ROOT/rel).write_text(text, encoding="utf-8")
    return 1 if applied else 0, 0, 0


# ═══════════════════════════════════════════════════════════════════════════
def cmd_apply(dry):
    print("BoWSys - применить недостающие патчи")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("fastapi_app.py: SERVER_VERSION",    patch_server_constants),
        ("fastapi_app.py: /api/version",      patch_version_endpoint),
        ("CSS: admin-lane-card-fix",          patch_css),
        ("AdminPanel.tsx: LaneThemeSelector", patch_lane_selector),
        ("AdminPanel.tsx: в карточках",       patch_lane_cards),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")

    if not dry and ta:
        # Проверка синтаксиса
        import subprocess
        for f in ["server/api/fastapi_app.py", "src/modules/Admin/AdminPanel.tsx"]:
            if f.endswith(".py"):
                r = subprocess.run([sys.executable, "-c", f"import ast; ast.parse(open('{f}').read())"],
                                   cwd=str(ROOT), capture_output=True, text=True)
                if r.returncode == 0:
                    print(f"  v {f}: syntax OK")
                else:
                    print(f"  x {f}: syntax ERR: {r.stderr[:200]}")
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. sleep 3 && curl -s http://127.0.0.1:3000/api/version")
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
    return 0


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)

if __name__ == "__main__":
    sys.exit(main())
