#!/usr/bin/env bash
set -uo pipefail
ROOT="${ROOT:-/home/rog/BoWSys}"; cd "$ROOT"

log() { printf "[%s] %s\n" "$(date +%H:%M:%S)" "$*"; }
fail() { printf "[%s] FAIL: %s\n" "$(date +%H:%M:%S)" "$*"; exit 1; }

TV="src/modules/TvPanel/TvPanel.tsx"

# 1. Restore from best backup
RESTORE=""
while IFS= read -r f; do
    if grep -q 'IDLE_CONFIGS' "$f" && grep -q 'export const TvPanel' "$f"; then
        RESTORE="$f"
        break
    fi
done < <(find _patch_backups -name "TvPanel.tsx" -type f -printf '%T@ %p\n' 2>/dev/null | sort -nr | cut -d' ' -f2-)
[ -z "$RESTORE" ] && fail "No backup"
log "Restoring from: $RESTORE"
cp "$RESTORE" "$TV"

# 2. Fix WS handler syntax + activeThemeId
python3 <<'PY'
import pathlib, re
p = pathlib.Path("src/modules/TvPanel/TvPanel.tsx")
src = p.read_text()

# --- Fix WS handler extra brace ---
broken = '''              showTvMsg(m);
            }
            }
          } catch {}'''
fixed = '''              showTvMsg(m);
            }
          }
        } catch {}'''
if broken in src:
    src = src.replace(broken, fixed, 1)
    print("  [OK] Fixed WS handler syntax")
else:
    print("  [WARN] String replace failed, line-based repair")
    lines = src.split('\n')
    for i in range(len(lines)-3):
        if lines[i].strip() == '}' and lines[i+1].strip() == '}' and lines[i+2].strip() == '} catch {}':
            del lines[i+1]
            lines[i+1] = '        } catch {}'
            src = '\n'.join(lines)
            print(f"  [OK] Fixed at line {i+1}")
            break

# --- Ensure activeThemeId is passed to IdleShow ---
call_old = '<IdleShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} />'
call_new = '<IdleShow laneId={lane?.id} clubName={settings.clubName} tone={(lane as any)?.tone || "standard"} activeThemeId={activeThemeId} />'
if call_old in src:
    src = src.replace(call_old, call_new, 1)
    print("  [OK] activeThemeId passed to IdleShow")
elif 'activeThemeId={activeThemeId}' in src:
    print("  [skip] activeThemeId already passed")
else:
    m = re.search(r'<IdleShow\s+[^/>]*/>', src)
    if m:
        old = m.group(0)
        new = old.replace('/>', ' activeThemeId={activeThemeId} />')
        src = src[:m.start()] + new + src[m.end():]
        print("  [OK] activeThemeId added via regex")

p.write_text(src)
PY

# 3. Build
log "Building..."
if npx vite build 2>&1 | tail -5; then
    log "[OK] Build success"
else
    fail "Build failed"
fi

# 4. SW bump
log "Bumping SW..."
python3 -c "
import re, pathlib
p = pathlib.Path('public/sw.js')
s = p.read_text()
m = re.search(r'bowsys-v(\d+)\.(\d+)\.(\d+)', s)
if m:
    new = f'bowsys-v{int(m.group(1))}.{int(m.group(2))}.{int(m.group(3))+1}'
    p.write_text(s[:m.start()] + new + s[m.end():])
    print(f'  [OK] {m.group(0)} -> {new}')
"

log "DONE. Сбрось SW на TV/admin: Unregister + Clear site data + Ctrl+Shift+R"
