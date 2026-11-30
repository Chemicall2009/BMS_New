package ru.bowsys.kiosk

import android.app.Activity
import android.content.Context
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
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
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

class MainActivity : Activity() {

    private lateinit var prefs: SharedPreferences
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

    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(5, TimeUnit.SECONDS)
        .readTimeout(5, TimeUnit.SECONDS)
        .writeTimeout(5, TimeUnit.SECONDS)
        .build()

    private val activityScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var heartbeatJob: Job? = null
    private var reconnectJob: Job? = null
    private val mainHandler = Handler(Looper.getMainLooper())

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

        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

        initViews()
        applyMaxCardWidths()
        setupListeners()
        setupWebView()

        val savedUrl = prefs.getString(KEY_SERVER_URL, "") ?: ""
        if (savedUrl.isBlank()) {
            showSettings(firstRun = true)
        } else {
            setupOverlay.visibility = View.GONE
            loadLaneUrl()
            startHeartbeat()
        }
    }

    private fun hideSystemUI() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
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
                setupCard.layoutParams = (setupCard.layoutParams as FrameLayout.LayoutParams).apply {
                    width = maxSetupWidthPx
                    gravity = Gravity.CENTER
                }
            }
        }
        errorCard.post {
            if (errorCard.width > maxErrorWidthPx) {
                errorCard.layoutParams = (errorCard.layoutParams as LinearLayout.LayoutParams).apply {
                    width = maxErrorWidthPx
                    gravity = Gravity.CENTER_HORIZONTAL
                }
            }
        }
    }

    private fun fillSettingsFields() {
        val url = prefs.getString(KEY_SERVER_URL, DEFAULT_SERVER_URL) ?: DEFAULT_SERVER_URL
        val lane = prefs.getInt(KEY_LANE_ID, 1).coerceIn(1, 12)
        val defaultTvId = "tv-$lane"
        val tvId = prefs.getString(KEY_TV_ID, defaultTvId) ?: defaultTvId
        val autoStart = prefs.getBoolean(KEY_AUTO_START, true)

        isUpdatingTvIdProgrammatically = true
        etServerUrl.setText(url)
        etLaneId.setText(lane.toString())
        etTvId.setText(tvId)
        cbAutoStart.isChecked = autoStart
        isUpdatingTvIdProgrammatically = false

        isTvIdManuallyEdited = tvId != defaultTvId
        updateLaneButtonsHighlight(lane)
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
                val lane = etLaneId.text.toString().trim().toIntOrNull() ?: 1
                isTvIdManuallyEdited = currentTvId.isNotEmpty() && currentTvId != "tv-$lane"
            }
        })

        btnCheckHealth.setOnClickListener { checkServerHealth() }
        btnSaveAndRun.setOnClickListener { saveAndRunSettings() }

        btnRetry.setOnClickListener {
            hideErrorOverlay()
            loadLaneUrl()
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
        val normalizedUrl = normalizeServerUrl(etServerUrl.text.toString())
        etServerUrl.setText(normalizedUrl)

        val parsedLane = etLaneId.text.toString().trim().toIntOrNull()
        if (parsedLane == null || parsedLane !in 1..12) {
            Toast.makeText(this, "Укажите номер дорожки от 1 до 12", Toast.LENGTH_SHORT).show()
            etLaneId.requestFocus()
            return
        }

        val tvId = etTvId.text.toString().trim().ifEmpty { "tv-$parsedLane" }
        val autoStart = cbAutoStart.isChecked

        prefs.edit()
            .putString(KEY_SERVER_URL, normalizedUrl)
            .putInt(KEY_LANE_ID, parsedLane)
            .putString(KEY_TV_ID, tvId)
            .putBoolean(KEY_AUTO_START, autoStart)
            .commit()

        Toast.makeText(this, "Настройки сохранены", Toast.LENGTH_SHORT).show()
        setupOverlay.visibility = View.GONE
        hideErrorOverlay()

        loadLaneUrl()
        startHeartbeat()
    }

    private fun checkServerHealth() {
        val normalizedUrl = normalizeServerUrl(etServerUrl.text.toString())
        val healthUrl = "$normalizedUrl/api/health"

        tvHealthStatus.text = "🔄 Проверка связи с $normalizedUrl..."
        tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))

        activityScope.launch {
            try {
                val request = Request.Builder().url(healthUrl).get().build()
                httpClient.newCall(request).execute().use { response ->
                    val code = response.code
                    mainHandler.post {
                        if (code in 200..299) {
                            tvHealthStatus.text = "✅ Сервер доступен (HTTP $code)"
                            tvHealthStatus.setTextColor(Color.parseColor("#4ADE80"))
                        } else {
                            tvHealthStatus.text = "⚠️ Сервер ответил с кодом HTTP $code"
                            tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))
                        }
                    }
                }
            } catch (e: Exception) {
                mainHandler.post {
                    tvHealthStatus.text =
                        "⚠️ Сервер недоступен: ${e.localizedMessage ?: "нет ответа"}"
                    tvHealthStatus.setTextColor(Color.parseColor("#FBBF24"))
                }
            }
        }
    }

    private fun setupWebView() {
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
    }

    private fun loadLaneUrl() {
        val serverUrl = prefs.getString(KEY_SERVER_URL, DEFAULT_SERVER_URL) ?: DEFAULT_SERVER_URL
        val laneId = prefs.getInt(KEY_LANE_ID, 1).coerceIn(1, 12)
        val targetUrl = "$serverUrl/tv/$laneId"
        hasPageError = false
        webView.loadUrl(targetUrl)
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
                mainHandler.post {
                    tvCountdown.text = "Автопереподключение через $i сек..."
                }
                delay(1000L)
            }
            mainHandler.post {
                if (errorOverlay.visibility == View.VISIBLE && setupOverlay.visibility != View.VISIBLE) {
                    tvCountdown.text = "🔄 Переподключение..."
                    loadLaneUrl()
                }
            }
        }
    }

    private fun startHeartbeat() {
        heartbeatJob?.cancel()
        heartbeatJob = activityScope.launch {
            while (isActive) {
                sendHeartbeat()
                delay(HEARTBEAT_INTERVAL_MS)
            }
        }
    }

    private fun sendHeartbeat() {
        val serverUrl = prefs.getString(KEY_SERVER_URL, "") ?: ""
        if (serverUrl.isBlank()) return

        val laneId = prefs.getInt(KEY_LANE_ID, 1).coerceIn(1, 12)
        val tvId = prefs.getString(KEY_TV_ID, "tv-$laneId") ?: "tv-$laneId"
        val fullUrl = "$serverUrl/tv/$laneId"
        val heartbeatUrl = "$serverUrl/api/android-tv/heartbeat"

        try {
            val json = JSONObject().apply {
                put("tv_id", tvId)
                put("lane_id", laneId)
                put("url", fullUrl)
                put("ua", "BoWSysKiosk/1.4 (Android ${Build.VERSION.RELEASE}; ${Build.MODEL})")
                put("model", Build.MODEL)
                put("android", Build.VERSION.RELEASE)
            }

            val body = json.toString().toRequestBody(JSON_MEDIA_TYPE)
            val request = Request.Builder().url(heartbeatUrl).post(body).build()

            httpClient.newCall(request).execute().use { response ->
                if (response.isSuccessful) {
                    val respBody = response.body?.string()
                    if (!respBody.isNullOrBlank()) {
                        try {
                            val respJson = JSONObject(respBody)
                            if (respJson.has("command") && !respJson.isNull("command")) {
                                val cmd = respJson.optString("command", "")
                                if (cmd.isNotBlank()) {
                                    handleRemoteCommand(cmd, respJson)
                                }
                            }
                        } catch (_: Exception) {
                        }
                    }
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun handleRemoteCommand(command: String, data: JSONObject) {
        mainHandler.post {
            when (command) {
                "reload", "refresh" -> {
                    hideErrorOverlay()
                    loadLaneUrl()
                }
                "reboot" -> {
                    Toast.makeText(
                        this,
                        "Получена команда перезагрузки приставки",
                        Toast.LENGTH_LONG
                    ).show()
                }
                "update_url" -> {
                    val rawNewUrl = data.optString("new_url", data.optString("url", ""))
                    if (rawNewUrl.isNotBlank()) {
                        val normalized = normalizeServerUrl(rawNewUrl)
                        prefs.edit().putString(KEY_SERVER_URL, normalized).commit()
                        hideErrorOverlay()
                        loadLaneUrl()
                    }
                }
                "switch_lane" -> {
                    val newLane = data.optInt("lane_id", -1)
                    if (newLane in 1..12) {
                        prefs.edit().putInt(KEY_LANE_ID, newLane).commit()
                        hideErrorOverlay()
                        loadLaneUrl()
                    }
                }
                "open_settings" -> showSettings(firstRun = false)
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
            val savedUrl = prefs.getString(KEY_SERVER_URL, "") ?: ""
            if (savedUrl.isNotBlank()) {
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
        activityScope.cancel()
        webView.stopLoading()
        webView.destroy()
    }

    companion object {
        const val PREFS_NAME = "bowsys_kiosk_prefs"
        const val KEY_SERVER_URL = "server_url"
        const val KEY_LANE_ID = "lane_id"
        const val KEY_TV_ID = "tv_id"
        const val KEY_AUTO_START = "auto_start"
        const val DEFAULT_SERVER_URL = "http://192.168.2.134:3000"

        private const val HEARTBEAT_INTERVAL_MS = 10_000L
        private const val RECONNECT_SECONDS = 6
        private const val TAP_WINDOW_MS = 1_500L
        private const val REQUIRED_TAPS = 5
        private val JSON_MEDIA_TYPE = "application/json; charset=utf-8".toMediaType()

        fun normalizeServerUrl(input: String): String {
            var raw = input.trim()
            if (raw.isEmpty()) {
                raw = DEFAULT_SERVER_URL
            }
            if (!raw.startsWith("http://") && !raw.startsWith("https://")) {
                raw = "http://$raw"
            }
            return raw.trimEnd('/')
        }
    }
}
