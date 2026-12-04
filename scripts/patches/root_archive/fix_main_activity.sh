#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys/android/bowsys-kiosk

F="app/src/main/java/ru/bowsys/kiosk/MainActivity.kt"
[[ -f "$F" ]] || { echo "❌ $F не найден"; exit 1; }

cp "$F" "${F}.bak"
echo "Backup → ${F}.bak"

# 1. Заменить ComponentActivity на Activity
sed -i 's/^import androidx\.activity\.ComponentActivity$/import android.app.Activity/' "$F"
sed -i 's/class MainActivity : ComponentActivity()/class MainActivity : Activity()/' "$F"

# 2. Проверить, что import android.app.Activity есть
if ! grep -q '^import android.app.Activity$' "$F"; then
    # Вставить после первого import android.*
    sed -i '0,/^import android\./s//import android.app.Activity\nimport android./' "$F"
fi

# 3. Проверить, что import android.content.Context есть (для registerReceiver)
if ! grep -q '^import android.content.Context$' "$F"; then
    sed -i 's/^import android.content.BroadcastReceiver$/import android.content.BroadcastReceiver\nimport android.content.Context/' "$F"
fi

# 4. Проверить R.string.kiosk_mode_toast
STR="app/src/main/res/values/strings.xml"
if ! grep -q 'kiosk_mode_toast' "$STR"; then
    echo "  ⚠️  Добавляю kiosk_mode_toast в strings.xml"
    sed -i 's|</resources>|    <string name="kiosk_mode_toast">Kiosk mode — выход заблокирован</string>\n</resources>|' "$STR"
fi

# 5. Показать результат
echo ""
echo "── MainActivity.kt (первые 35 строк) ──"
head -35 "$F"

echo ""
echo "── class declaration ──"
grep '^class MainActivity' "$F"

echo ""
echo "── imports (android.*) ──"
grep '^import android\.' "$F" | head -15

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Сборка:"
echo "  cd /home/rog/BoWSys/android/bowsys-kiosk"
echo "  ./gradlew assembleDebug --no-configuration-cache"
