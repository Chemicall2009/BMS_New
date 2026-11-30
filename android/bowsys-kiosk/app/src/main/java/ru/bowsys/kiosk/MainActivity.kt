package ru.bowsys.kiosk

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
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
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import kotlinx.coroutines.*

class MainActivity : Activity() {

    companion object {
        var currentWebViewUrl: String? = null
        private const val TAG = "BoWSysKiosk"
    }

    private var webView: WebView? = null
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorText: TextView
    private val uiHandler = Handler(Looper.getMainLooper())
    private val activityScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var cornerTapCount = 0
    private var lastCornerTapMs = 0L
    private var pageHasError = false

    private val autoRetryRunnable = object : Runnable {
        override fun run() {
            if (pageHasError) {
                val url = currentWebViewUrl ?: buildTargetUrl()
                Log.i(TAG, "Auto-retrying WebView load: $url")
                webView?.loadUrl(url)
            }
            uiHandler.postDelayed(this, 6000L)
        }
    }

    private fun buildTargetUrl(): String {
        val serverUrl = Config.getServerUrl(this)
        val laneId = Config.getLaneId(this)
        return "$serverUrl/tv/$laneId"
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (!Config.isConfigured(this)) {
            openSetup()
            return
        }

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
        }

        try {
            val wv = WebView(this).apply {
                setBackgroundColor(Color.BLACK)
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    databaseEnabled = true
                    mediaPlaybackRequiresUserGesture = false
                    loadsImagesAutomatically = true
                    useWideViewPort = true
                    loadWithOverviewMode = true
                    cacheMode = WebSettings.LOAD_DEFAULT
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        safeBrowsingEnabled = false
                    }
                }
                webChromeClient = WebChromeClient()
                webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView?, url: String?) {
                        super.onPageFinished(view, url)
                        if (url != null && !url.startsWith("about:blank")) {
                            currentWebViewUrl = url
                        }
                        if (!pageHasError) {
                            errorOverlay.visibility = View.GONE
                        }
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
            root.addView(wv, FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            ))
        } catch (e: Exception) {
            Log.e(TAG, "WebView init error", e)
            val fallback = TextView(this).apply {
                text = "Ошибка инициализации WebView: ${e.message}"
                setTextColor(Color.WHITE)
                gravity = Gravity.CENTER
            }
            root.addView(fallback)
        }

        // Оверлей ошибки
        errorOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.parseColor("#E6090D16"))
            setPadding(48, 48, 48, 48)
            visibility = View.GONE
        }
        errorText = TextView(this).apply {
            text = "Подключение к серверу..."
            setTextColor(Color.WHITE)
            textSize = 20f
            gravity = Gravity.CENTER
            setPadding(0, 0, 0, 28)
        }
        errorOverlay.addView(errorText)

        val errBtnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
        }
        val btnRetry = Button(this).apply {
            text = "🔄 Повторить сейчас"
            setBackgroundColor(Color.parseColor("#2563EB"))
            setTextColor(Color.WHITE)
            setPadding(32, 16, 32, 16)
            setOnClickListener {
                pageHasError = false
                errorOverlay.visibility = View.GONE
                webView?.loadUrl(currentWebViewUrl ?: buildTargetUrl())
            }
        }
        val btnCfg = Button(this).apply {
            text = "⚙️ Настройки"
            setBackgroundColor(Color.parseColor("#334155"))
            setTextColor(Color.WHITE)
            setPadding(32, 16, 32, 16)
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { leftMargin = 20 }
            setOnClickListener { openSetup() }
        }
        errBtnRow.addView(btnRetry)
        errBtnRow.addView(btnCfg)
        errorOverlay.addView(errBtnRow)
        root.addView(errorOverlay)

        // Секретная зона: 5 тапов в левый верхний угол
        val secretHotspot = View(this).apply {
            setBackgroundColor(Color.TRANSPARENT)
            setOnClickListener {
                val now = System.currentTimeMillis()
                if (now - lastCornerTapMs > 2500L) {
                    cornerTapCount = 0
                }
                lastCornerTapMs = now
                cornerTapCount++
                if (cornerTapCount >= 5) {
                    cornerTapCount = 0
                    openSetup()
                }
            }
        }
        root.addView(secretHotspot, FrameLayout.LayoutParams(140, 140, Gravity.TOP or Gravity.START))

        setContentView(root)
        hideSystemUi()

        val targetUrl = buildTargetUrl()
        currentWebViewUrl = targetUrl
        pageHasError = false
        webView?.loadUrl(targetUrl)
        uiHandler.postDelayed(autoRetryRunnable, 6000L)
        startHeartbeatLoop()
    }

    private fun showError(message: String) {
        uiHandler.post {
            errorText.text = message
            errorOverlay.visibility = View.VISIBLE
        }
    }

    private fun startHeartbeatLoop() {
        activityScope.launch {
            while (isActive) {
                try {
                    val serverUrl = Config.getServerUrl(applicationContext)
                    val laneId = Config.getLaneId(applicationContext)
                    val tvId = Config.getTvId(applicationContext)
                    val url = currentWebViewUrl ?: "$serverUrl/tv/$laneId"
                    val ua = "BoWSysKiosk/1.2 (Android ${Build.VERSION.RELEASE}; ${Build.MODEL})"
                    val res = HttpClient.sendHeartbeat(serverUrl, tvId, laneId, url, ua)
                    if (res.ok) {
                        if (res.cmd == "reload") {
                            uiHandler.post {
                                pageHasError = false
                                errorOverlay.visibility = View.GONE
                                webView?.reload()
                            }
                        } else if (res.cmd == "open_url" && !res.url.isNullOrBlank()) {
                            val newLane = res.lane ?: Regex("/tv/(\\d+)").find(res.url)?.groupValues?.get(1)?.toIntOrNull() ?: laneId
                            Config.save(applicationContext, serverUrl, newLane, tvId)
                            uiHandler.post {
                                pageHasError = false
                                errorOverlay.visibility = View.GONE
                                currentWebViewUrl = res.url
                                webView?.loadUrl(res.url)
                            }
                        }
                    }
                } catch (e: Exception) {
                    Log.w(TAG, "Heartbeat tick error: ${e.message}")
                }
                delay(10_000L)
            }
        }
    }

    private fun openSetup() {
        val i = Intent(this, SetupActivity::class.java).apply {
            putExtra("reconfigure", true)
        }
        startActivity(i)
        finish()
    }

    private fun hideSystemUi() {
        try {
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
        } catch (_: Exception) {}
    }

    override fun onResume() {
        super.onResume()
        hideSystemUi()
        webView?.onResume()
    }

    override fun onPause() {
        webView?.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        uiHandler.removeCallbacks(autoRetryRunnable)
        activityScope.cancel()
        try { webView?.destroy() } catch (_: Exception) {}
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        Toast.makeText(this, "Режим киоска (5 нажатий в левый верхний угол — настройки)", Toast.LENGTH_SHORT).show()
    }
}
