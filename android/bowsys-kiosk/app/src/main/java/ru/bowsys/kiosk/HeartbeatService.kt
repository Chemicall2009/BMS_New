package ru.bowsys.kiosk

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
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
        private const val NOTIFICATION_ID = 1001
        private const val CHANNEL_ID = "bowsys_heartbeat_channel"
    }

    override fun onCreate() {
        super.onCreate()
        Log.i(TAG, "HeartbeatService created.")
        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildNotification())
        startHeartbeatLoop()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val name = "BoWSys Heartbeat"
            val descriptionText = "Keeps kiosk online and reports status to server"
            val importance = NotificationManager.IMPORTANCE_LOW
            val channel = NotificationChannel(CHANNEL_ID, name, importance).apply {
                description = descriptionText
            }
            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(getString(R.string.heartbeat_notification_title))
            .setContentText(getString(R.string.heartbeat_notification_text))
            .setSmallIcon(android.R.drawable.ic_menu_compass)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }

    private fun startHeartbeatLoop() {
        serviceScope.launch {
            var consecutiveFailures = 0
            while (isActive) {
                try {
                    val serverUrl = Config.getServerUrl(applicationContext)
                    val tvId = Config.getTvId(applicationContext)
                    val url = MainActivity.currentWebViewUrl ?: "$serverUrl/tv/${Config.getLaneId(applicationContext)}"
                    val ua = "BoWSysKiosk/1.0 (Android ${Build.VERSION.RELEASE})"

                    val success = HttpClient.sendHeartbeat(serverUrl, tvId, url, ua)
                    if (success) {
                        consecutiveFailures = 0
                        Log.d(TAG, "Heartbeat sent successfully for $tvId -> $url")
                    } else {
                        consecutiveFailures++
                        Log.w(TAG, "Heartbeat failed. Consecutive failures: $consecutiveFailures")
                        if (consecutiveFailures >= 10) {
                            Log.e(TAG, "10 consecutive heartbeat failures! Requesting WebView reload.")
                            val broadcastIntent = Intent(ACTION_RELOAD_WEBVIEW)
                            sendBroadcast(broadcastIntent)
                            consecutiveFailures = 0
                        }
                    }
                } catch (e: Exception) {
                    consecutiveFailures++
                    Log.e(TAG, "Heartbeat loop exception: ${e.message}")
                }

                delay(30_000L) // 30 seconds interval
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.i(TAG, "HeartbeatService destroyed.")
        serviceJob.cancel()
    }
}
