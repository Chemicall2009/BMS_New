#!/usr/bin/env python3
"""v5.11.2: Rake indicator test mode — для проверки всех 19 тем."""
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

# ─────────────────────────────────────────────────────────────
# 1. TvPanel — поддержка ?force-rake=1 и state._force_rake_indicator
# ─────────────────────────────────────────────────────────────
def patch_tvpanel(dry):
    rel = "src/modules/TvPanel/TvPanel.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    # 1.1 Найти использование <RakeIndicator
    m_rake = re.search(r'\{lane\?\.rake_busy \|\| lane\?\.rakeBusy \? <RakeIndicator[^}]*\}', text)
    if not m_rake:
        m_rake = re.search(r'<RakeIndicator active=\{true\} />', text)

    if not m_rake:
        print("  ! RakeIndicator не найден в TvPanel")
        return 0, 0, 1

    # 1.2 Заменить на поддержку force-rake
    old_expr = m_rake.group(0)

    # Найдём блок с "active" — либо условный, либо компонент
    if "active={true}" in old_expr:
        # `<RakeIndicator active={true} />` без условия
        new_expr = (
            '<RakeIndicator active={'
            'lane?.rake_busy || lane?.rakeBusy'
            ' || Boolean(forceRakeFromUrl)'
            ' || Boolean(lane?._force_rake_indicator)'
            '} />'
        )
    else:
        # Условное выражение
        new_expr = (
            '{(lane?.rake_busy || lane?.rakeBusy'
            ' || forceRakeFromUrl'
            ' || lane?._force_rake_indicator) ? <RakeIndicator active={true} /> : null}'
        )

    text = text.replace(old_expr, new_expr, 1)
    print("  v RakeIndicator: +force-rake +_force_rake_indicator")
    applied += 1

    # 1.3 Добавить чтение force-rake из URL — в начало TvPanel
    m_fn = re.search(r'(function\s+TvPanel[^{]*\{\n)', text)
    if not m_fn:
        m_fn = re.search(r'(export\s+function\s+TvPanel[^{]*\{\n)', text)
    if not m_fn:
        m_fn = re.search(r'(export\s+const\s+TvPanel[^=]*=\s*\([^)]*\)\s*=>\s*\{\n)', text)

    if m_fn:
        url_inject = (
            "  // v5.11.2: тестовый режим индикатора грабель (для проверки тем)\n"
            "  const forceRakeFromUrl = (() => {\n"
            "    try {\n"
            "      const params = new URLSearchParams(window.location.search);\n"
            "      return params.get('force-rake') === '1' || params.get('force_rake') === '1';\n"
            "    } catch { return false; }\n"
            "  })();\n"
        )
        # Не дублировать
        if "forceRakeFromUrl" not in text:
            text = text[:m_fn.end()] + url_inject + text[m_fn.end():]
            print("  v +forceRakeFromUrl (URL param)")
            applied += 1
    else:
        print("  ! не нашли начало TvPanel — force-rake URL не добавлен")

    if applied > 0 and not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0


# ─────────────────────────────────────────────────────────────
# 2. Backend: /api/debug/lanes/{id}/rake-indicator-toggle
#    Устанавливает _force_rake_indicator на N секунд
# ─────────────────────────────────────────────────────────────
BACKEND_EP = '''
    # ═══════ v5.11.2: Rake indicator test mode ═══════
    @app.post("/api/debug/lanes/{lane_id}/rake-indicator-toggle")
    async def rake_indicator_toggle(lane_id: int, payload: Dict[str, Any] = Body(default={})):
        """Включает _force_rake_indicator на N секунд для теста TV."""
        import asyncio as _asyncio
        lane = state_mgr.lanes.get(lane_id)
        if not lane:
            raise HTTPException(404, "Lane not found")
        duration_sec = int(payload.get("duration_sec", 30) or 30)
        duration_sec = max(5, min(300, duration_sec))
        enable = bool(payload.get("enable", True))

        if not enable:
            lane.pop("_force_rake_indicator", None)
            lane.pop("_force_rake_until", None)
            await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
            return {"ok": True, "lane_id": lane_id, "forced": False}

        lane["_force_rake_indicator"] = True
        lane["_force_rake_until"] = time.time() + duration_sec
        await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lane_id, "lane": _lane_camel({**lane, "id": lane_id})})
        logger.info("[RAKE-TEST] lane %d: forced for %ds", lane_id, duration_sec)

        # Автосброс
        async def _auto_off(lid: int, until: float):
            await _asyncio.sleep(duration_sec + 0.5)
            _l = state_mgr.lanes.get(lid)
            if _l and _l.get("_force_rake_until") == until:
                _l.pop("_force_rake_indicator", None)
                _l.pop("_force_rake_until", None)
                try:
                    await ws_hub.broadcast("GAME_UPDATE", {"lane_id": lid, "lane": _lane_camel({**_l, "id": lid})})
                except Exception:
                    pass

        _asyncio.create_task(_auto_off(lane_id, lane["_force_rake_until"]))
        return {"ok": True, "lane_id": lane_id, "forced": True,
                "duration_sec": duration_sec, "until": lane["_force_rake_until"]}
'''

def patch_backend(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/rake-indicator-toggle" in text:
        print("  = endpoint уже есть")
        return 0, 1, 0

    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! anchor не найден")
        return 0, 0, 1

    text = text.replace(anchor, BACKEND_EP + anchor, 1)

    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1

    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +/api/debug/lanes/{id}/rake-indicator-toggle")
    return 1, 0, 0


# ─────────────────────────────────────────────────────────────
# 3. FBoxMonitor — кнопка теста индикатора
# ═════════════════════════════════════════════════════════════════
def patch_fbox_monitor(dry):
    rel = "src/modules/Debug/FBoxMonitor.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  = {rel} нет — пропуск")
        return 0, 1, 0
    text = p.read_text(encoding="utf-8")
    if "rake-indicator-toggle" in text:
        print("  = кнопка уже есть")
        return 0, 1, 0

    # Найти "Сервис" секцию (после кнопок GET_PINS/Dump)
    anchor = re.search(r'(<h3[^>]*>Сервис</h3>)', text)
    if not anchor:
        # Или "<h3 ...>Сервис</h3>"
        anchor = re.search(r'(>[^<]*Сервис\s*<)', text)
    if not anchor:
        print("  ! секция Сервис не найдена")
        return 0, 0, 1

    # Вставить блок перед "Сервис"
    block = '''
          <h3 className="text-[10px] font-bold uppercase text-slate-400 mb-1">Тест TV</h3>
          <div className="flex gap-1.5 mb-3">
            <button onClick={async () => {
              await fetch(`/api/debug/lanes/${laneId}/rake-indicator-toggle`,
                { method: 'POST', headers: {'Content-Type':'application/json'},
                  body: JSON.stringify({ enable: true, duration_sec: 30 }) });
              push('TEST', 'Rake indicator forced ON for 30s');
            }}
              className="flex-1 py-1.5 rounded bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase">
              🧹 Rake ON (30s)
            </button>
            <button onClick={async () => {
              await fetch(`/api/debug/lanes/${laneId}/rake-indicator-toggle`,
                { method: 'POST', headers: {'Content-Type':'application/json'},
                  body: JSON.stringify({ enable: false }) });
              push('TEST', 'Rake indicator OFF');
            }}
              className="flex-1 py-1.5 rounded bg-slate-500 hover:bg-slate-600 text-white text-[10px] font-black uppercase">
              OFF
            </button>
          </div>

'''
    text = text[:anchor.start()] + block + text[anchor.start():]
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v FBoxMonitor: +кнопка 'Rake ON (30s)'")
    return 1, 0, 0


def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\s*=\s*"[^"]+"', 'APP_VERSION = "5.11.2"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\s*=\s*"[^"]+"', 'SERVER_VERSION = "5.11.2"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.11.2'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.11.2")
            applied += 1
    return (1 if applied else 0), 0, 0


def main(dry):
    print("v5.11.2: Rake indicator test mode")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("TvPanel: ?force-rake=1 URL param",       patch_tvpanel),
        ("Backend: /rake-indicator-toggle",         patch_backend),
        ("FBoxMonitor: кнопка Rake ON (30s)",       patch_fbox_monitor),
        ("versions → 5.11.2",                        bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\n" + "=" * 60)
        print("  КАК ТЕСТИРОВАТЬ ВСЕ 19 ТЕМ:")
        print("=" * 60)
        print()
        print("Способ 1 — URL (самое простое, для проверки тем):")
        print("  http://127.0.0.1:3000/tv/1?force-rake=1")
        print("  → индикатор 🧹 ГРАБЛИ РАБОТАЮТ виден постоянно")
        print("  → в админке переключай тему: /admin → Equipment → Lane Theme")
        print("  → каждая тема покажет свой стиль индикатора")
        print()
        print("Способ 2 — Кнопка в FBox Debug:")
        print("  http://127.0.0.1:3000/admin/fbox-debug?lane=1")
        print("  → секция ТЕСТ TV → кнопка '🧹 Rake ON (30s)'")
        print("  → на TV увидишь индикатор 30 секунд")
        print()
        print("Способ 3 — curl:")
        print("  curl -X POST http://127.0.0.1:3000/api/debug/lanes/1/rake-indicator-toggle \\\\")
        print("    -H 'Content-Type: application/json' \\\\")
        print("    -d '{\"enable\":true,\"duration_sec\":60}'")
        print()
        print("=" * 60)

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
