#!/usr/bin/env bash
set -uo pipefail
cd /home/rog/BoWSys/android/bowsys-kiosk

TS=$(date +%Y%m%d-%H%M%S)
BACKUP="../../_patch_backups/kiosk-fix-$TS"
mkdir -p "$BACKUP"
cp -r . "$BACKUP/" 2>/dev/null
echo "Backup → $BACKUP"

BASE="app/src/main/java/ru/bowsys/kiosk"
OLD="app/src/main/java/com/example"

# ═══════════════════════════════════════════════════════════
# 1. Переименовать package com.example → ru.bowsys.kiosk
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 1. Package rename ──"
mkdir -p "$BASE"
for f in "$OLD"/*.kt; do
    [[ -f "$f" ]] || continue
    fname=$(basename "$f")
    # skip Compose-only files (KioskWebView, ui/theme)
    if [[ "$fname" == "KioskWebView.kt" ]]; then
        echo "  [skip] $fname (Compose, удалю)"
        continue
    fi
    cp "$f" "$BASE/$fname"
    sed -i 's/^package com\.example/package ru.bowsys.kiosk/' "$BASE/$fname"
    sed -i 's/import com\.example\./import ru.bowsys.kiosk./g' "$BASE/$fname"
    sed -i 's/const val ACTION_RELOAD_WEBVIEW = "com\.example\./const val ACTION_RELOAD_WEBVIEW = "ru.bowsys.kiosk./' "$BASE/$fname"
    echo "  ✅ $fname → ru.bowsys.kiosk"
done

# Удалить старую папку и Compose-файлы
rm -rf "$OLD/ui"
rm -f "$OLD/KioskWebView.kt"
rmdir "$OLD" 2>/dev/null || rm -rf "$OLD"
echo "  ✅ com/example удалён"

# ═══════════════════════════════════════════════════════════
# 2. MainActivity.kt — переписать на XML (без Compose)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 2. MainActivity → XML ──"
cat > "$BASE/MainActivity.kt" <<'KTEOF'
package ru.bowsys.kiosk

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.Toast
import androidx.activity.ComponentActivity

class MainActivity : ComponentActivity() {

    companion object {
        var currentWebViewUrl: String? = null
        private const val TAG = "BoWSysKiosk"
    }

    private lateinit var webView: WebView
    private lateinit var errorOverlay: View
    private lateinit var retryButton: Button

    private val reloadReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == HeartbeatService.ACTION_RELOAD_WEBVIEW) {
                Log.i(TAG, "ACTION_RELOAD_WEBVIEW — reload webView")
                webView.reload()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (!Config.isConfigured(this)) {
            startActivity(Intent(this, SetupActivity::class.java))
            finish()
            return
        }

        hideSystemUi()
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        KioskController.startLockTaskIfOwner(this)

        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        errorOverlay = findViewById(R.id.errorOverlay)
        retryButton = findViewById(R.id.retryButton)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            loadsImagesAutomatically = true
            cacheMode = android.webkit.WebSettings.LOAD_DEFAULT
        }
        webView.setLayerType(View.LAYER_TYPE_HARDWARE, null)
        webView.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                if (url != null) currentWebViewUrl = url
                errorOverlay.visibility = View.GONE
            }
            override fun onReceivedError(
                view: WebView?, request: WebResourceRequest?, error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    Log.w(TAG, "WebView error: ${error?.description}")
                    errorOverlay.visibility = View.VISIBLE
                }
            }
            @Suppress("OverridingDeprecatedMember")
            override fun onReceivedError(view: WebView?, errorCode: Int, description: String?, failingUrl: String?) {
                super.onReceivedError(view, errorCode, description, failingUrl)
                Log.w(TAG, "WebView error: $errorCode $description")
                errorOverlay.visibility = View.VISIBLE
            }
        }

        val serverUrl = Config.getServerUrl(this)
        val laneId = Config.getLaneId(this)
        val targetUrl = "$serverUrl/tv/$laneId"
        currentWebViewUrl = targetUrl
        webView.loadUrl(targetUrl)

        retryButton.setOnClickListener {
            errorOverlay.visibility = View.GONE
            webView.loadUrl(targetUrl)
        }

        // Foreground Service heartbeat
        val serviceIntent = Intent(this, HeartbeatService::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent)
        } else {
            startService(serviceIntent)
        }

        // Listener для ACTION_RELOAD_WEBVIEW
        val filter = IntentFilter(HeartbeatService.ACTION_RELOAD_WEBVIEW)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(reloadReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(reloadReceiver, filter)
        }
    }

    private fun hideSystemUi() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.systemBars())
                controller.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            )
        }
    }

    override fun onResume() {
        super.onResume()
        hideSystemUi()
    }

    override fun onDestroy() {
        super.onDestroy()
        try { unregisterReceiver(reloadReceiver) } catch (_: Exception) {}
    }

    override fun onBackPressed() {
        Toast.makeText(this, R.string.kiosk_mode_toast, Toast.LENGTH_SHORT).show()
    }
}
KTEOF
echo "  ✅ MainActivity.kt переписан на XML"

# ═══════════════════════════════════════════════════════════
# 3. Удалить Compose/Firebase/KSP/Moshi/Retrofit
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 3. Удаление лишнего ──"
rm -rf app/src/test/ app/src/androidTest/
rm -f .env.example .env
echo "  ✅ Example* тесты, .env удалены"

# ═══════════════════════════════════════════════════════════
# 4. libs.versions.toml — минимальный
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 4. libs.versions.toml ──"
cat > gradle/libs.versions.toml <<'EOF'
[versions]
agp = "8.5.2"
kotlin = "1.9.24"
coreKtx = "1.13.1"
coroutines = "1.8.1"
okhttp = "4.12.0"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
okhttp = { group = "com.squareup.okhttp3", name = "okhttp", version.ref = "okhttp" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
EOF
echo "  ✅ libs.versions.toml минимальный"

# ═══════════════════════════════════════════════════════════
# 5. build.gradle.kts (project) — минимальный
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 5. build.gradle.kts (project) ──"
cat > build.gradle.kts <<'EOF'
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
}
EOF
echo "  ✅ project build.gradle.kts"

# ═══════════════════════════════════════════════════════════
# 6. build.gradle.kts (app) — минимальный
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 6. app/build.gradle.kts ──"
cat > app/build.gradle.kts <<'EOF'
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "ru.bowsys.kiosk"
    compileSdk = 35

    defaultConfig {
        applicationId = "ru.bowsys.kiosk"
        minSdk = 28
        targetSdk = 32
        versionCode = 1
        versionName = "1.0"
    }

    signingConfigs {
        create("debugConfig") {
            storeFile = file("${rootDir}/debug.keystore")
            storePassword = "android"
            keyAlias = "androiddebugkey"
            keyPassword = "android"
        }
    }

    buildTypes {
        debug {
            signingConfig = signingConfigs.getByName("debugConfig")
        }
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(17))
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.okhttp)
}
EOF
echo "  ✅ app/build.gradle.kts"

# ═══════════════════════════════════════════════════════════
# 7. settings.gradle.kts — оставить, только имя
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 7. settings.gradle.kts ──"
sed -i 's/^rootProject.name = .*/rootProject.name = "BoWSysKiosk"/' settings.gradle.kts
echo "  ✅ rootProject.name = BoWSysKiosk"

# ═══════════════════════════════════════════════════════════
# 8. Проверка strings.xml
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 8. strings.xml ──"
if ! grep -q 'kiosk_mode_toast' app/src/main/res/values/strings.xml; then
    # Добавить недостающие
    python3 <<'PY'
import pathlib, re
p = pathlib.Path("app/src/main/res/values/strings.xml")
src = p.read_text()
need = {
    "kiosk_mode_toast": "Kiosk mode — выход заблокирован",
    "connection_error": "Нет связи с сервером",
    "retry": "Повторить",
    "heartbeat_notification_title": "BoWSys Heartbeat",
    "heartbeat_notification_text": "Приставка на связи с сервером",
}
for k, v in need.items():
    if f'name="{k}"' not in src:
        src = src.replace("</resources>", f'    <string name="{k}">{v}</string>\n</resources>')
p.write_text(src)
print("  ✅ добавлены недостающие строки")
PY
fi
cat app/src/main/res/values/strings.xml | head -20

# ═══════════════════════════════════════════════════════════
# 9. debug.keystore (если нет)
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 9. debug.keystore ──"
if [[ ! -f "debug.keystore" ]]; then
    if command -v keytool &>/dev/null; then
        keytool -genkey -v -keystore debug.keystore \
            -storepass android -alias androiddebugkey -keypass android \
            -keyalg RSA -keysize 2048 -validity 10000 \
            -dname "CN=Android Debug,O=Android,C=US" 2>&1 | tail -2
        echo "  ✅ debug.keystore создан"
    else
        echo "  ⚠️  keytool нет (нужен JDK)"
    fi
else
    echo "  [skip] debug.keystore уже есть"
fi

# ═══════════════════════════════════════════════════════════
# 10. Проверка структуры
# ═══════════════════════════════════════════════════════════
echo ""
echo "── 10. Финальная структура ──"
echo "ru.bowsys.kiosk:"
ls -la "$BASE/" 2>/dev/null

echo ""
echo "════════ ГОТОВО ════════"
echo ""
echo "Следующие шаги:"
echo "  1. Установить gradle:  sudo pacman -S gradle"
echo "  2. Сгенерировать wrapper: gradle wrapper --gradle-version 8.7"
echo "  3. Собрать:              ./gradlew assembleDebug"
echo "  4. APK:                  app/build/outputs/apk/debug/app-debug.apk"
