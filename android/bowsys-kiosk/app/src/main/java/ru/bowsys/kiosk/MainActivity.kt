package ru.bowsys.kiosk

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.InputType
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.*
import kotlinx.coroutines.*

class MainActivity : Activity() {

    companion object {
        var currentWebViewUrl: String? = null
        private const val TAG = "BoWSysKiosk"
    }

    private var webView: WebView? = null
    private lateinit var setupOverlay: ScrollView
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorText: TextView
    private lateinit var etServerUrl: EditText
    private lateinit var etLaneId: EditText
    private lateinit var etTvId: EditText
    private lateinit var tvSetupStatus: TextView

    private val uiHandler = Handler(Looper.getMainLooper())
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var cornerTapCount = 0
    private var lastCornerTapMs = 0L
    private var pageHasError = false
    private var heartbeatStarted = false

    private val autoRetryRunnable = object : Runnable {
        override fun run() {
            if (pageHasError && setupOverlay.visibility != View.VISIBLE) {
                webView?.loadUrl(currentWebViewUrl ?: buildTargetUrl())
            }
            uiHandler.postDelayed(this, 6000L)
        }
    }

    private fun buildTargetUrl(): String {
        return "${Config.getServerUrl(this)}/tv/${Config.getLaneId(this)}"
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        // Безопасная попытка lock task (не критично если нет KioskController)
        try {
            val cls = Class.forName("ru.bowsys.kiosk.KioskController")
            cls.getMethod("startLockTaskIfOwner", Activity::class.java).invoke(null, this)
        } catch (_: Throwable) {}

        val root = FrameLayout(this).apply { setBackgroundColor(Color.BLACK) }

        // ── 1. WebView ──
        try {
            val wv = WebView(this).apply {
                setBackgroundColor(Color.BLACK)
                settings.apply {
                    javaScriptEnabled = true; domStorageEnabled = true; databaseEnabled = true
                    mediaPlaybackRequiresUserGesture = false; loadsImagesAutomatically = true
                    useWideViewPort = true; loadWithOverviewMode = true
                    cacheMode = WebSettings.LOAD_DEFAULT
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) safeBrowsingEnabled = false
                }
                webChromeClient = WebChromeClient()
                webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView?, url: String?) {
                        super.onPageFinished(view, url)
                        if (url != null && !url.startsWith("about:blank")) currentWebViewUrl = url
                        if (!pageHasError) errorOverlay.visibility = View.GONE
                    }
                    override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                        super.onReceivedError(view, request, error)
                        if (request?.isForMainFrame == true) {
                            pageHasError = true
                            val desc = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) error?.description else "Ошибка сети"
                            showError("Нет связи с сервером (${buildTargetUrl()})\n$desc")
                        }
                    }
                    @Suppress("OverridingDeprecatedMember")
                    override fun onReceivedError(view: WebView?, errorCode: Int, description: String?, failingUrl: String?) {
                        super.onReceivedError(view, errorCode, description, failingUrl)
                        pageHasError = true
                        showError("Нет связи с сервером (${buildTargetUrl()})\nКод $errorCode: $description")
                    }
                }
            }
            webView = wv
            root.addView(wv, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))
        } catch (t: Throwable) {
            Log.e(TAG, "WebView init error", t)
            root.addView(TextView(this).apply { text = "Ошибка WebView: ${t.message}"; setTextColor(Color.WHITE); gravity = Gravity.CENTER })
        }

        // ── 2. Error overlay ──
        errorOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#E6090D16")); setPadding(48, 48, 48, 48); visibility = View.GONE
        }
        errorText = TextView(this).apply {
            text = "Подключение к серверу..."; setTextColor(Color.WHITE); textSize = 18f; gravity = Gravity.CENTER; setPadding(0, 0, 0, 24)
        }
        errorOverlay.addView(errorText)

        val errBtnRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER }
        errBtnRow.addView(Button(this).apply {
            text = "🔄 Повторить"; setBackgroundColor(Color.parseColor("#2563EB")); setTextColor(Color.WHITE); setPadding(32, 16, 32, 16)
            setOnClickListener { pageHasError = false; errorOverlay.visibility = View.GONE; webView?.loadUrl(currentWebViewUrl ?: buildTargetUrl()) }
        })
        errBtnRow.addView(Button(this).apply {
            text = "⚙️ Настройки"; setBackgroundColor(Color.parseColor("#334155")); setTextColor(Color.WHITE); setPadding(32, 16, 32, 16)
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { leftMargin = 20 }
            setOnClickListener { openSetupOverlay() }
        })
        errorOverlay.addView(errBtnRow)
        root.addView(errorOverlay)

        // ── 3. Secret hotspot (5 тапов) ──
        root.addView(View(this).apply {
            setBackgroundColor(Color.TRANSPARENT)
            setOnClickListener {
                val now = System.currentTimeMillis()
                if (now - lastCornerTapMs > 2500L) cornerTapCount = 0
                lastCornerTapMs = now; cornerTapCount++
                if (cornerTapCount >= 5) { cornerTapCount = 0; openSetupOverlay() }
            }
        }, FrameLayout.LayoutParams(150, 150, Gravity.TOP or Gravity.START))

        // ── 4. Setup overlay ──
        setupOverlay = buildSetupView()
        root.addView(setupOverlay, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT))

        setContentView(root)
        hideSystemUi()

        if (Config.isConfigured(this)) startKioskMode() else openSetupOverlay()
    }

    private fun buildSetupView(): ScrollView {
        val scroll = ScrollView(this).apply { setBackgroundColor(Color.parseColor("#0B1120")); isFillViewport = true }
        val box = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER_HORIZONTAL; setPadding(48, 36, 48, 36) }
        scroll.addView(box)

        box.addView(TextView(this).apply { text = "🎳 BoWSys TV Kiosk v1.4"; setTextColor(Color.WHITE); textSize = 24f; setTypeface(null, Typeface.BOLD) })
        box.addView(TextView(this).apply { text = "Настройка подключения ТВ-панели дорожки"; setTextColor(Color.parseColor("#94A3B8")); textSize = 14f; setPadding(0, 6, 0, 20) })

        val form = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT) }
        box.addView(form)

        form.addView(makeLabel("Адрес сервера (URL)"))
        etServerUrl = EditText(this).apply {
            setText(Config.getServerUrl(this@MainActivity)); hint = Config.DEFAULT_SERVER_URL
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            setTextColor(Color.WHITE); setHintTextColor(Color.parseColor("#64748B"))
            setBackgroundColor(Color.parseColor("#1E293B")); setPadding(24, 18, 24, 18); textSize = 16f
        }
        form.addView(etServerUrl)

        form.addView(makeLabel("Номер дорожки (1–12)"))
        etLaneId = EditText(this).apply {
            setText(Config.getLaneId(this@MainActivity).toString()); hint = "1"
            inputType = InputType.TYPE_CLASS_NUMBER
            setTextColor(Color.WHITE); setHintTextColor(Color.parseColor("#64748B"))
            setBackgroundColor(Color.parseColor("#1E293B")); setPadding(24, 18, 24, 18); textSize = 16f
        }
        form.addView(etLaneId)

        // Быстрые кнопки 1..6
        val quickRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = 10 }
        }
        for (n in 1..6) {
            quickRow.addView(Button(this).apply {
                text = "Дор. $n"; setBackgroundColor(Color.parseColor("#1E293B")); setTextColor(Color.parseColor("#38BDF8")); textSize = 12f
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f).apply { rightMargin = if (n < 6) 6 else 0 }
                setOnClickListener { etLaneId.setText(n.toString()); etTvId.setText("tv-$n") }
            })
        }
        form.addView(quickRow)

        form.addView(makeLabel("Идентификатор приставки (TV ID)"))
        etTvId = EditText(this).apply {
            setText(Config.getTvId(this@MainActivity)); hint = "tv-1"
            setTextColor(Color.WHITE); setHintTextColor(Color.parseColor("#64748B"))
            setBackgroundColor(Color.parseColor("#1E293B")); setPadding(24, 18, 24, 18); textSize = 16f
        }
        form.addView(etTvId)

        val btnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = 24 }
        }
        form.addView(btnRow)

        btnRow.addView(Button(this).apply {
            text = "🔍 Проверить связь"; setBackgroundColor(Color.parseColor("#334155")); setTextColor(Color.WHITE); textSize = 14f
            layoutParams = LinearLayout.LayoutParams(0, 104, 1f).apply { rightMargin = 10 }
            setOnClickListener {
                val raw = etServerUrl.text.toString().trim().ifEmpty { Config.DEFAULT_SERVER_URL }
                val url = if (raw.startsWith("http")) raw else "http://$raw"
                tvSetupStatus.setTextColor(Color.parseColor("#38BDF8"))
                tvSetupStatus.text = "⏳ Проверка $url/api/health ..."
                isEnabled = false
                scope.launch {
                    val ok = HttpClient.checkHealth(url)
                    withContext(Dispatchers.Main) {
                        isEnabled = true
                        if (ok) { tvSetupStatus.setTextColor(Color.parseColor("#4ADE80")); tvSetupStatus.text = "✅ Сервер доступен!" }
                        else { tvSetupStatus.setTextColor(Color.parseColor("#FBBF24")); tvSetupStatus.text = "⚠️ Нет ответа, но можно сохранить." }
                    }
                }
            }
        })

        btnRow.addView(Button(this).apply {
            text = "🚀 Сохранить и запустить"; setBackgroundColor(Color.parseColor("#2563EB")); setTextColor(Color.WHITE)
            setTypeface(null, Typeface.BOLD); textSize = 15f
            layoutParams = LinearLayout.LayoutParams(0, 104, 1.3f).apply { leftMargin = 10 }
            setOnClickListener {
                try {
                    val rawUrl = etServerUrl.text.toString().trim().ifEmpty { Config.DEFAULT_SERVER_URL }
                    val lane = (etLaneId.text.toString().trim().toIntOrNull() ?: 1).coerceIn(1, 24)
                    val tvId = etTvId.text.toString().trim().ifEmpty { "tv-$lane" }
                    Config.save(this@MainActivity, rawUrl, lane, tvId)
                    startKioskMode()
                } catch (t: Throwable) {
                    tvSetupStatus.setTextColor(Color.parseColor("#FCA5A5"))
                    tvSetupStatus.text = "❌ Ошибка: ${t.message}"
                }
            }
        })

        tvSetupStatus = TextView(this).apply {
            text = "Подсказка: 5 нажатий в левый верхний угол экрана снова откроют это меню."
            setTextColor(Color.parseColor("#94A3B8")); textSize = 13f; gravity = Gravity.CENTER; setPadding(0, 20, 0, 0)
        }
        form.addView(tvSetupStatus)
        return scroll
    }

    private fun makeLabel(text: String): TextView = TextView(this).apply {
        this.text = text; setTextColor(Color.parseColor("#CBD5E1")); textSize = 13f; setTypeface(null, Typeface.BOLD); setPadding(0, 16, 0, 6)
    }

    private fun openSetupOverlay() {
        etServerUrl.setText(Config.getServerUrl(this))
        etLaneId.setText(Config.getLaneId(this).toString())
        etTvId.setText(Config.getTvId(this))
        errorOverlay.visibility = View.GONE
        setupOverlay.visibility = View.VISIBLE
    }

    private fun startKioskMode() {
        setupOverlay.visibility = View.GONE
        errorOverlay.visibility = View.GONE
        pageHasError = false
        hideSystemUi()
        val targetUrl = buildTargetUrl()
        currentWebViewUrl = targetUrl
        try { webView?.loadUrl(targetUrl) } catch (t: Throwable) { showError("Ошибка загрузки: ${t.message}") }
        if (!heartbeatStarted) {
            heartbeatStarted = true
            uiHandler.postDelayed(autoRetryRunnable, 6000L)
            startHeartbeatLoop()
        }
    }

    private fun showError(message: String) {
        uiHandler.post {
            if (setupOverlay.visibility != View.VISIBLE) { errorText.text = message; errorOverlay.visibility = View.VISIBLE }
        }
    }

    private fun startHeartbeatLoop() {
        scope.launch {
            while (isActive) {
                try {
                    val serverUrl = Config.getServerUrl(applicationContext)
                    val laneId = Config.getLaneId(applicationContext)
                    val tvId = Config.getTvId(applicationContext)
                    val url = currentWebViewUrl ?: "$serverUrl/tv/$laneId"
                    val ua = "BoWSysKiosk/1.4 (Android ${Build.VERSION.RELEASE}; ${Build.MODEL})"
                    val res = HttpClient.sendHeartbeat(serverUrl, tvId, laneId, url, ua)
                    if (res.ok) {
                        if (res.cmd == "reload") {
                            uiHandler.post { pageHasError = false; errorOverlay.visibility = View.GONE; webView?.reload() }
                        } else if (res.cmd == "open_url" && !res.url.isNullOrBlank()) {
                            val newLane = res.lane ?: Regex("/tv/(\\d+)").find(res.url)?.groupValues?.get(1)?.toIntOrNull() ?: laneId
                            Config.save(applicationContext, serverUrl, newLane, tvId)
                            uiHandler.post { pageHasError = false; errorOverlay.visibility = View.GONE; currentWebViewUrl = res.url; webView?.loadUrl(res.url) }
                        }
                    }
                } catch (e: Throwable) { Log.w(TAG, "Heartbeat error: ${e.message}") }
                delay(10_000L)
            }
        }
    }

    private fun hideSystemUi() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                window.insetsController?.let { c ->
                    c.hide(WindowInsets.Type.systemBars())
                    c.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
                }
            } else {
                @Suppress("DEPRECATION")
                window.decorView.systemUiVisibility = (View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN)
            }
        } catch (_: Throwable) {}
    }

    override fun onResume() { super.onResume(); hideSystemUi(); try { webView?.onResume() } catch (_: Throwable) {} }
    override fun onPause() { try { webView?.onPause() } catch (_: Throwable) {}; super.onPause() }
    override fun onDestroy() { uiHandler.removeCallbacks(autoRetryRunnable); scope.cancel(); try { webView?.destroy() } catch (_: Throwable) {}; super.onDestroy() }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (setupOverlay.visibility == View.VISIBLE && Config.isConfigured(this)) startKioskMode()
        else Toast.makeText(this, "Режим киоска (5 нажатий в левый верхний угол — настройки)", Toast.LENGTH_SHORT).show()
    }
}
