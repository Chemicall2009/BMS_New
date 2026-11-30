package ru.bowsys.kiosk

import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.text.Editable
import android.text.TextWatcher
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.RenderProcessGoneDetail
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
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private lateinit var setupOverlay: ScrollView
    private lateinit var setupCard: LinearLayout
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorCard: LinearLayout
    private lateinit var etServerUrl: EditText
    private lateinit var etLaneId: EditText
    private lateinit var etTvId: EditText
    private lateinit var cbAutoStart: CheckBox
    private lateinit var tvHealthStatus: TextView
    private lateinit var tvErrorDetails: TextView
    private lateinit var tvCountdown: TextView
    private lateinit var btnCheckHealth: Button
    private lateinit var btnSaveAndRun: Button
    private lateinit var btnRetry: Button
    private lateinit var btnErrorSettings: Button
    private lateinit var touchTopLeft: View
    private lateinit var laneButtons: List<Button>

    private val activityScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private var heartbeatJob: Job? = null
    private var reconnectJob: Job? = null
    private var healthCheckJob: Job? = null

    private var tapCount = 0
    private var lastTapTime = 0L
    private var hasPageError = false
    private var isTvIdManuallyEdited = false
    private var isUpdatingTvIdProgrammatically = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        setContentView(R.layout.activity_main)
        hideSystemUI()

        initViews()
        applyMaxCardWidths()
        setupListeners()
        setupWebView()

        if (!Config.isConfigured(this)) {
            showSettings(firstRun = true)
        } else {
            setupOverlay.visibility = View.GONE
            loadConfiguredUrl()
            startHeartbeat()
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
        webView = findViewById(R.id.webView)
        setupOverlay = findViewById(R.id.setupOverlay)
        setupCard = findViewById(R.id.setupCard)
        errorOverlay = findViewById(R.id.errorOverlay)
        errorCard = findViewById(R.id.errorCard)
        etServerUrl = findViewById(R.id.etServerUrl)
        etLaneId = findViewById(R.id.etLaneId)
        etTvId = findViewById(R.id.etTvId)
        cbAutoStart = findViewById(R.id.cbAutoStart)
        tvHealthStatus = findViewById(R.id.tvHealthStatus)
        tvErrorDetails = findViewById(R.id.tvErrorDetails)
        tvCountdown = findViewById(R.id.tvCountdown)
        btnCheckHealth = findViewById(R.id.btnCheckHealth)
        btnSaveAndRun = findViewById(R.id.btnSaveAndRun)
        btnRetry = findViewById(R.id.btnRetry)
        btnErrorSettings = findViewById(R.id.btnErrorSettings)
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

    private fun applyMaxCardWidths() {
        val density = resources.displayMetrics.density
        val maxSetupWidthPx = (620 * density).toInt()
        val maxErrorWidthPx = (560 * density).toInt()

        setupCard.post {
            if (setupCard.width > maxSetupWidthPx) {
                setupCard.layoutParams = (setupCard.layoutParams as? FrameLayout.LayoutParams)?.apply {
                    width = maxSetupWidthPx
                    gravity = Gravity.CENTER
                }
            }
        }
        errorCard.post {
            if (errorCard.width > maxErrorWidthPx) {
                errorCard.layoutParams = (errorCard.layoutParams as? LinearLayout.LayoutParams)?.apply {
                    width = maxErrorWidthPx
                    gravity = Gravity.CENTER_HORIZONTAL
                }
            }
        }
    }

    private fun fillSettingsFields() {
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

        btnRetry.setOnClickListener {
            hideErrorOverlay()
            loadConfiguredUrl()
        }

        btnErrorSettings.setOnClickListener {
            hideErrorOverlay()
            showSettings(firstRun = false)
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

    private fun showSettings(firstRun: Boolean) {
        reconnectJob?.cancel()
        fillSettingsFields()
        setupOverlay.visibility = View.VISIBLE
        tvHealthStatus.text = getString(R.string.status_not_checked)
        tvHealthStatus.setTextColor(Color.parseColor("#94A3B8"))
        if (firstRun) {
            etServerUrl.requestFocus()
        } else {
            btnSaveAndRun.requestFocus()
        }
    }

    private fun saveAndRunSettings() {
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

        Toast.makeText(this, "Настройки сохранены", Toast.LENGTH_SHORT).show()
        setupOverlay.visibility = View.GONE
        hideErrorOverlay()

        loadUrlInWebView(saved.targetUrl)
        startHeartbeat()
    }

    private fun checkServerHealth() {
        val normalizedUrl = Config.normalizeServerUrl(etServerUrl.text.toString())
        tvHealthStatus.text = "🔄 Проверка связи с $normalizedUrl..."
        tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))

        healthCheckJob?.cancel()
        healthCheckJob = activityScope.launch {
            val result = withContext(Dispatchers.IO) { HttpClient.checkHealth(normalizedUrl) }
            when (result) {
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
        }
    }

    private fun setupWebView() {
        try {
            webView.setBackgroundColor(Color.BLACK)
            val settings = webView.settings
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            @Suppress("DEPRECATION")
            settings.databaseEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                settings.safeBrowsingEnabled = false
            }
            settings.cacheMode = WebSettings.LOAD_DEFAULT

            webView.webViewClient = object : WebViewClient() {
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
                    if (!hasPageError) {
                        hideErrorOverlay()
                    }
                }

                override fun onRenderProcessGone(
                    view: WebView?,
                    detail: RenderProcessGoneDetail?
                ): Boolean {
                    showErrorOverlay("Перезапуск WebView после сбоя рендеринга...")
                    return true
                }
            }
        } catch (e: Throwable) {
            showErrorOverlay("Ошибка инициализации WebView: ${e.localizedMessage ?: "неизвестно"}")
        }
    }

    private fun loadConfiguredUrl() {
        val config = Config.load(this)
        loadUrlInWebView(config.targetUrl)
    }

    private fun loadUrlInWebView(url: String) {
        try {
            hasPageError = false
            webView.loadUrl(url)
        } catch (e: Throwable) {
            showErrorOverlay("Не удалось открыть URL: ${e.localizedMessage ?: url}")
        }
    }

    private fun reloadWebView() {
        try {
            hideErrorOverlay()
            hasPageError = false
            webView.reload()
        } catch (_: Throwable) {
            loadConfiguredUrl()
        }
    }

    private fun showErrorOverlay(message: String) {
        if (setupOverlay.visibility == View.VISIBLE) return
        tvErrorDetails.text = message
        errorOverlay.visibility = View.VISIBLE
        btnRetry.requestFocus()
        startReconnectCountdown()
    }

    private fun hideErrorOverlay() {
        errorOverlay.visibility = View.GONE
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
                loadConfiguredUrl()
            }
        }
    }

    private fun startHeartbeat() {
        heartbeatJob?.cancel()
        heartbeatJob = activityScope.launch {
            while (isActive) {
                val config = Config.load(this@MainActivity)
                if (Config.isConfigured(this@MainActivity)) {
                    val command = withContext(Dispatchers.IO) { HttpClient.sendHeartbeat(config) }
                    if (command != null) {
                        handleRemoteCommand(command)
                    }
                }
                delay(HEARTBEAT_INTERVAL_MS)
            }
        }
    }

    private fun handleRemoteCommand(command: RemoteCommand) {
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

    @Deprecated("Deprecated in Java")
    @Suppress("DEPRECATION")
    override fun onBackPressed() {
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

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            hideSystemUI()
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
        try {
            webView.stopLoading()
            webView.destroy()
        } catch (_: Throwable) {
        }
    }

    companion object {
        private const val HEARTBEAT_INTERVAL_MS = 10_000L
        private const val RECONNECT_SECONDS = 6
        private const val TAP_WINDOW_MS = 1_500L
        private const val REQUIRED_TAPS = 5
    }
}
