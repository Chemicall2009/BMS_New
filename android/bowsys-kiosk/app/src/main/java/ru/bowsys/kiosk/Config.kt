package ru.bowsys.kiosk

import android.content.Context
import android.content.SharedPreferences

object Config {
    private const val PREF_NAME = "bowsys_config"
    private const val KEY_SERVER_URL = "server_url"
    private const val KEY_LANE_ID = "lane_id"
    private const val KEY_TV_ID = "tv_id"
    const val DEFAULT_SERVER_URL = "http://192.168.2.134:3000"

    private fun getPrefs(context: Context): SharedPreferences {
        return context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
    }

    fun getServerUrl(context: Context): String {
        val raw = getPrefs(context).getString(KEY_SERVER_URL, DEFAULT_SERVER_URL) ?: DEFAULT_SERVER_URL
        val clean = raw.trim().trimEnd('/')
        if (clean.isEmpty() || clean.contains("192.168.2.61") || clean.contains("192.168.2.62")) {
            return DEFAULT_SERVER_URL
        }
        return if (clean.startsWith("http://") || clean.startsWith("https://")) clean else "http://$clean"
    }

    fun getLaneId(context: Context): Int {
        return getPrefs(context).getInt(KEY_LANE_ID, 1).coerceIn(1, 24)
    }

    fun getTvId(context: Context): String {
        val lane = getLaneId(context)
        val raw = getPrefs(context).getString(KEY_TV_ID, "tv-$lane") ?: "tv-$lane"
        return raw.trim().ifEmpty { "tv-$lane" }
    }

    fun isConfigured(context: Context): Boolean {
        val prefs = getPrefs(context)
        return prefs.contains(KEY_SERVER_URL) && prefs.contains(KEY_LANE_ID)
    }

    fun save(context: Context, serverUrl: String, laneId: Int, tvId: String) {
        val safeLane = laneId.coerceIn(1, 24)
        var cleanUrl = serverUrl.trim().trimEnd('/')
        if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
            cleanUrl = "http://$cleanUrl"
        }
        val finalTvId = tvId.trim().ifEmpty { "tv-$safeLane" }
        getPrefs(context).edit()
            .putString(KEY_SERVER_URL, cleanUrl)
            .putInt(KEY_LANE_ID, safeLane)
            .putString(KEY_TV_ID, finalTvId)
            .commit()
    }
}
