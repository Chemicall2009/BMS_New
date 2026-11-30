package ru.bowsys.kiosk

import android.os.Build
import android.util.Log
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

data class HeartbeatResult(
    val ok: Boolean,
    val cmd: String? = null,
    val url: String? = null,
    val lane: Int? = null,
)

object HttpClient {
    private const val TAG = "BoWSysKiosk"
    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()
    private val JSON = "application/json; charset=utf-8".toMediaType()

    fun sendHeartbeat(serverUrl: String, tvId: String, laneId: Int, url: String, ua: String): HeartbeatResult {
        return try {
            val payload = JSONObject().apply {
                put("tv_id", tvId)
                put("lane_id", laneId)
                put("url", url)
                put("ua", ua)
                put("model", Build.MODEL ?: "AndroidTV")
                put("android", Build.VERSION.RELEASE ?: "")
            }
            val body = payload.toString().toRequestBody(JSON)
            val req = Request.Builder()
                .url("${serverUrl.trimEnd('/')}/api/android-tv/heartbeat")
                .post(body)
                .build()
            client.newCall(req).execute().use { response ->
                if (!response.isSuccessful) {
                    Log.w(TAG, "Heartbeat failed code=${response.code}")
                    return HeartbeatResult(ok = false)
                }
                val raw = response.body?.string().orEmpty()
                if (raw.isNotEmpty()) {
                    val obj = JSONObject(raw)
                    val cmdObj = obj.optJSONObject("command")
                    if (cmdObj != null) {
                        val cmd = cmdObj.optString("cmd", "")
                        val targetUrl = cmdObj.optString("url", "")
                        val newLane = if (cmdObj.has("lane")) cmdObj.optInt("lane") else null
                        return HeartbeatResult(ok = true, cmd = cmd, url = targetUrl, lane = newLane)
                    }
                }
                HeartbeatResult(ok = true)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Heartbeat exception: ${e.message}")
            HeartbeatResult(ok = false)
        }
    }

    fun checkHealth(serverUrl: String): Boolean {
        return try {
            val req = Request.Builder().url("${serverUrl.trimEnd('/')}/api/health").get().build()
            client.newCall(req).execute().use { it.isSuccessful }
        } catch (e: Exception) {
            Log.e(TAG, "Health check exception: ${e.message}")
            false
        }
    }
}
