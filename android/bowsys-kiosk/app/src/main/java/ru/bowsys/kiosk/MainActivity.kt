package ru.bowsys.kiosk

import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.text.Editable
import android.text.TextWatcher
import android.util.Log
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.view.inputmethod.InputMethodManager
import android.webkit.CookieManager
import android.webkit.JsPromptResult
import android.webkit.JsResult
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import android.window.OnBackInvokedCallback
import android.window.OnBackInvokedDispatcher
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.net.Inet4Address
import java.net.NetworkInterface

class MainActivity : Activity() {

    private lateinit var webViewContainer: FrameLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var setupOverlay: ScrollView
    private lateinit var setupCard: LinearLayout
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorCard: LinearLayout
    private lateinit var crashOverlay: LinearLayout
    private lateinit var etServerUrl: EditText
    private lateinit var etLaneId: EditText
    private lateinit var etTvId: EditText
    private lateinit var cbAutoStart: CheckBox
    private lateinit var tvHealthStatus: TextView
    private lateinit var tvDeviceInfo: TextView
    private lateinit var tvErrorTitle: TextView
    private lateinit var tvErrorDetails: TextView
    private lateinit var tvCountdown: TextView
    private lateinit var tvCrashLog: TextView
    private lateinit var btnCheckHealth: Button
    private lateinit var btnSaveAndRun: Button
    private lateinit var btnCancel: Button
    private lateinit var btnRetry: Button
    private lateinit var btnErrorSettings: Button
    private lateinit var btnOpenBrowser: Button
    private lateinit var btnCopyCrash: Button
    private lateinit var btnCloseCrash: Button
    private lateinit var touchTopLeft: View
    private lateinit var laneButtons: List<Button>

    private var webView: WebView? = null
    private var webViewUnavailable = false

    private val activityScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val mainHandler = Handler(Looper.getMainLooper())
    private var heartbeatJob: Job? = null
    private var reconnectJob: Job? = null
    private var healthCheckJob: Job? = null

    private var tapCount = 0
    private var lastTapTime = 0L
    private var hasPageError = false
    private var isTvIdManuallyEdited = false
    private var isUpdatingTvIdProgrammatically = false
    private var currentDisplayUrl: String? = null
    private var backInvokedCallback: OnBackInvokedCallback? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        installCrashLogger()
        super.onCreate(savedInstanceState)

        try {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } catch (_: Throwable) {
        }

        setContentView(R.layout.activity_main)
        hideSystemUI()
        registerBackCallback()

        initViews()
        applyMaxCardWidths()
        setupListeners()
        updateDeviceInfoFooter()

        val previousCrashLog = Config.getCrashLog(this)
        if (!previousCrashLog.isNullOrBlank()) {
            showCrashOverlay(previousCrashLog)
        }

        val incomingUrl = intent?.dataString ?: intent?.getStringExtra("url")
        if (!incomingUrl.isNullOrBlank()) {
            handleIncomingIntent(intent)
            startHeartbeat()
        } else if (!Config.isConfigured(this)) {
            showSettings(firstRun = true)
        } else {
            setupOverlay.visibility = View.GONE
            loadConfiguredUrl()
            startHeartbeat()
        }
    }

    private fun installCrashLogger() {
        try {
            val appCtx = applicationContext
            val previousHandler = Thread.getDefaultUncaughtExceptionHandler()
            Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
                val stackTrace = try {
                    val header =
                        "Thread: ${thread.name} | Android ${Build.VERSION.RELEASE} | ${Build.MODEL}\n\n"
                    header + Log.getStackTraceString(throwable)
                } catch (_: Throwable) {
                    throwable.toString()
                }

                Config.saveCrashLog(appCtx, stackTrace)

                if (Looper.myLooper() != Looper.getMainLooper()) {
                    mainHandler.post {
                        try {
                            if (!isFinishing && !isDestroyed) {
                                showCrashOverlay(stackTrace)
                            }
                        } catch (_: Throwable) {
                        }
                    }
                    return@setDefaultUncaughtExceptionHandler
                }

                try {
                    val relaunch = Intent(appCtx, MainActivity::class.java).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
                    }
                    appCtx.startActivity(relaunch)
                } catch (_: Throwable) {
                }

                previousHandler?.uncaughtException(thread, throwable)
            }
        } catch (_: Throwable) {
        }
    }

    private fun registerBackCallback() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            try {
                val callback = OnBackInvokedCallback { handleKioskBackAction() }
                backInvokedCallback = callback
                onBackInvokedDispatcher.registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    callback
                )
            } catch (_: Throwable) {
            }
        }
    }

    private fun hideSystemUI() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                @Suppress("DEPRECATION")
                window.setDecorFitsSystemWindows(false)
                window.insetsController?.let { controller ->
                    controller.hide(WindowInsets.Type.systemBars())
                    controller.systemBarsBehavior =
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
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
        } catch (_: Throwable) {
        }
    }

    private fun initViews() {
        webViewContainer = findViewById(R.id.webViewContainer)
        progressBar = findViewById(R.id.progressBar)
        setupOverlay = findViewById(R.id.setupOverlay)
        setupCard = findViewById(R.id.setupCard)
        errorOverlay = findViewById(R.id.errorOverlay)
        errorCard = findViewById(R.id.errorCard)
        crashOverlay = findViewById(R.id.crashOverlay)
        etServerUrl = findViewById(R.id.etServerUrl)
        etLaneId = findViewById(R.id.etLaneId)
        etTvId = findViewById(R.id.etTvId)
        cbAutoStart = findViewById(R.id.cbAutoStart)
        tvHealthStatus = findViewById(R.id.tvHealthStatus)
        tvDeviceInfo = findViewById(R.id.tvDeviceInfo)
        tvErrorTitle = findViewById(R.id.tvErrorTitle)
        tvErrorDetails = findViewById(R.id.tvErrorDetails)
        tvCountdown = findViewById(R.id.tvCountdown)
        tvCrashLog = findViewById(R.id.tvCrashLog)
        btnCheckHealth = findViewById(R.id.btnCheckHealth)
        btnSaveAndRun = findViewById(R.id.btnSaveAndRun)
        btnCancel = findViewById(R.id.btnCancel)
        btnRetry = findViewById(R.id.btnRetry)
        btnErrorSettings = findViewById(R.id.btnErrorSettings)
        btnOpenBrowser = findViewById(R.id.btnOpenBrowser)
        btnCopyCrash = findViewById(R.id.btnCopyCrash)
        btnCloseCrash = findViewById(R.id.btnCloseCrash)
        touchTopLeft = findViewById(R.id.touchTopLeft)
        laneButtons = listOf(
            findViewById(R.id.btnLane1),
            findViewById(R.id.btnLane2),
            findViewById(R.id.btnLane3),
            findViewById(R.id.btnLane4),
            findViewById(R.id.btnLane5),
            findViewById(R.id.btnLane6)
        )
    }

    private fun updateDeviceInfoFooter() {
        try {
            val ip = getLocalIpAddress() ?: "нет IP"
            val model = Build.MODEL ?: "AndroidTV"
            val androidVer = Build.VERSION.RELEASE ?: "?"
            tvDeviceInfo.text = "v${BuildConfig.VERSION_NAME} • $model (Android $androidVer) • IP: $ip"
        } catch (_: Throwable) {
        }
    }

    private fun getLocalIpAddress(): String? {
        return try {
            val interfaces = NetworkInterface.getNetworkInterfaces() ?: return null
            for (intf in interfaces) {
                if (!intf.isUp || intf.isLoopback) continue
                for (addr in intf.inetAddresses) {
                    if (!addr.isLoopbackAddress && addr is Inet4Address) {
                        return addr.hostAddress
                    }
                }
            }
            null
        } catch (_: Throwable) {
            null
        }
    }

    private fun applyMaxCardWidths() {
        try {
            val density = resources.displayMetrics.density
            val maxSetupWidthPx = (620 * density).toInt()
            val maxErrorWidthPx = (560 * density).toInt()

            setupCard.post {
                try {
                    if (setupCard.width > maxSetupWidthPx) {
                        setupCard.layoutParams =
                            (setupCard.layoutParams as FrameLayout.LayoutParams).apply {
                                width = maxSetupWidthPx
                                gravity = Gravity.CENTER
                            }
                    }
                } catch (_: Throwable) {
                }
            }
            errorCard.post {
                try {
                    if (errorCard.width > maxErrorWidthPx) {
                        errorCard.layoutParams =
                            (errorCard.layoutParams as LinearLayout.LayoutParams).apply {
                                width = maxErrorWidthPx
                                gravity = Gravity.CENTER_HORIZONTAL
                            }
                    }
                } catch (_: Throwable) {
                }
            }
        } catch (_: Throwable) {
        }
    }

    private fun fillSettingsFields() {
        try {
            val config = Config.load(this)
            val defaultTvId = "tv-${config.laneId}"

            isUpdatingTvIdProgrammatically = true
            etServerUrl.setText(config.serverUrl)
            etLaneId.setText(config.laneId.toString())
            etTvId.setText(config.tvId)
            cbAutoStart.isChecked = config.autoStart
            isUpdatingTvIdProgrammatically = false

            isTvIdManuallyEdited = config.tvId != defaultTvId
            updateLaneButtonsHighlight(config.laneId)
        } catch (_: Throwable) {
        }
    }

    private fun setupListeners() {
        laneButtons.forEachIndexed { index, button ->
            button.setOnClickListener { setQuickLane(index + 1) }
        }

        etLaneId.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                val lane = s?.toString()?.trim()?.toIntOrNull()
                updateLaneButtonsHighlight(lane ?: -1)
                if (lane != null && !isTvIdManuallyEdited) {
                    setTvIdProgrammatically("tv-$lane")
                }
            }
        })

        etTvId.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                if (isUpdatingTvIdProgrammatically) return
                val currentTvId = s?.toString()?.trim().orEmpty()
                val lane = etLaneId.text.toString().trim().toIntOrNull() ?: Config.DEFAULT_LANE_ID
                isTvIdManuallyEdited = currentTvId.isNotEmpty() && currentTvId != "tv-$lane"
            }
        })

        btnCheckHealth.setOnClickListener { checkServerHealth() }
        btnSaveAndRun.setOnClickListener { saveAndRunSettings() }
        btnCancel.setOnClickListener {
            hideKeyboard()
            if (Config.isConfigured(this)) {
                setupOverlay.visibility = View.GONE
            }
        }

        btnRetry.setOnClickListener {
            hideErrorOverlay()
            reloadCurrentOrConfiguredUrl()
        }

        btnErrorSettings.setOnClickListener {
            hideErrorOverlay()
            showSettings(firstRun = false)
        }

        btnOpenBrowser.setOnClickListener {
            openCurrentUrlInExternalBrowser()
        }

        btnCopyCrash.setOnClickListener {
            copyCrashLogToClipboard()
        }

        btnCloseCrash.setOnClickListener {
            Config.clearCrashLog(this)
            crashOverlay.visibility = View.GONE
        }

        touchTopLeft.setOnClickListener { handleTopLeftTap() }
    }

    private fun setTvIdProgrammatically(value: String) {
        isUpdatingTvIdProgrammatically = true
        etTvId.setText(value)
        isUpdatingTvIdProgrammatically = false
    }

    private fun setQuickLane(lane: Int) {
        etLaneId.setText(lane.toString())
        if (!isTvIdManuallyEdited) {
            setTvIdProgrammatically("tv-$lane")
        }
        updateLaneButtonsHighlight(lane)
    }

    private fun updateLaneButtonsHighlight(selectedLane: Int) {
        laneButtons.forEachIndexed { index, button ->
            button.isSelected = (index + 1) == selectedLane
        }
    }

    private fun handleTopLeftTap() {
        val now = System.currentTimeMillis()
        if (now - lastTapTime > TAP_WINDOW_MS) {
            tapCount = 1
        } else {
            tapCount++
        }
        lastTapTime = now

        if (tapCount >= REQUIRED_TAPS) {
            tapCount = 0
            showSettings(firstRun = false)
        }
    }

    private fun hideKeyboard() {
        try {
            val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager
            val focusView = currentFocus ?: window.decorView
            imm?.hideSoftInputFromWindow(focusView.windowToken, 0)
        } catch (_: Throwable) {
        }
    }

    private fun showCrashOverlay(stackTrace: String) {
        try {
            tvCrashLog.text = stackTrace
            crashOverlay.visibility = View.VISIBLE
            btnCloseCrash.requestFocus()
        } catch (_: Throwable) {
        }
    }

    private fun copyCrashLogToClipboard() {
        try {
            val clipboard = getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            val text = tvCrashLog.text?.toString().orEmpty()
            clipboard?.setPrimaryClip(ClipData.newPlainText("BoWSys Crash Log", text))
            Toast.makeText(this, "Лог ошибки скопирован", Toast.LENGTH_SHORT).show()
        } catch (t: Throwable) {
            Toast.makeText(
                this,
                "Не удалось скопировать: ${t.localizedMessage ?: "ошибка"}",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    private fun showSettings(firstRun: Boolean) {
        try {
            reconnectJob?.cancel()
            fillSettingsFields()
            updateDeviceInfoFooter()
            btnCancel.visibility = if (Config.isConfigured(this)) View.VISIBLE else View.GONE
            setupOverlay.visibility = View.VISIBLE
            tvHealthStatus.text = getString(R.string.status_not_checked)
            tvHealthStatus.setTextColor(Color.parseColor("#94A3B8"))
            if (firstRun) {
                etServerUrl.requestFocus()
            } else {
                btnSaveAndRun.requestFocus()
            }
        } catch (t: Throwable) {
            handleCaughtException("showSettings", t)
        }
    }

    private fun saveAndRunSettings() {
        try {
            hideKeyboard()

            val parsedLane = etLaneId.text.toString().trim().toIntOrNull()
            if (parsedLane == null || parsedLane !in Config.MIN_LANE_ID..Config.MAX_LANE_ID) {
                Toast.makeText(this, "Укажите номер дорожки от 1 до 12", Toast.LENGTH_SHORT).show()
                etLaneId.requestFocus()
                return
            }

            val saved = Config.save(
                context = this,
                serverUrl = etServerUrl.text.toString(),
                laneId = parsedLane,
                tvId = etTvId.text.toString(),
                autoStart = cbAutoStart.isChecked
            )
            etServerUrl.setText(saved.serverUrl)
            currentDisplayUrl = saved.targetUrl

            Toast.makeText(this, "Настройки сохранены", Toast.LENGTH_SHORT).show()
            setupOverlay.visibility = View.GONE
            hideErrorOverlay()

            loadUrlInWebView(saved.targetUrl)
            startHeartbeat()
        } catch (t: Throwable) {
            handleCaughtException("saveAndRunSettings", t)
        }
    }

    private fun checkServerHealth() {
        val normalizedUrl = Config.normalizeServerUrl(etServerUrl.text.toString())
        tvHealthStatus.text = "🔄 Проверка связи с $normalizedUrl..."
        tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))

        healthCheckJob?.cancel()
        healthCheckJob = activityScope.launch {
            try {
                when (val result = HttpClient.checkHealth(normalizedUrl)) {
                    is HealthResult.Ok -> {
                        tvHealthStatus.text = "✅ Сервер доступен (HTTP ${result.code})"
                        tvHealthStatus.setTextColor(Color.parseColor("#4ADE80"))
                    }
                    is HealthResult.HttpError -> {
                        tvHealthStatus.text = "⚠️ Сервер ответил с кодом HTTP ${result.code}"
                        tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))
                    }
                    is HealthResult.Failure -> {
                        tvHealthStatus.text = "⚠️ Сервер недоступен: ${result.message}"
                        tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))
                    }
                }
            } catch (t: Throwable) {
                tvHealthStatus.text =
                    "⚠️ Ошибка проверки: ${t.localizedMessage ?: t.javaClass.simpleName}"
                tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))
            }
        }
    }

    private fun ensureWebViewCreated(): WebView? {
        webView?.let { return it }

        return try {
            val created = WebView(this)
            configureWebView(created)

            webViewContainer.removeAllViews()
            webViewContainer.addView(
                created,
                FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            )
            webView = created
            webViewUnavailable = false
            created
        } catch (t: Throwable) {
            webView = null
            webViewUnavailable = true
            val stackTrace = Log.getStackTraceString(t)
            Config.saveCrashLog(this, stackTrace)
            showWebViewMissingOverlay(t)
            null
        }
    }

    private fun configureWebView(wv: WebView) {
        wv.setBackgroundColor(Color.BLACK)
        wv.isVerticalScrollBarEnabled = false
        wv.isHorizontalScrollBarEnabled = false
        wv.overScrollMode = View.OVER_SCROLL_NEVER
        wv.isLongClickable = false
        wv.isHapticFeedbackEnabled = false
        wv.setOnLongClickListener { true }

        try {
            val cookieManager = CookieManager.getInstance()
            cookieManager.setAcceptCookie(true)
            cookieManager.setAcceptThirdPartyCookies(wv, true)
        } catch (_: Throwable) {
        }

        val settings = wv.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        @Suppress("DEPRECATION")
        settings.databaseEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        settings.setSupportMultipleWindows(false)
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            try {
                settings.safeBrowsingEnabled = false
            } catch (_: Throwable) {
            }
        }
        settings.cacheMode = WebSettings.LOAD_NO_CACHE
        wv.setLayerType(View.LAYER_TYPE_HARDWARE, null)

        wv.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                try {
                    progressBar.progress = newProgress
                    progressBar.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
                } catch (_: Throwable) {
                }
            }

            override fun onJsAlert(
                view: WebView?,
                url: String?,
                message: String?,
                result: JsResult?
            ): Boolean {
                try {
                    result?.confirm()
                } catch (_: Throwable) {
                }
                return true
            }

            override fun onJsConfirm(
                view: WebView?,
                url: String?,
                message: String?,
                result: JsResult?
            ): Boolean {
                try {
                    result?.confirm()
                } catch (_: Throwable) {
                }
                return true
            }

            override fun onJsPrompt(
                view: WebView?,
                url: String?,
                message: String?,
                defaultValue: String?,
                result: JsPromptResult?
            ): Boolean {
                try {
                    result?.cancel()
                } catch (_: Throwable) {
                }
                return true
            }
        }

        wv.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                return false
            }

            @Deprecated("Deprecated in Java")
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                return false
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                super.onPageStarted(view, url, favicon)
                hasPageError = false
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    hasPageError = true
                    val desc = error?.description?.toString().orEmpty().ifBlank { "нет ответа" }
                    showErrorOverlay("Ошибка загрузки табло: $desc")
                }
            }

            @Suppress("DEPRECATION")
            override fun onReceivedError(
                view: WebView?,
                errorCode: Int,
                description: String?,
                failingUrl: String?
            ) {
                super.onReceivedError(view, errorCode, description, failingUrl)
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
                    hasPageError = true
                    showErrorOverlay("Ошибка загрузки ($errorCode): ${description ?: "нет ответа"}")
                }
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                super.onReceivedHttpError(view, request, errorResponse)
                val statusCode = errorResponse?.statusCode ?: 0
                if (request?.isForMainFrame == true && statusCode >= 400) {
                    hasPageError = true
                    showErrorOverlay("Сервер вернул ошибку HTTP $statusCode")
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                progressBar.visibility = View.GONE
                if (!hasPageError) {
                    hideErrorOverlay()
                }
            }

            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                destroyWebViewInstance()
                showErrorOverlay("Перезапуск WebView после сбоя рендеринга...")
                return true
            }
        }
    }

    private fun destroyWebViewInstance() {
        try {
            webView?.let { wv ->
                wv.stopLoading()
                (wv.parent as? ViewGroup)?.removeView(wv)
                wv.destroy()
            }
        } catch (_: Throwable) {
        } finally {
            webView = null
        }
    }

    private fun loadConfiguredUrl() {
        val target = Config.load(this).targetUrl
        currentDisplayUrl = target
        loadUrlInWebView(target)
    }

    private fun reloadCurrentOrConfiguredUrl() {
        val target = currentDisplayUrl ?: Config.load(this).targetUrl
        loadUrlInWebView(target)
    }

    private fun loadUrlInWebView(url: String) {
        try {
            hasPageError = false
            currentDisplayUrl = url
            val wv = ensureWebViewCreated() ?: return
            wv.loadUrl(url)
        } catch (t: Throwable) {
            showErrorOverlay("Не удалось открыть URL: ${t.localizedMessage ?: url}")
        }
    }

    private fun reloadWebView() {
        try {
            hideErrorOverlay()
            hasPageError = false
            val wv = webView
            if (wv != null) {
                wv.reload()
            } else {
                reloadCurrentOrConfiguredUrl()
            }
        } catch (_: Throwable) {
            reloadCurrentOrConfiguredUrl()
        }
    }

    private fun showWebViewMissingOverlay(t: Throwable) {
        reconnectJob?.cancel()
        progressBar.visibility = View.GONE
        tvErrorTitle.text = "Android System WebView недоступен"
        tvErrorDetails.text =
            "На приставке отсутствует или отключён системный компонент Android System WebView.\n\nДетали: ${t.localizedMessage ?: t.javaClass.simpleName}"
        btnOpenBrowser.visibility = View.VISIBLE
        tvCountdown.text = "Установите/включите Android System WebView или откройте табло в браузере"
        errorOverlay.visibility = View.VISIBLE
        btnOpenBrowser.requestFocus()
    }

    private fun openCurrentUrlInExternalBrowser() {
        try {
            val target = currentDisplayUrl ?: Config.load(this).targetUrl
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(target)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(intent)
        } catch (t: Throwable) {
            Toast.makeText(
                this,
                "На устройстве не найден браузер: ${t.localizedMessage ?: "ошибка"}",
                Toast.LENGTH_LONG
            ).show()
        }
    }

    private fun showErrorOverlay(message: String) {
        if (setupOverlay.visibility == View.VISIBLE) return
        progressBar.visibility = View.GONE
        tvErrorTitle.text = getString(R.string.error_title)
        tvErrorDetails.text = message
        btnOpenBrowser.visibility = if (webViewUnavailable) View.VISIBLE else View.GONE
        errorOverlay.visibility = View.VISIBLE
        btnRetry.requestFocus()
        startReconnectCountdown()
    }

    private fun hideErrorOverlay() {
        errorOverlay.visibility = View.GONE
        btnOpenBrowser.visibility = View.GONE
        reconnectJob?.cancel()
    }

    private fun startReconnectCountdown() {
        reconnectJob?.cancel()
        reconnectJob = activityScope.launch {
            for (i in RECONNECT_SECONDS downTo 1) {
                tvCountdown.text = "Автопереподключение через $i сек..."
                delay(1000L)
            }
            if (errorOverlay.visibility == View.VISIBLE && setupOverlay.visibility != View.VISIBLE) {
                tvCountdown.text = "🔄 Переподключение..."
                reloadCurrentOrConfiguredUrl()
            }
        }
    }

    private fun startHeartbeat() {
        heartbeatJob?.cancel()
        heartbeatJob = activityScope.launch {
            delay(INITIAL_HEARTBEAT_DELAY_MS)
            while (isActive) {
                try {
                    val config = Config.load(this@MainActivity)
                    if (Config.isConfigured(this@MainActivity)) {
                        val command = HttpClient.sendHeartbeat(config)
                        if (command != null) {
                            handleRemoteCommand(command)
                        }
                    }
                } catch (_: Throwable) {
                }
                delay(HEARTBEAT_INTERVAL_MS)
            }
        }
    }

    private fun handleRemoteCommand(command: RemoteCommand) {
        try {
            when (command) {
                is RemoteCommand.Reload -> {
                    reloadWebView()
                }
                is RemoteCommand.OpenUrl -> {
                    if (command.lane != null) {
                        Config.updateLane(this, command.lane)
                    }
                    val config = Config.load(this)
                    val target = Config.resolveWebUrl(config.serverUrl, command.url)
                    hideErrorOverlay()
                    loadUrlInWebView(target)
                }
            }
        } catch (t: Throwable) {
            handleCaughtException("handleRemoteCommand", t)
        }
    }

    private fun handleCaughtException(stage: String, t: Throwable) {
        val stackTrace = "Stage: $stage\n\n${Log.getStackTraceString(t)}"
        Config.saveCrashLog(this, stackTrace)
        showCrashOverlay(stackTrace)
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_MENU || keyCode == KeyEvent.KEYCODE_SETTINGS) {
            if (setupOverlay.visibility != View.VISIBLE) {
                showSettings(firstRun = false)
                return true
            }
        }
        return super.onKeyDown(keyCode, event)
    }

    private fun handleKioskBackAction() {
        if (crashOverlay.visibility == View.VISIBLE) {
            Config.clearCrashLog(this)
            crashOverlay.visibility = View.GONE
            return
        }
        if (setupOverlay.visibility == View.VISIBLE) {
            if (Config.isConfigured(this)) {
                setupOverlay.visibility = View.GONE
            } else {
                Toast.makeText(
                    this,
                    "Пожалуйста, настройте адрес сервера для продолжения",
                    Toast.LENGTH_SHORT
                ).show()
            }
        } else {
            Toast.makeText(
                this,
                "Для вызова настроек нажмите 5 раз в левый верхний угол экрана",
                Toast.LENGTH_SHORT
            ).show()
        }
    }

    @Deprecated("Deprecated in Java")
    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        handleKioskBackAction()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            hideSystemUI()
        }
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        try {
            val rawUrl = intent?.dataString?.trim()
                ?: intent?.getStringExtra("url")?.trim()
                ?: return
            if (rawUrl.isEmpty()) return
            val laneMatch = Regex("/tv/(\\d+)").find(rawUrl)
            val laneNum = laneMatch?.groupValues?.getOrNull(1)?.toIntOrNull()
            if (laneNum != null) {
                Config.updateLane(this, laneNum)
            }
            val uri = Uri.parse(rawUrl)
            if (uri.scheme != null && uri.host != null) {
                val base = "${uri.scheme}://${uri.host}${if (uri.port != -1) ":${uri.port}" else ""}"
                val cfg = Config.load(this)
                Config.save(this, base, laneNum ?: cfg.laneId, cfg.tvId, cfg.autoStart)
            }
            setupOverlay.visibility = View.GONE
            hideErrorOverlay()
            loadUrlInWebView(rawUrl)
        } catch (_: Throwable) {
        }
    }

    override fun onResume() {
        super.onResume()
        hideSystemUI()
    }

    override fun onDestroy() {
        super.onDestroy()
        heartbeatJob?.cancel()
        reconnectJob?.cancel()
        healthCheckJob?.cancel()
        activityScope.cancel()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            try {
                backInvokedCallback?.let {
                    onBackInvokedDispatcher.unregisterOnBackInvokedCallback(it)
                }
            } catch (_: Throwable) {
            }
        }
        destroyWebViewInstance()
    }

    companion object {
        private const val INITIAL_HEARTBEAT_DELAY_MS = 3_000L
        private const val HEARTBEAT_INTERVAL_MS = 10_000L
        private const val RECONNECT_SECONDS = 6
        private const val TAP_WINDOW_MS = 1_500L
        private const val REQUIRED_TAPS = 5
    }
}
