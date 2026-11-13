package ru.bowsys.kiosk

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.util.Log

class BootReceiver : BroadcastReceiver() {
    private val TAG = "BoWSysKiosk"

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            Log.i(TAG, "BOOT_COMPLETED received.")
            if (Config.isConfigured(context)) {
                Handler(Looper.getMainLooper()).postDelayed({
                    try {
                        val launchIntent = Intent(context, MainActivity::class.java).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                        }
                        context.startActivity(launchIntent)
                        Log.i(TAG, "MainActivity started automatically after boot.")
                    } catch (e: Exception) {
                        Log.e(TAG, "Failed to start MainActivity on boot: ${e.message}")
                    }
                }, 5000L)
            } else {
                Log.w(TAG, "App not configured yet. Skipping boot autostart.")
            }
        }
    }
}
