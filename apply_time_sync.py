#!/usr/bin/env python3
"""v5.9.1: Auto time sync from client (browser) to server."""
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

# ═══════════════════════════════════════════════════════════════════
# 1. Backend — /api/system/clock endpoints
# ═══════════════════════════════════════════════════════════════════
CLOCK_ENDPOINTS = '''
    # ═══════ v5.9.1: System clock sync (from browser) ═══════
    import subprocess as _subprocess

    def _run_clock_cmd(cmd: list, use_sudo: bool = False, timeout: int = 5):
        full = (["sudo", "-n"] + cmd) if use_sudo else cmd
        try:
            r = _subprocess.run(full, capture_output=True, text=True, timeout=timeout)
            return r.returncode, r.stdout.strip(), r.stderr.strip()
        except _subprocess.TimeoutExpired:
            return -1, "", "timeout"
        except FileNotFoundError:
            return -2, "", "not found"
        except Exception as _e:
            return -3, "", str(_e)

    def _clock_read_tz() -> str:
        rc, out, _ = _run_clock_cmd(["timedatectl", "show", "--property=Timezone", "--value"])
        if rc == 0:
            return out or "?"
        try:
            return open("/etc/timezone").read().strip()
        except Exception:
            return "?"

    def _clock_read_ntp() -> bool:
        rc, out, _ = _run_clock_cmd(["timedatectl", "show", "--property=NTPSynchronized", "--value"])
        return rc == 0 and out.lower() == "yes"

    def _clock_can_sudo() -> bool:
        rc, _, _ = _run_clock_cmd(
            ["timedatectl", "show", "--property=Timezone", "--value"], use_sudo=True)
        return rc == 0

    def _clock_snapshot() -> dict:
        import datetime as _dt
        now = _dt.datetime.now()
        utc = _dt.datetime.now(_dt.timezone.utc)
        return {
            "epoch": now.timestamp(),
            "iso": now.isoformat(timespec="seconds"),
            "utc_iso": utc.isoformat(timespec="seconds").replace("+00:00", "Z"),
            "tz": _clock_read_tz(),
            "ntp_synced": _clock_read_ntp(),
            "can_set_time": _clock_can_sudo(),
        }

    @app.get("/api/system/clock")
    async def system_clock_get():
        return _clock_snapshot()

    @app.post("/api/system/clock")
    async def system_clock_set(payload: Dict[str, Any] = Body(default={})):
        epoch = payload.get("epoch")
        tz = payload.get("tz")
        do_time = bool(payload.get("set_time", True))
        do_tz = bool(payload.get("set_tz", False))
        disable_ntp = bool(payload.get("disable_ntp", True))
        results = []

        if do_tz and tz:
            if not isinstance(tz, str) or not re.match(r'^[A-Za-z0-9_+\\-/]+$', tz):
                return {"ok": False, "error": "invalid tz"}
            try:
                import zoneinfo as _zi
                if tz not in _zi.available_timezones():
                    return {"ok": False, "error": f"unknown tz: {tz}"}
            except Exception:
                pass
            rc, out, err = _run_clock_cmd(["timedatectl", "set-timezone", tz], use_sudo=True)
            results.append({"op": "set_tz", "ok": rc == 0, "detail": out or err or tz})

        if do_time and epoch is not None:
            try:
                ts = float(epoch)
            except (TypeError, ValueError):
                return {"ok": False, "error": "invalid epoch"}
            if ts < 1_500_000_000 or ts > 4_000_000_000:
                return {"ok": False, "error": "epoch out of range"}
            if disable_ntp:
                _run_clock_cmd(["timedatectl", "set-ntp", "false"], use_sudo=True)
            import datetime as _dt
            target = _dt.datetime.fromtimestamp(ts).strftime("%Y-%m-%d %H:%M:%S")
            rc, out, err = _run_clock_cmd(["timedatectl", "set-time", target], use_sudo=True)
            results.append({"op": "set_time", "ok": rc == 0, "detail": out or err or target})
            try:
                logger.info("[CLOCK] set_time target=%s rc=%d", target, rc)
            except Exception:
                pass

        resp = _clock_snapshot()
        resp["ok"] = all(r["ok"] for r in results) if results else False
        resp["results"] = results
        return resp

'''

def patch_backend(dry):
    rel = "server/api/fastapi_app.py"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    if "/api/system/clock" in text:
        print("  = clock endpoints уже есть")
        return 0, 1, 0
    anchor = '    @app.get("/api/version")\n'
    if anchor not in text:
        anchor = '    @app.get("/api/health")\n'
    if anchor not in text:
        print("  ! anchor /api/version|/api/health не найден")
        return 0, 0, 1
    text = text.replace(anchor, CLOCK_ENDPOINTS + anchor, 1)
    try:
        import ast; ast.parse(text)
    except SyntaxError as e:
        print(f"  x syntax: {e}"); return 0, 0, 1
    if not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    print("  v +GET/POST /api/system/clock")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 2. TimeSyncBadge.tsx
# ═══════════════════════════════════════════════════════════════════
BADGE_TSX = r'''import { useEffect, useRef, useState } from "react";

const SYNC_TTL_MS = 60 * 60 * 1000;          // повтор авто-синка не чаще раза в час
const AUTO_SYNC_THRESHOLD_S = 3;             // порог: >3 сек — синкаем
const MAX_SANE_DIFF_S = 24 * 60 * 60;        // >24ч — подозрительно, НЕ синкаем
const STORAGE_KEY = "bowsys.clock.lastSync";

type ClockInfo = {
  epoch: number;
  iso: string;
  utc_iso: string;
  tz: string;
  ntp_synced: boolean;
  can_set_time: boolean;
  ok?: boolean;
  error?: string;
  results?: Array<{ op: string; ok: boolean; detail: string }>;
};

function getClientTz(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

async function fetchClock(): Promise<ClockInfo | null> {
  try {
    const r = await fetch("/api/system/clock", { cache: "no-store" });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

async function pushClock(setTz = false) {
  try {
    const r = await fetch("/api/system/clock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        epoch: Date.now() / 1000,
        tz: getClientTz(),
        set_time: true,
        set_tz: setTz,
        disable_ntp: true,
      }),
    });
    return await r.json();
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

export function TimeSyncBadge() {
  const [clock, setClock] = useState<ClockInfo | null>(null);
  const [localEpoch, setLocalEpoch] = useState<number>(Date.now() / 1000);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [syncTz, setSyncTz] = useState<boolean>(false);
  const autoRan = useRef(false);

  // Периодический опрос
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const c = await fetchClock();
      if (!alive) return;
      if (c) setClock(c);
      setLocalEpoch(Date.now() / 1000);
    };
    tick();
    const t = setInterval(tick, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  // Авто-синк — один раз за сессию, не чаще раза в час, не при огромной разнице
  useEffect(() => {
    if (autoRan.current || !clock) return;
    autoRan.current = true;

    const last = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (Date.now() - last < SYNC_TTL_MS) return;

    const diff = Math.abs(localEpoch - clock.epoch);
    if (diff < AUTO_SYNC_THRESHOLD_S) {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      return;
    }
    if (diff > MAX_SANE_DIFF_S) {
      setMsg(`Δ${Math.round(diff / 3600)}ч — не синкаю, проверь вручную`);
      setTimeout(() => setMsg(""), 8000);
      return;
    }
    if (!clock.can_set_time) {
      setMsg("нет прав (см. setup-time-sudoers.sh)");
      setTimeout(() => setMsg(""), 8000);
      return;
    }

    (async () => {
      setBusy(true);
      const r = await pushClock(syncTz);
      if (r?.ok) {
        localStorage.setItem(STORAGE_KEY, String(Date.now()));
        setMsg(`✓ Синхр. Δ${diff.toFixed(1)}с`);
        setTimeout(() => setMsg(""), 4000);
      } else {
        setMsg(`✗ ${r?.error || r?.results?.[0]?.detail || "ошибка"}`);
        setTimeout(() => setMsg(""), 8000);
      }
      setBusy(false);
      const c = await fetchClock();
      if (c) setClock(c);
    })();
  }, [clock, localEpoch, syncTz]);

  const syncNow = async () => {
    setBusy(true);
    setMsg("");
    const r = await pushClock(syncTz);
    const c = await fetchClock();
    if (c) setClock(c);
    if (r?.ok) {
      localStorage.setItem(STORAGE_KEY, String(Date.now()));
      setMsg("✓ Синхронизировано");
    } else {
      setMsg("✗ " + (r?.error || r?.results?.[0]?.detail || "ошибка"));
    }
    setBusy(false);
    setTimeout(() => setMsg(""), 5000);
  };

  if (!clock) return null;

  const diff = localEpoch - clock.epoch;
  const absDiff = Math.abs(diff);
  const tone =
    absDiff < 3 ? { border: "border-emerald-300", text: "text-emerald-700", bg: "bg-emerald-50" }
    : absDiff < 60 ? { border: "border-amber-300", text: "text-amber-700", bg: "bg-amber-50" }
    : { border: "border-rose-300", text: "text-rose-700", bg: "bg-rose-50" };

  const timeStr = clock.iso.replace("T", " ");

  return (
    <div className={`fixed bottom-4 left-4 z-[300] rounded-xl shadow-lg bg-white border px-3 py-2 text-xs font-bold flex items-center gap-2 ${tone.border} ${tone.bg}`}>
      <span className="text-base">🕐</span>
      <span className="font-mono text-slate-700">{timeStr}</span>
      <span className={`${tone.text} text-[10px] uppercase`}>{clock.tz}</span>
      <span className={`${tone.text}`}>
        {absDiff < 1 ? "✓" : `Δ${diff > 0 ? "+" : ""}${absDiff.toFixed(1)}с`}
      </span>
      {clock.ntp_synced && (
        <span className="text-emerald-600 text-[9px] px-1 rounded bg-emerald-100">NTP</span>
      )}
      <label className="flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer">
        <input
          type="checkbox"
          checked={syncTz}
          onChange={(e) => setSyncTz(e.target.checked)}
          className="size-3"
        />
        TZ
      </label>
      <button
        onClick={syncNow}
        disabled={busy || !clock.can_set_time}
        title={clock.can_set_time ? "Синхронизировать с клиентом" : "Нет прав (sudoers не настроен)"}
        className="px-2 py-1 rounded bg-blue-600 text-white text-[10px] font-black uppercase disabled:opacity-40"
      >
        {busy ? "..." : "Синхр."}
      </button>
      {msg && <span className="text-slate-500 text-[10px] max-w-[180px] truncate">{msg}</span>}
    </div>
  );
}
'''

def create_badge(dry):
    rel = "src/components/TimeSyncBadge.tsx"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(BADGE_TSX, encoding="utf-8")
    print(f"  v +{rel}")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 3. App.tsx — импорт + рендер
# ═══════════════════════════════════════════════════════════════════
def patch_app(dry):
    rel = "src/App.tsx"
    p = ROOT / rel
    if not p.is_file():
        print(f"  x {rel}"); return 0, 0, 1
    text = p.read_text(encoding="utf-8")
    applied = 0

    if "TimeSyncBadge" not in text.split("export")[0]:
        imps = list(re.finditer(r'^import[^\n]*\n', text, re.MULTILINE))
        if imps:
            text = text[:imps[-1].end()] + 'import { TimeSyncBadge } from "./components/TimeSyncBadge";\n' + text[imps[-1].end():]
            print("  v +import TimeSyncBadge")
            applied += 1

    if "<TimeSyncBadge" not in text:
        # Вставляем рядом с VersionBadge (уже был в патче v5.4.x)
        m = re.search(r'(<VersionBadge\s*/>)', text)
        if m:
            text = text[:m.start()] + '<TimeSyncBadge />\n      ' + text[m.start():]
            print("  v +<TimeSyncBadge /> (перед VersionBadge)")
            applied += 1
        else:
            # Ищем первый return + <div className="flex min-h-screen
            m2 = re.search(r'(<div className="flex min-h-screen[^"]*"[^>]*>\n)(\s+)', text)
            if m2:
                text = text[:m2.end(1)] + m2.group(2) + '<TimeSyncBadge />\n' + text[m2.end(1):]
                print("  v +<TimeSyncBadge /> (в начале main div)")
                applied += 1
            else:
                print("  ! не нашли anchor для render")
                return 0, 0, 1

    if applied > 0 and not dry:
        _backup(rel); p.write_text(text, encoding="utf-8")
    return (1 if applied else 0), 0, 0

# ═══════════════════════════════════════════════════════════════════
# 4. scripts/setup-time-sudoers.sh
# ═══════════════════════════════════════════════════════════════════
SUDOERS_SH = '''#!/usr/bin/env bash
# setup-time-sudoers.sh — одноразовая настройка для auto time-sync из админки.
# Запуск на prod под root: sudo ./scripts/setup-time-sudoers.sh [user]
set -euo pipefail

USER="${1:-bowling}"
FILE="/etc/sudoers.d/bowsys-time"

if [ "$EUID" -ne 0 ]; then
  echo "Run as root: sudo $0 [user]"
  exit 1
fi

if ! command -v timedatectl >/dev/null 2>&1; then
  echo "!! timedatectl не найден — система без systemd-timedated?"
  exit 1
fi

cat > "$FILE" <<EOF
# BoWSys — auto time-sync из админ-панели (v5.9.1)
# Разрешает $USER выполнять timedatectl без пароля
$USER ALL=(ALL) NOPASSWD: /usr/bin/timedatectl
EOF
chmod 0440 "$FILE"

echo "✓ Создано: $FILE"
echo "  Проверка: sudo -u $USER sudo -n timedatectl show --property=Timezone --value"
echo "  Ожидаемо: строка с таймзоной (Europe/Moscow, UTC, etc.)"
'''

def create_sudoers_script(dry):
    rel = "scripts/setup-time-sudoers.sh"
    p = ROOT / rel
    if p.is_file():
        print(f"  = {rel} уже есть")
        return 0, 1, 0
    if not dry:
        p.write_text(SUDOERS_SH, encoding="utf-8")
        import os
        os.chmod(p, 0o755)
    print(f"  v +{rel}")
    return 1, 0, 0

# ═══════════════════════════════════════════════════════════════════
# 5. Versions
# ═══════════════════════════════════════════════════════════════════
def bump_versions(dry):
    applied = 0
    for rel, pat, repl in [
        ("src/version.ts", r'APP_VERSION\\s*=\\s*"[^"]+"', 'APP_VERSION = "5.9.1"'),
        ("server/api/fastapi_app.py", r'SERVER_VERSION\\s*=\\s*"[^"]+"', 'SERVER_VERSION = "5.9.1"'),
        ("public/sw.js", r'bowsys-v[0-9.]+', 'bowsys-v5.9.1'),
    ]:
        p = ROOT / rel
        if not p.is_file(): continue
        t = p.read_text(encoding="utf-8")
        if repl in t: continue
        new = re.sub(pat, repl, t, count=1)
        if new != t:
            if not dry:
                _backup(rel); p.write_text(new, encoding="utf-8")
            print(f"  v {rel} → 5.9.1")
            applied += 1
    return (1 if applied else 0), 0, 0

def main(dry):
    print("v5.9.1: Auto time sync from browser")
    print(f"Mode: {'DRY-RUN' if dry else 'APPLY'}   Backup: {BACKUP_DIR}")
    print("-" * 72)
    ta = ts = te = 0
    for title, fn in [
        ("Backend: /api/system/clock",         patch_backend),
        ("TimeSyncBadge.tsx",                  create_badge),
        ("App.tsx: import + render",           patch_app),
        ("scripts/setup-time-sudoers.sh",      create_sudoers_script),
        ("Versions → 5.9.1",                    bump_versions),
    ]:
        print(f"\n> {title}")
        a, s, e = fn(dry)
        ta += a; ts += s; te += e
    print("\n" + "=" * 72)
    print(f"Itogo: v {ta} primeneno . = {ts} uzhe bylo . x {te} oshibok")
    if not dry and ta:
        print("\nДальше:")
        print("  1. npx vite build")
        print("  2. sudo systemctl restart bowsys")
        print("  3. Сброс SW: Ctrl+Shift+R")
        print("")
        print("  ⚙️ Одноразовая настройка на prod (нужен sudo):")
        print("     sudo ./scripts/setup-time-sudoers.sh bowling")
        print("")
        print("  Проверка:")
        print("     curl http://127.0.0.1:3000/api/system/clock | python3 -m json.tool")

if __name__ == "__main__":
    import sys
    sys.exit(main("--dry-run" in sys.argv))
