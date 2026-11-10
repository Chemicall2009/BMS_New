#!/usr/bin/env python3
"""BoWSys v3 - версионирование + правильная вставка LaneThemeSelector в карточки."""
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
    src, dst = ROOT / rel, BACKUP_DIR / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)

def _r(rel): return (ROOT / rel).read_text(encoding="utf-8")
def _w(rel, t):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(t, encoding="utf-8")

def _fail(m): print(f"  x {m}"); return 0, 0, 1
def _ok(m, dry): print(f"  {'~' if dry else 'v'} {m}"); return 1, 0, 0
def _skip(m): print(f"  = {m}"); return 0, 1, 0

def _find_first(*names):
    for name in names:
        for base in (ROOT / "src", ROOT / "public", ROOT):
            if not base.exists(): continue
            for p in base.rglob(name):
                s = str(p)
                if "node_modules" in s or "_patch_backups" in s or "/dist/" in s:
                    continue
                return p
    return None


# ── Утилита: найти '>' закрывающий открывающий тег ─────────────────────
def _find_tag_end(text, start):
    depth = 0
    i = start
    in_string = None
    while i < len(text):
        c = text[i]
        if in_string:
            if c == in_string:
                in_string = None
        elif c in '"\'':
            in_string = c
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
        elif c == '>' and depth == 0:
            return i
        i += 1
    return -1


# ═══════════════════════════════════════════════════════════════════════════
# 1. SERVER_VERSION (как в v2, работает)
# ═══════════════════════════════════════════════════════════════════════════
def patch_server_version(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "SERVER_VERSION = " in text:
        return _skip("fastapi_app.py: SERVER_VERSION already")
    anchor = 'logger = logging.getLogger("BoWSys.FastAPI")'
    if anchor not in text:
        return _fail("logger anchor not found")
    text = text.replace(anchor, f'# BoWSys версии\nSERVER_VERSION = "{SERVER_VERSION}"\nFBOX_MIN_VERSION = "{FBOX_MIN_VERSION}"\n\n{anchor}', 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi_app.py: SERVER_VERSION", dry)


def patch_version_endpoint(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if '"/api/version"' in text:
        return _skip("fastapi_app.py: /api/version already")
    anchor = '    @app.get("/api/health")'
    if anchor not in text:
        return _fail("health anchor not found")
    ep = '''    @app.get("/api/version")
    async def get_version():
        import sys, platform
        return {
            "server": SERVER_VERSION,
            "fbox_min": FBOX_MIN_VERSION,
            "admin": SERVER_VERSION,
            "python": sys.version.split()[0],
            "platform": platform.platform(),
        }

'''
    text = text.replace(anchor, ep + anchor, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi_app.py: /api/version", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. version.ts + VersionBadge (как в v2)
# ═══════════════════════════════════════════════════════════════════════════
def patch_version_ts(dry):
    rel = "src/version.ts"
    if (ROOT / rel).is_file():
        return _skip("src/version.ts already")
    content = f'export const APP_VERSION = "{SERVER_VERSION}";\nexport const FBOX_MIN_VERSION = "{FBOX_MIN_VERSION}";\n'
    if not dry: _w(rel, content)
    return _ok(f"{rel}: APP_VERSION={SERVER_VERSION}", dry)


VERSION_BADGE = '''import React, { useState, useEffect } from "react";
import { APP_VERSION, FBOX_MIN_VERSION } from "../../version";

export function VersionBadge() {
  const [srv, setSrv] = useState<any>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    fetch("/api/version").then(r => r.json()).then(d => setSrv(d)).catch(() => setErr(true));
  }, []);
  const serverV = srv?.server || (err ? "offline" : "…");
  const mismatched = srv?.server && srv.server !== APP_VERSION;
  return (
    <div className="fixed bottom-2 right-2 z-40 select-none">
      <div className={
        "px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-2 shadow-lg backdrop-blur-sm border " +
        (mismatched ? "bg-rose-900/85 border-rose-400/60 text-rose-100" : "bg-slate-900/85 border-white/15 text-slate-200")
      } title={mismatched ? `Расхождение: server v${srv.server}, admin v${APP_VERSION}` : `server v${serverV} · admin v${APP_VERSION} · fbox min v${FBOX_MIN_VERSION}`}>
        <span className={"inline-block size-1.5 rounded-full " + (err ? "bg-rose-500" : srv ? "bg-emerald-400" : "bg-amber-400 animate-pulse")} />
        <span>server <b className="text-emerald-300">v{serverV}</b></span>
        <span className="opacity-40">·</span>
        <span>admin <b className="text-sky-300">v{APP_VERSION}</b></span>
        {mismatched && <span className="text-rose-300 font-black">MISMATCH</span>}
      </div>
    </div>
  );
}
'''

def patch_version_badge(dry):
    rel = "src/modules/Admin/VersionBadge.tsx"
    if (ROOT / rel).is_file():
        return _skip(f"{rel} already")
    if not dry: _w(rel, VERSION_BADGE)
    return _ok(f"{rel}: VersionBadge", dry)


def patch_badge_into_admin(dry):
    fp = _find_first("AdminPanel.tsx")
    if not fp: return _fail("AdminPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    if "VersionBadge" in text:
        return _skip(f"{rel}: VersionBadge already")
    m = re.search(r'(import\s+[^\n]*from\s+"\.\./\.\./[^"]+";\n)', text)
    if not m:
        return _fail(f"{rel}: import anchor not found")
    text = text[:m.end()] + 'import { VersionBadge } from "./VersionBadge";\n' + text[m.end():]
    # Вставить <VersionBadge /> после первого return основного компонента
    m2 = re.search(r'(export const AdminPanel\b[\s\S]{0,400}?return\s*\(\s*\n\s*)(<)', text)
    if m2:
        pos = m2.start(2)
        text = text[:pos+1] + '\n      <VersionBadge />' + text[pos+1:]
    else:
        # Fallback: после первого '<div' в основном компоненте
        m3 = re.search(r'(export const AdminPanel\b[\s\S]{0,200}?return\s*\(\s*\n\s*<div[^>]*>)', text)
        if m3:
            text = text[:m3.end()] + '\n      <VersionBadge />' + text[m3.end():]
        else:
            return _fail(f"{rel}: couldn't insert <VersionBadge>")
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: VersionBadge вставлен", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. CSS-фиксы (усиленные)
# ═══════════════════════════════════════════════════════════════════════════
CSS_FIX = '''
/* BoWSys: Admin Lane Cards — fix tiny text + truncation v2 */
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

/* Горизонтальные ряды кнопок в карточке — не зажимать */
.admin-lane-card-fix .flex-wrap {
    flex-wrap: wrap !important;
    gap: 6px !important;
}

/* Если контейнер использует grid — на узких экранах 1 колонка */
@media (max-width: 1100px) {
    .admin-lane-card-fix {
        grid-template-columns: 1fr !important;
    }
}
'''

def patch_admin_css(dry):
    fp = _find_first("index.css")
    if not fp:
        fp = _find_first("tv-extra.css")
    if not fp:
        return _fail("index.css / tv-extra.css not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    if ".admin-lane-card-fix" in text:
        return _skip(f"{rel}: CSS already")
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + CSS_FIX, encoding="utf-8")
    return _ok(f"{rel}: +CSS admin-lane-card-fix", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. LaneThemeSelector + setLaneTheme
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
    fp = _find_first("AdminPanel.tsx")
    if not fp: return _fail("AdminPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    if "function LaneThemeSelector" in text:
        return _skip(f"{rel}: LaneThemeSelector already")
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps: return _fail(f"{rel}: no imports found")
    last = imps[-1]
    text = text[:last.end()] + "\n" + LANE_SELECTOR + "\n" + text[last.end():]
    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: LaneThemeSelector + setLaneTheme", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 5. ИСПРАВЛЕННЫЙ patch в карточки
# ═══════════════════════════════════════════════════════════════════════════
def patch_lane_card_scope_and_selector(dry):
    fp = _find_first("AdminPanel.tsx")
    if not fp: return _fail("AdminPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    applied = 0

    # 1. Найти filteredLanes.map((lane) => {
    m_map = re.search(r'\{filteredLanes\.map\(\(lane\)\s*=>\s*\{', text)
    if not m_map:
        # Fallback на любой .map((lane) => {
        m_map = re.search(r'\{[a-zA-Z_][a-zA-Z0-9_]*\.map\(\(lane\)\s*=>\s*\{', text)
    if not m_map:
        print(f"  ~ {rel}: .map((lane) => {{) не найден")
        return 0, 0, 0

    # 2. Найти первый <div после map
    rest_start = m_map.end()
    m_div = re.search(r'<div\s+', text[rest_start:])
    if not m_div:
        print(f"  ~ {rel}: <div после map не найден")
        return 0, 0, 0
    div_start = rest_start + m_div.start()

    tag_end = _find_tag_end(text, div_start)
    if tag_end == -1:
        print(f"  ~ {rel}: не нашёл конец открывающего <div")
        return 0, 0, 0

    # 3. Добавить admin-lane-card-fix в cn(...)
    tag_content = text[div_start:tag_end + 1]
    if "admin-lane-card-fix" not in tag_content:
        # Найти "cn(" в теге
        m_cn = re.search(r'\bcn\(\s*', tag_content)
        if m_cn:
            abs_insert = div_start + m_cn.end()
            insert = '"admin-lane-card-fix", '
            text = text[:abs_insert] + insert + text[abs_insert:]
            tag_end += len(insert)
            print(f"  {'~' if dry else 'v'} admin-lane-card-fix в cn()")
            applied += 1
        else:
            # Fallback: у карточки может быть className={cn(...)} без ведущего cn — попробуем className="..."
            m_cn2 = re.search(r'className="', tag_content)
            if m_cn2:
                abs_insert = div_start + m_cn2.end()
                text = text[:abs_insert] + 'admin-lane-card-fix ' + text[abs_insert:]
                tag_end += len('admin-lane-card-fix ')
                print(f"  {'~' if dry else 'v'} admin-lane-card-fix в className=\"...\"")
                applied += 1
            else:
                print(f"  ~ {rel}: cn( или className=\" не найдены в карточке")

    # 4. Вставить <LaneThemeSelector /> после открывающего тега
    # Проверить что это не self-closing
    sel_insert = (
        '\n<LaneThemeSelector '
        'laneId={lane.id} '
        'currentTheme={(lane as any).theme} '
        'onChange={async (t) => { await setLaneTheme(lane.id, t); }} />\n'
    )
    if text[tag_end - 1] == '/':
        print(f"  ~ {rel}: карточка self-closing, LaneThemeSelector не вставлен")
    elif "<LaneThemeSelector" in text[tag_end:tag_end + 300]:
        print(f"  = LaneThemeSelector уже рядом с открывающим тегом")
    else:
        text = text[:tag_end + 1] + sel_insert + text[tag_end + 1:]
        print(f"  {'~' if dry else 'v'} <LaneThemeSelector> вставлен в начало карточки")
        applied += 1

    if applied and not dry:
        _backup(rel); _w(rel, text)
    return 1 if applied else 0, 0, 0


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("fastapi_app.py: SERVER_VERSION",    patch_server_version),
    ("fastapi_app.py: /api/version",      patch_version_endpoint),
    ("src/version.ts",                    patch_version_ts),
    ("VersionBadge.tsx",                  patch_version_badge),
    ("AdminPanel.tsx: <VersionBadge />",  patch_badge_into_admin),
    ("CSS: admin-lane-card-fix",          patch_admin_css),
    ("AdminPanel.tsx: LaneThemeSelector", patch_lane_selector),
    ("AdminPanel.tsx: карточки",          patch_lane_card_scope_and_selector),
]

def cmd_apply(dry):
    print("BoWSys v3 - версионирование + карточки дорожек")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in PATCHES:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print(f"\nBackup: {BACKUP_DIR}")
        print(f"Otkat:  python3 {Path(__file__).name} --revert")
        print("\nDal'she:")
        print("  1. npx vite build")
        print("  2. systemctl restart bowsys")
        print("  3. /admin — версия в углу, тема в карточках дорожек")
        print("\nДля ОПТИМИЗАЦИИ КОМПОНОВКИ карточки:")
        print("  пришли sed -n '1320,1500p' src/modules/Admin/AdminPanel.tsx")
        print("  и я перепишу блок целиком с логичной структурой")
    return 1 if te else 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands: print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    print("\nНовые файлы НЕ удалены автоматически:")
    print("  rm -f src/version.ts src/modules/Admin/VersionBadge.tsx")
    return 0

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)

if __name__ == "__main__":
    sys.exit(main())
