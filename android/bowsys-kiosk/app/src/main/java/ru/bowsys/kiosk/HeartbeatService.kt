package ru.bowsys.kiosk

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.util.Log
import androidx.core.app.NotificationCompat
import kotlinx.coroutines.*

class HeartbeatService : Service() {
    private val TAG = "BoWSysKiosk"
    private val serviceJob = SupervisorJob()
    private val serviceScope = CoroutineScope(Dispatchers.IO + serviceJob)

    companion object {
        const val ACTION_RELOAD_WEBVIEW = "ru.bowsys.kiosk.ACTION_RELOAD_WEBVIEW"
        const val ACTION_OPEN_URL = "ru.bowsys.kiosk.ACTION_OPEN_URL"
        const val EXTRA_URL = "extra_url"
        private const val NOTIFICATION_ID = 1001
        private const val CHANNEL_ID = "bowsys_heartbeat_channel"
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(NOTIFICATION_ID, buildNotification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
            } else {
                startForeground(NOTIFICATION_ID, buildNotification())
            }
        } catch (e: Exception) {
            Log.e(TAG, "startForeground failed: ${e.message}")
        }
        startHeartbeatLoop()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int = START_STICKY
    override fun onBind(intent: Intent?): IBinder? = null

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(CHANNEL_ID, "BoWSys Heartbeat", NotificationManager.IMPORTANCE_LOW).apply {
                description = "Keeps kiosk online"
            }
            getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(): Notification =
        NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("BoWSys Kiosk")
            .setContentText("Heartbeat active")
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()

    private fun startHeartbeatLoop() {
        serviceScope.launch {
            var consecutiveFailures = 0
            while (isActive) {
                try {
                    val serverUrl = Config.getServerUrl(applicationContext)
                    val laneId = Config.getLaneId(applicationContext)
                    val tvId = Config.getTvId(applicationContext)
                    val url = MainActivity.currentWebViewUrl ?: "$serverUrl/tv/$laneId"
                    val ua = "BoWSysKiosk/1.1 (Android ${Build.VERSION.RELEASE}; ${Build.MODEL})"
                    val res = HttpClient.sendHeartbeat(serverUrl, tvId, laneId, url, ua)
                    if (res.ok) {
                        consecutiveFailures = 0
                        when (res.cmd) {
                            "reload" -> sendBroadcast(Intent(ACTION_RELOAD_WEBVIEW))
                            "open_url" -> {
                                val newUrl = res.url
                                if (!newUrl.isNullOrBlank()) {
                                    val newLane = res.lane
                                        ?: Regex("/tv/(\\d+)").find(newUrl)?.groupValues?.get(1)?.toIntOrNull()
                                        ?: laneId
                                    Config.save(applicationContext, serverUrl, newLane, tvId)
                                    sendBroadcast(Intent(ACTION_OPEN_URL).apply { putExtra(EXTRA_URL, newUrl) })
                                }
                            }
                        }
                    } else {
                        consecutiveFailures++
                        if (consecutiveFailures >= 10) {
                            sendBroadcast(Intent(ACTION_RELOAD_WEBVIEW))
                            consecutiveFailures = 0
                        }
                    }
                } catch (e: Exception) {
                    consecutiveFailures++
                    Log.e(TAG, "Heartbeat loop: ${e.message}")
                }
                delay(10_000L)
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        serviceJob.cancel()
    }
}
