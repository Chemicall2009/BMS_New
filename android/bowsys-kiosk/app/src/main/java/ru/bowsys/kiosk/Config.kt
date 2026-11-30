package ru.bowsys.kiosk

import android.content.Context

data class KioskConfig(
    val serverUrl: String,
    val laneId: Int,
    val tvId: String,
    val autoStart: Boolean
) {
    val targetUrl: String
        get() = Config.buildTargetUrl(serverUrl, laneId)
}

object Config {
    const val PREFS_NAME = "bowsys_kiosk_prefs"
    const val KEY_SERVER_URL = "server_url"
    const val KEY_LANE_ID = "lane_id"
    const val KEY_TV_ID = "tv_id"
    const val KEY_AUTO_START = "auto_start"

    const val DEFAULT_SERVER_URL = "http://192.168.2.134:3000"
    const val DEFAULT_LANE_ID = 1
    const val MIN_LANE_ID = 1
    const val MAX_LANE_ID = 12

    fun isConfigured(context: Context): Boolean {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val url = prefs.getString(KEY_SERVER_URL, "") ?: ""
        return url.isNotBlank()
    }

    fun load(context: Context): KioskConfig {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val rawUrl = prefs.getString(KEY_SERVER_URL, "") ?: ""
        val serverUrl = if (rawUrl.isBlank()) DEFAULT_SERVER_URL else normalizeServerUrl(rawUrl)
        val laneId = prefs.getInt(KEY_LANE_ID, DEFAULT_LANE_ID).coerceIn(MIN_LANE_ID, MAX_LANE_ID)
        val defaultTvId = "tv-$laneId"
        val tvId = (prefs.getString(KEY_TV_ID, defaultTvId) ?: defaultTvId).ifBlank { defaultTvId }
        val autoStart = prefs.getBoolean(KEY_AUTO_START, true)
        return KioskConfig(
            serverUrl = serverUrl,
            laneId = laneId,
            tvId = tvId,
            autoStart = autoStart
        )
    }

    fun save(
        context: Context,
        serverUrl: String,
        laneId: Int,
        tvId: String,
        autoStart: Boolean
    ): KioskConfig {
        val normalizedUrl = normalizeServerUrl(serverUrl)
        val safeLane = laneId.coerceIn(MIN_LANE_ID, MAX_LANE_ID)
        val safeTvId = tvId.trim().ifEmpty { "tv-$safeLane" }

        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_SERVER_URL, normalizedUrl)
            .putInt(KEY_LANE_ID, safeLane)
            .putString(KEY_TV_ID, safeTvId)
            .putBoolean(KEY_AUTO_START, autoStart)
            .commit()

        return KioskConfig(
            serverUrl = normalizedUrl,
            laneId = safeLane,
            tvId = safeTvId,
            autoStart = autoStart
        )
    }

    fun updateLane(context: Context, laneId: Int) {
        val safeLane = laneId.coerceIn(MIN_LANE_ID, MAX_LANE_ID)
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val currentLane = prefs.getInt(KEY_LANE_ID, DEFAULT_LANE_ID)
        val currentTvId = prefs.getString(KEY_TV_ID, "") ?: ""

        val editor = prefs.edit().putInt(KEY_LANE_ID, safeLane)
        if (currentTvId.isBlank() || currentTvId == "tv-$currentLane") {
            editor.putString(KEY_TV_ID, "tv-$safeLane")
        }
        editor.commit()
    }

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

    fun buildTargetUrl(serverUrl: String, laneId: Int): String {
        val base = normalizeServerUrl(serverUrl)
        val safeLane = laneId.coerceIn(MIN_LANE_ID, MAX_LANE_ID)
        return "$base/tv/$safeLane"
    }

    fun resolveWebUrl(serverUrl: String, rawUrl: String): String {
        val trimmed = rawUrl.trim()
        val base = normalizeServerUrl(serverUrl)
        return when {
            trimmed.startsWith("http://") || trimmed.startsWith("https://") -> trimmed
            trimmed.startsWith("/") -> "$base$trimmed"
            trimmed.isNotEmpty() -> "$base/$trimmed"
            else -> base
        }
    }
}
