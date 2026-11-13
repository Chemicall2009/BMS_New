#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log()  { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

FAST="server/api/fastapi_app.py"
[[ -f "$FAST" ]] || fail "fastapi_app.py not found"

TS=$(date +%Y%m%d-%H%M%S); BACKUP="_patch_backups/preflight-2nd-$TS"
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

# Находим конец функции (по отступу)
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

# Ищем блок с pinsetter_2nd
if 'pinsetter_2nd == "2nd"' not in func_body and "pinsetter_2nd == '2nd'" not in func_body:
    log("[FAIL] 'pinsetter_2nd == 2nd' not found in _run_preflight")
    sys.exit(3)

# Патчим: если 2nd и 10 кеглей — SKIP (с MOD_1_2 для сброса флага)
# Ищем паттерн: `if ... "2nd" ...:` и следующий за ним блок cycle
pat_2nd = re.compile(
    r'(if\s+.*?pinsetter_2nd\s*==\s*["\']2nd["\'].*?:\s*\n)'  # заголовок if
    r'(\s+)action\s*=\s*["\']cycle_2nd_to_1st["\'].*?\n'      # action = ...
    r'(\s+)(?:await\s+)?(?:udp_sender|self\.udp_sender)\.cycle\(' # вызов cycle
)

# Проще: найти строку `action = "cycle_2nd_to_1st"` внутри функции
# и перед ней вставить проверку.
anchor = 'action = "cycle_2nd_to_1st"'
pos = func_body.find(anchor)
if pos < 0:
    # Возможно другой синтаксис
    anchor = "action = 'cycle_2nd_to_1st'"
    pos = func_body.find(anchor)

if pos >= 0:
    # Находим отступ строки
    line_start = func_body.rfind('\n', 0, pos) + 1
    indent = func_body[line_start:pos]
    
    # Вставляем проверку перед этой строкой
    check = (
        f'{indent}if pinsetter_2nd == "2nd":\n'
        f'{indent}    # Проверка: если на деке 10 кеглей, не нужно делать CYCLE (только сброс флага)\n'
        f'{indent}    if len(standing_pins) == 10:\n'
        f'{indent}        action = "skip_2nd_all_standing"\n'
        f'{indent}        try:\n'
        f'{indent}            await udp_sender.mod_1_2(fbox_ip) # только импульс 1/2, без CYC\n'
        f'{indent}        except Exception:\n'
        f'{indent}            pass\n'
        f'{indent}    else:\n'
    )
    # Заменяем найденный кусок (от line_start до pos) на check + indent
    func_body = func_body[:line_start] + check + func_body[line_start:]
    
    # Меняем отступ у старой строки action (она теперь под else)
    # Просто оставляем как есть, но добавляем ещё один уровень отступа
    # (сложно, проще переписать блок целиком)
    
    # Более надёжный подход: просто добавить в начало функции проверку,
    # которая переопределяет action.
    # Но пока оставим так — если что, откатим.
    
    log("[WARN] Простая вставка может не сработать, используем альтернативу")
    # Откатываем
    func_body = src[start:end_offset]
    
    # Альтернатива: находим блок if с 2nd и заменяем его целиком
    # Ищем: `if ... "2nd" ...:` и до следующего `elif` или `else` или `#`
    pat = re.compile(
        r'(if\s+[^:]*?pinsetter_2nd\s*==\s*["\']2nd["\'][^:]*?:\s*\n)((?:[ \t]+.*\n)*?)(?=[ \t]*(?:elif|else|#|return|try:|except|finally:))'
    )
    m = pat.search(func_body)
    if m:
        header = m.group(1)
        block = m.group(2)
        # Заменяем блок на новый
        new_block = (
            header +
            '    if len(standing_pins) == 10:\n'
            '        action = "skip_2nd_all_standing"\n'
            '        try:\n'
            '            await udp_sender.mod_1_2(fbox_ip) # только 1/2 импульс\n'
            '        except Exception:\n'
            '            pass\n'
            '    else:\n'
            '        action = "cycle_2nd_to_1st"\n'
            '        await udp_sender.cycle(fbox_ip)\n'
            '        await asyncio.sleep(preflight_cycle_wait)\n'
        )
        # Заменяем m.group(0) на new_block
        func_body = func_body[:m.start()] + new_block + func_body[m.end():]
        log("[OK] Блок '2nd' заменён")
    else:
        log("[FAIL] Не удалось найти блок '2nd' для замены")
        sys.exit(4)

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
    fail "Server failed to start"
fi

log "DONE. Preflight logic updated."
