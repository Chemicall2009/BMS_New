#!/usr/bin/env python3
"""BoWSys - версионирование + исправление карточек дорожек."""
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


# ═══════════════════════════════════════════════════════════════════════════
# 1. Backend: SERVER_VERSION + /api/version
# ═══════════════════════════════════════════════════════════════════════════
def patch_server_version(dry):
    rel = "server/api/fastapi_app.py"
    text = _r(rel)
    if "SERVER_VERSION = " in text and "FBOX_MIN_VERSION" in text:
        return _skip("fastapi_app.py: SERVER_VERSION already")
    # Вставим после импортов (перед logger = logging.getLogger)
    anchor = 'logger = logging.getLogger("BoWSys.FastAPI")'
    if anchor not in text:
        return _fail("logger anchor not found")
    insert = (
        '# BoWSys версии\n'
        f'SERVER_VERSION = "{SERVER_VERSION}"\n'
        f'FBOX_MIN_VERSION = "{FBOX_MIN_VERSION}"\n'
        '\n'
        + anchor
    )
    text = text.replace(anchor, insert, 1)
    if not dry: _backup(rel); _w(rel, text)
    return _ok("fastapi_app.py: SERVER_VERSION + FBOX_MIN_VERSION", dry)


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
    return _ok("fastapi_app.py: /api/version endpoint", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 2. Frontend: src/version.ts + VersionBadge
# ═══════════════════════════════════════════════════════════════════════════
def patch_version_ts(dry):
    rel = "src/version.ts"
    if (ROOT / rel).is_file():
        return _skip("src/version.ts already")
    content = (
        f'// BoWSys версии — синхронизировать с server/api/fastapi_app.py\n'
        f'export const APP_VERSION = "{SERVER_VERSION}";\n'
        f'export const FBOX_MIN_VERSION = "{FBOX_MIN_VERSION}";\n'
    )
    if not dry:
        _w(rel, content)
    return _ok(f"{rel}: APP_VERSION={SERVER_VERSION}", dry)


VERSION_BADGE = '''import React, { useState, useEffect } from "react";
import { APP_VERSION, FBOX_MIN_VERSION } from "../../version";

export function VersionBadge() {
  const [srv, setSrv] = useState<any>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetch("/api/version")
      .then(r => r.json())
      .then(d => setSrv(d))
      .catch(() => setErr(true));
  }, []);

  const serverV = srv?.server || (err ? "offline" : "…");
  const mismatched = srv?.server && srv.server !== APP_VERSION;

  return (
    <div className="fixed bottom-2 right-2 z-40 select-none">
      <div
        className={
          "px-2.5 py-1 rounded-full text-[10px] font-mono flex items-center gap-2 shadow-lg backdrop-blur-sm border " +
          (mismatched
            ? "bg-rose-900/85 border-rose-400/60 text-rose-100"
            : "bg-slate-900/85 border-white/15 text-slate-200")
        }
        title={
          mismatched
            ? `Расхождение версий: сервер v${srv.server}, админка v${APP_VERSION}. Пересоберите фронт.`
            : `Сервер: v${serverV} · Админка: v${APP_VERSION} · FBox min: v${FBOX_MIN_VERSION}`
        }
      >
        <span
          className={
            "inline-block size-1.5 rounded-full " +
            (err ? "bg-rose-500" : srv ? "bg-emerald-400" : "bg-amber-400 animate-pulse")
          }
        />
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
    p = ROOT / rel
    if p.is_file():
        return _skip(f"{rel} already")
    if not dry:
        _w(rel, VERSION_BADGE)
    return _ok(f"{rel}: VersionBadge component", dry)


def patch_badge_into_admin(dry):
    fp = _find_first("AdminPanel.tsx")
    if not fp:
        return _fail("AdminPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)

    if "VersionBadge" in text:
        return _skip(f"{rel}: VersionBadge already imported/rendered")

    # 1. Импорт — после других импортов из "../../"
    imp_anchor = re.search(r'(import\s+[^\n]*from\s+"\.\./\.\./[^"]+";\n)', text)
    if not imp_anchor:
        return _fail(f"{rel}: import anchor not found")
    text = text[:imp_anchor.end()] + \
           'import { VersionBadge } from "./VersionBadge";\n' + \
           text[imp_anchor.end():]

    # 2. Рендер — вставить в конец return основного компонента.
    #    Ищем '<div className="flex flex-col h-full' (типичная обёртка админки)
    #    или '<div className="min-h-screen' или 'return ('
    m = re.search(r'(<div\s+className="[^"]*(?:min-h-screen|h-full|flex flex-col|bg-slate-50)[^"]*"[^>]*>)', text)
    if not m:
        # Fallback — после первого return (
        m = re.search(r'(export const AdminPanel[\s\S]*?return\s*\(\s*\n\s*)(<)', text)
        if m:
            # вставляем <VersionBadge /> сразу после открывающегося элемента
            pos = m.start(2)
            text = text[:pos+1] + '\n      <VersionBadge />' + text[pos+1:]
        else:
            return _fail(f"{rel}: не удалось вставить <VersionBadge> (нет якоря)")
    else:
        # Вставляем сразу после открывающего div
        text = text[:m.end()] + '\n      <VersionBadge />' + text[m.end():]

    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: VersionBadge вставлен", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 3. CSS-фиксы для карточек дорожек
# ═══════════════════════════════════════════════════════════════════════════
CSS_FIX = '''
/* BoWSys: Admin Lane Cards — fix tiny text + truncation */
/* Увеличиваем минимальный шрифт в админке на карточках дорожек,
   убираем обрезку имени, добавляем перенос где нужно */

.admin-lane-card-fix .text-\\[8px\\]  { font-size: 9px   !important; line-height: 1.25 !important; letter-spacing: 0.02em !important; }
.admin-lane-card-fix .text-\\[9px\\]  { font-size: 10px  !important; line-height: 1.3  !important; letter-spacing: 0.01em !important; }
.admin-lane-card-fix .text-\\[10px\\] { font-size: 11.5px !important; line-height: 1.35 !important; }
.admin-lane-card-fix .text-\\[11px\\] { font-size: 12.5px !important; line-height: 1.4 !important; }

/* Имя дорожки — не обрезаем, переносим если не помещается */
.admin-lane-card-fix .truncate {
    overflow: visible !important;
    text-overflow: clip !important;
    white-space: normal !important;
    word-break: break-word !important;
}

/* Кнопки — делаем крупнее (были крошечные) */
.admin-lane-card-fix button {
    min-height: 30px !important;
    font-size: 11px !important;
    padding: 6px 10px !important;
}

/* Селект темы — на всю ширину, читаемый */
.admin-lane-card-fix select {
    font-size: 11px !important;
    padding: 6px 8px !important;
    min-height: 30px !important;
}

/* Внутренние отступы карточек — компактнее, но воздух есть */
.admin-lane-card-fix .p-6 { padding: 14px !important; }
.admin-lane-card-fix .p-5 { padding: 12px !important; }
.admin-lane-card-fix .p-4 { padding: 10px !important; }

/* Сетка карточек — 2 колонки на средних экранах, 1 на мобильных */
@media (max-width: 900px) {
    .admin-lane-card-fix {
        grid-template-columns: 1fr !important;
    }
}
'''

def patch_admin_css(dry):
    fp = _find_first("index.css") or _find_first("tv-extra.css")
    if not fp:
        return _fail("index.css / tv-extra.css not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    if ".admin-lane-card-fix" in text:
        return _skip(f"{rel}: admin-lane-card-fix already")
    if not dry:
        _backup(rel)
        fp.write_text(text.rstrip() + "\n" + CSS_FIX, encoding="utf-8")
    return _ok(f"{rel}: +CSS admin-lane-card-fix", dry)


# ═══════════════════════════════════════════════════════════════════════════
# 4. LaneThemeSelector + вставка в AdminPanel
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
    if not fp:
        return _fail("AdminPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)

    if "function LaneThemeSelector" in text:
        return _skip(f"{rel}: LaneThemeSelector already defined")

    # Вставляем компоненты в начало файла — после последнего импорта
    imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
    if not imps:
        return _fail(f"{rel}: no imports found")
    last_imp = imps[-1]
    text = text[:last_imp.end()] + "\n" + LANE_SELECTOR + "\n" + text[last_imp.end():]

    if not dry: _backup(rel); _w(rel, text)
    return _ok(f"{rel}: LaneThemeSelector + setLaneTheme", dry)


def patch_lane_card_scope_and_selector(dry):
    """Добавляет класс admin-lane-card-fix и встраивает LaneThemeSelector в карточки."""
    fp = _find_first("AdminPanel.tsx")
    if not fp:
        return _fail("AdminPanel.tsx not found")
    rel = str(fp.relative_to(ROOT))
    text = _r(rel)
    applied = 0

    # 1. Ищем карточки дорожек: `<div ... className="...">` перед `{lanes.map` или `{sortedLanes.map`
    #    Найдём фрагмент где .map((lane) с lane.id и lane.status
    m_card = re.search(r'(\{[^}]*\.map\(\(?\s*(?:lane|sortedLane|displayLane)[^)]*\)\s*=>\s*\()', text)
    if not m_card:
        print(f"  ~ {rel}: lane.map не найден — класс admin-lane-card-fix не добавлен")
    else:
        # Ищем ближайший <div className=" перед этим map — добавляем класс
        # Возьмём 500 символов назад
        start = max(0, m_card.start() - 800)
        prefix = text[start:m_card.start()]
        # Ищем последний `<div className="..."`
        m_div = list(re.finditer(r'<div\s+className="([^"]*)"', prefix))
        if m_div:
            last_div = m_div[-1]
            abs_pos = start + last_div.start()
            old_cls = last_div.group(1)
            if "admin-lane-card-fix" not in old_cls:
                new_div = f'<div className="{old_cls} admin-lane-card-fix"'
                text = text[:abs_pos] + new_div + text[abs_pos + len(last_div.group(0)):]
                print(f"  {'~' if dry else 'v'} admin-lane-card-fix добавлен на grid")
                applied += 1
        else:
            print(f"  ~ {rel}: контейнер grid не найден")

    # 2. Вставляем LaneThemeSelector в карточку — ищем `{lane.name}` или `Дорожка {lane.id}` внутри карточки
    if "<LaneThemeSelector" not in text:
        # Ищем `{lane.name}` (часто в заголовке карточки)
        m_name = re.search(r'(\{lane\.name\})', text)
        if not m_name:
            # Попробуем `Дорожка {lane.id}` или `Дорожка ${lane.id}` в JSX
            m_name = re.search(r'(\{[^}]*Дорожка[^}]*lane\.id[^}]*\})', text)
        if m_name:
            insert = (
                '\n<div className="mt-2">'
                '<LaneThemeSelector '
                'laneId={lane.id} '
                'currentTheme={(lane as any).theme} '
                'onChange={async (t) => { await setLaneTheme(lane.id, t); }} '
                '/>'
                '</div>'
            )
            text = text[:m_name.end()] + insert + text[m_name.end():]
            print(f"  {'~' if dry else 'v'} <LaneThemeSelector> вставлен после имени дорожки")
            applied += 1
        else:
            print(f"  ~ {rel}: не нашёл {lane.name} / Дорожка lane.id — тема не вставлена")

    if applied and not dry:
        _backup(rel); _w(rel, text)
    return 1 if applied else 0, 0, 0


# ═══════════════════════════════════════════════════════════════════════════
PATCHES = [
    ("fastapi_app.py: SERVER_VERSION",            patch_server_version),
    ("fastapi_app.py: /api/version",              patch_version_endpoint),
    ("src/version.ts",                            patch_version_ts),
    ("src/modules/Admin/VersionBadge.tsx",        patch_version_badge),
    ("AdminPanel.tsx: <VersionBadge />",          patch_badge_into_admin),
    ("CSS: admin-lane-card-fix",                  patch_admin_css),
    ("AdminPanel.tsx: LaneThemeSelector",         patch_lane_selector),
    ("AdminPanel.tsx: класс + selector в картах", patch_lane_card_scope_and_selector),
]

def cmd_apply(dry):
    print("BoWSys - версионирование + fix карточек дорожек")
    print(f"Root: {ROOT}")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}")
    print(f"Backup: {BACKUP_DIR}")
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
        print("  3. /admin  →  Проверь:")
        print("     · правый нижний угол — плашка 'server v5.2.0 · admin v5.2.0'")
        print("     · карточки дорожек — текст крупнее, ничего не обрезано")
        print("     · селектор 'Тема' на каждой карточке дорожки")
        print("\nДиагностика если чего-то не хватает:")
        print("  grep -n 'VersionBadge\\|LaneThemeSelector\\|admin-lane-card-fix' src/modules/Admin/AdminPanel.tsx")
    return 1 if te else 0

def cmd_revert():
    if not BACKUP_DIR.parent.is_dir():
        print("x Net bekapov"); return 1
    cands = sorted(BACKUP_DIR.parent.iterdir())
    if not cands:
        print("x Net bekapov"); return 1
    latest = cands[-1]
    print(f"Otkat iz: {latest}")
    for fp in latest.rglob("*"):
        if not fp.is_file(): continue
        rel = fp.relative_to(latest)
        dst = ROOT / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fp, dst)
        print(f"  <- {rel}")
    print("\nВнимание: новые файлы (version.ts, VersionBadge.tsx) не удалены.")
    print("Если хочешь — удали:")
    print("  rm src/version.ts src/modules/Admin/VersionBadge.tsx")
    return 0

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dry-run", action="store_true")
    p.add_argument("--revert", action="store_true")
    a = p.parse_args()
    return cmd_revert() if a.revert else cmd_apply(a.dry_run)

if __name__ == "__main__":
    sys.exit(main())
