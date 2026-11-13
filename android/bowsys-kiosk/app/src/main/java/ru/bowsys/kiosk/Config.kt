package ru.bowsys.kiosk

import android.content.Context
import android.content.SharedPreferences

object Config {
    private const val PREF_NAME = "bowsys_config"
    private const val KEY_SERVER_URL = "server_url"
    private const val KEY_LANE_ID = "lane_id"
    private const val KEY_TV_ID = "tv_id"

    private fun getPrefs(context: Context): SharedPreferences {
        return context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
    }

    fun getServerUrl(context: Context): String {
        return getPrefs(context).getString(KEY_SERVER_URL, "http://192.168.2.61:3000") ?: "http://192.168.2.61:3000"
    }

    fun getLaneId(context: Context): Int {
        return getPrefs(context).getInt(KEY_LANE_ID, 1)
    }

    fun getTvId(context: Context): String {
        val lane = getLaneId(context)
        return getPrefs(context).getString(KEY_TV_ID, "tv-$lane") ?: "tv-$lane"
    }

    fun isConfigured(context: Context): Boolean {
        val prefs = getPrefs(context)
        return prefs.contains(KEY_SERVER_URL) && prefs.contains(KEY_LANE_ID)
    }

    fun save(context: Context, serverUrl: String, laneId: Int, tvId: String) {
        val finalTvId = if (tvId.isBlank()) "tv-$laneId" else tvId
        getPrefs(context).edit()
            .putString(KEY_SERVER_URL, serverUrl.trimEnd('/'))
            .putInt(KEY_LANE_ID, laneId)
            .putString(KEY_TV_ID, finalTvId)
            .apply()
    }
}
