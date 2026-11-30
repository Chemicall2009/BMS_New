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
import android.app.Activity

class MainActivity : Activity() {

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
        try { KioskController.startLockTaskIfOwner(this) } catch (e: Exception) { Log.w(TAG, "LockTask skip: ${e.message}") }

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
        try {
            val serviceIntent = Intent(this, HeartbeatService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                startForegroundService(serviceIntent)
            } else {
                startService(serviceIntent)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start HeartbeatService: ${e.message}")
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
