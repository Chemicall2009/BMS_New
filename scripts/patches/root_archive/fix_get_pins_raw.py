#!/usr/bin/env python3
"""Fix: добавить raw_* в GET_PINS."""
from pathlib import Path
import shutil, re
from datetime import datetime

TS = datetime.now().strftime("%Y%m%d-%H%M%S")
BACKUP = Path(f"_patch_backups/{TS}")
p = Path("fbox32/Fbox7/Fbox7.ino")

b = BACKUP / "fbox32/Fbox7/Fbox7.ino"
b.parent.mkdir(parents=True, exist_ok=True)
shutil.copy2(p, b)

text = p.read_text(encoding="utf-8")

if "raw_bd1" in text:
    print("= raw уже есть")
    raise SystemExit(0)

# Точно из реального кода
old = '''      "PINS:bd1=%d:bd2=%d:fol=%d:2nd=%d:pwr=%d:cyc=%d:1_2=%d:lamp=%d:shot=%d:uptime=%lu:ver=%s",
      digitalRead(PIN_BD1) == _polBD1 ? 1 : 0,'''

new = '''      "PINS:bd1=%d:bd2=%d:fol=%d:2nd=%d:pwr=%d:cyc=%d:1_2=%d:lamp=%d:shot=%d:uptime=%lu:ver=%s"
      ":raw_bd1=%d:raw_bd2=%d:raw_fol=%d:raw_2nd=%d",
      digitalRead(PIN_BD1) == _polBD1 ? 1 : 0,'''

if old not in text:
    print("! anchor string line не найден")
    # Попробуем найти начало snprintf
    idx = text.find('"PINS:bd1=%d:bd2=%d:fol=%d')
    if idx < 0:
        print("! PINS:%d pattern не найден вообще")
        raise SystemExit(1)
    print(f"  найден на позиции {idx}, но не совпадает с ожидаемым")
    raise SystemExit(1)

text = text.replace(old, new, 1)
print("✓ PINS формат: +raw_* поля")

# Закрывающая часть — найти snprintf(pkt...) и заменить FW_VERSION);
# Используем точный фрагмент
old_close = '''      (shotState != SHOT_IDLE) ? 1 : 0,
      (unsigned long)(millis() / 1000),
      FW_VERSION);'''

new_close = '''      (shotState != SHOT_IDLE) ? 1 : 0,
      (unsigned long)(millis() / 1000),
      FW_VERSION,
      digitalRead(PIN_BD1) ? 1 : 0,
      digitalRead(PIN_BD2) ? 1 : 0,
#if PIN_FOL >= 0
      digitalRead(PIN_FOL) ? 1 : 0,
#else
      0,
#endif
      digitalRead(PIN_2ND) ? 1 : 0);'''

if old_close not in text:
    print("! closing anchor не найден")
    raise SystemExit(1)

text = text.replace(old_close, new_close, 1)
print("✓ PINS аргументы: +raw значения")

# FW_VERSION bump
text = re.sub(r'#define\s+FW_VERSION\s+"[^"]+"', '#define FW_VERSION          "6.5.1"', text, count=1)
print("✓ FW_VERSION → 6.5.1")

# Проверка скобок в snprintf (только баланс внутри блока GET_PINS)
m = re.search(r'else if \(strcmp\(buf, "GET_PINS"\) == 0\) \{[\s\S]*?\n  \}', text)
if m:
    block = m.group(0)
    opens = block.count('(')
    closes = block.count(')')
    if opens != closes:
        print(f"! скобки в GET_PINS: (={opens} )={closes}")
        raise SystemExit(1)
    print(f"✓ GET_PINS блок: скобки баланс ({opens})")

p.write_text(text, encoding="utf-8")
print(f"✓ Backup: {b}")
print()
print("Что теперь отдаёт FBox:")
print('  PINS:bd1=1:bd2=1:fol=0:2nd=0:...:ver=6.5.1:raw_bd1=1:raw_bd2=1:raw_fol=1:raw_2nd=1')
print()
print("Дальше: arduino-cli compile --fqbn esp32:esp32:esp32 --build-path /tmp/fw fbox32/Fbox7")
