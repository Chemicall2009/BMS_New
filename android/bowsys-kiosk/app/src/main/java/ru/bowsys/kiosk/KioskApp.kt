package ru.bowsys.kiosk

import android.app.Application
import android.content.Intent
import android.util.Log

class KioskApp : Application() {
    override fun onCreate() {
        super.onCreate()
        val prevHandler = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
            try {
                Log.e("BoWSysKiosk", "Uncaught crash on ${thread.name}", throwable)
                val i = Intent(this, SetupActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK)
                    putExtra("reconfigure", true)
                    putExtra("crash_msg", "${throwable.javaClass.simpleName}: ${throwable.message}")
                }
                startActivity(i)
            } catch (_: Exception) {
                prevHandler?.uncaughtException(thread, throwable)
            }
        }
    }
}
