package ru.bowsys.kiosk

import android.os.Build
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

sealed class HealthResult {
    data class Ok(val code: Int) : HealthResult()
    data class HttpError(val code: Int) : HealthResult()
    data class Failure(val message: String) : HealthResult()
}

sealed class RemoteCommand {
    data object Reload : RemoteCommand()
    data class OpenUrl(val url: String, val lane: Int? = null) : RemoteCommand()
}

object HttpClient {

    private val JSON_MEDIA_TYPE = "application/json; charset=utf-8".toMediaType()

    private val client: OkHttpClient by lazy {
        OkHttpClient.Builder()
            .connectTimeout(5, TimeUnit.SECONDS)
            .readTimeout(5, TimeUnit.SECONDS)
            .writeTimeout(5, TimeUnit.SECONDS)
            .retryOnConnectionFailure(true)
            .build()
    }

    suspend fun checkHealth(serverUrl: String): HealthResult = withContext(Dispatchers.IO) {
        try {
            val baseUrl = Config.normalizeServerUrl(serverUrl)
            val request = Request.Builder()
                .url("$baseUrl/api/health")
                .get()
                .build()

            client.newCall(request).execute().use { response ->
                if (response.isSuccessful) {
                    HealthResult.Ok(response.code)
                } else {
                    HealthResult.HttpError(response.code)
                }
            }
        } catch (t: Throwable) {
            HealthResult.Failure(t.localizedMessage ?: t.javaClass.simpleName)
        }
    }

    suspend fun sendHeartbeat(config: KioskConfig): RemoteCommand? = withContext(Dispatchers.IO) {
        try {
            val baseUrl = Config.normalizeServerUrl(config.serverUrl)
            val heartbeatUrl = "$baseUrl/api/android-tv/heartbeat"
            val androidRelease = Build.VERSION.RELEASE ?: "unknown"
            val deviceModel = Build.MODEL ?: "AndroidTV"
            val userAgent = "BoWSysKiosk/${BuildConfig.VERSION_NAME} (Android $androidRelease; $deviceModel)"

            val payload = JSONObject().apply {
                put("tv_id", config.tvId)
                put("lane_id", config.laneId)
                put("url", config.targetUrl)
                put("ua", userAgent)
                put("model", deviceModel)
                put("android", androidRelease)
                put("role", "SLAVE")
            }

            val body = payload.toString().toRequestBody(JSON_MEDIA_TYPE)
            val request = Request.Builder()
                .url(heartbeatUrl)
                .post(body)
                .build()

            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return@withContext null
                val rawBody = response.body?.string() ?: ""
                if (rawBody.isBlank()) return@withContext null
                parseHeartbeatResponse(rawBody)
            }
        } catch (_: Throwable) {
            null
        }
    }

    fun parseHeartbeatResponse(responseBody: String): RemoteCommand? {
        return try {
            val root = JSONObject(responseBody)
            val commandObj = root.optJSONObject("command") ?: return null
            val cmd = commandObj.optString("cmd", "").trim().lowercase()
            when (cmd) {
                "reload" -> RemoteCommand.Reload
                "open_url" -> {
                    val url = commandObj.optString("url", "").trim()
                    if (url.isEmpty()) {
                        null
                    } else {
                        val lane = if (commandObj.has("lane") && !commandObj.isNull("lane")) {
                            commandObj.optInt("lane", -1).takeIf {
                                it in Config.MIN_LANE_ID..Config.MAX_LANE_ID
                            }
                        } else {
                            null
                        }
                        RemoteCommand.OpenUrl(url = url, lane = lane)
                    }
                }
                else -> null
            }
        } catch (_: Throwable) {
            null
        }
    }
}
