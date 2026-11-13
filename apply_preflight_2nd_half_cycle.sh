#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
[[ -f "$FAST" ]] || fail "fastapi_app.py not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/preflight-2nd-hc-$TS"
mkdir -p "$BACKUP/server/api"
cp "$FAST" "$BACKUP/server/api/fastapi_app.py"
log "Backup → $BACKUP"

log "Patching preflight logic in $FAST..."
FAST="$FAST" python3 <<'PY'
import os, re, pathlib, sys
p = pathlib.Path(os.environ["FAST"])
src = p.read_text()
log = lambda m: print(f"  {m}")

# Ищем функцию _run_preflight
start = src.find('async def _run_preflight')
if start < 0:
    start = src.find('def _run_preflight')
if start < 0:
    log("[FAIL] _run_preflight not found"); sys.exit(2)

# Находим конец функции
lines = src[start:].split('\n')
func_indent = len(lines[0]) - len(lines[0].lstrip())
end_offset = start
for i, ln in enumerate(lines):
    if i == 0: continue
    if ln.strip() and not ln.startswith(' ' * (func_indent + 1)) and not ln.strip().startswith('#'):
        break
    end_offset += len(ln) + 1
end_offset = start + end_offset

func_body = src[start:end_offset]

# Ищем блок `if ... "2nd" ...:`
pat = re.compile(
    r'(if\s+[^:]*?pinsetter_2nd\s*==\s*["\']2nd["\'][^:]*?:\s*\n)((?:[ \t]+.*\n)*?)(?=[ \t]*(?:elif|else|#|return|try:|except|finally:))'
)
m = pat.search(func_body)

if m:
    header = m.group(1)
    # Заменяем блок на новый с проверкой 10 кеглей
    new_block = (
        header +
        '    # ПРАВКА: если 2nd и 10 кеглей, не сметаем их, а сбрасываем флаг через HALF_CYCLE\n'
        '    if len(standing_pins) == 10:\n'
        '        action = "skip_2nd_all_standing"\n'
        '        try:\n'
        '            await udp_sender.half_cycle(fbox_ip) # CYC+1/2, без сметания кеглей\n'
        '            await asyncio.sleep(1.5) # ждем завершения последовательности\n'
        '        except Exception:\n'
        '            pass\n'
        '    else:\n'
        '        action = "cycle_2nd_to_1st"\n'
        '        await udp_sender.cycle(fbox_ip)\n'
        '        await asyncio.sleep(preflight_cycle_wait)\n'
    )
    func_body = func_body[:m.start()] + new_block + func_body[m.end():]
    log("[OK] Блок '2nd' заменён на HALF_CYCLE (для 10 кеглей) / CYCLE (для остальных)")
else:
    log("[FAIL] Блок '2nd' не найден в _run_preflight")
    sys.exit(3)

# Собираем обратно
src = src[:start] + func_body + src[end_offset:]
p.write_text(src)
PY

log "Checking syntax..."
if ! python3 -m py_compile "$FAST" 2>/tmp/py_err; then
    log "[FAIL] Syntax error:"
    cat /tmp/py_err
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    fail "Restored from backup"
fi
log "[OK] syntax valid"

log "Restarting server..."
sudo systemctl restart bowsys
sleep 3

if systemctl is-active --quiet bowsys; then
    log "[OK] server active"
else
    log "[FAIL] server not active:"
    journalctl -u bowsys -n 20 --no-pager | tail -20
    cp "$BACKUP/server/api/fastapi_app.py" "$FAST"
    sudo systemctl restart bowsys
    fail "Server failed to start — restored"
fi

log "DONE. Preflight logic updated (HALF_CYCLE for 2nd+10)."
