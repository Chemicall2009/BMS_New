package ru.bowsys.kiosk

import android.util.Log
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

data class HeartbeatResult(val ok: Boolean, val cmd: String? = null, val url: String? = null, val lane: Int? = null)

object HttpClient {
    private const val TAG = "BoWSysHTTP"
    private const val TIMEOUT_MS = 8000

    fun checkHealth(serverUrl: String): Boolean {
        return try {
            val conn = (URL("$serverUrl/api/health").openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
            }
            val code = conn.responseCode
            conn.disconnect()
            code in 200..299
        } catch (e: Exception) {
            Log.w(TAG, "Health check failed: ${e.message}")
            false
        }
    }

    fun sendHeartbeat(serverUrl: String, tvId: String, laneId: Int, currentUrl: String, ua: String): HeartbeatResult {
        return try {
            val conn = (URL("$serverUrl/api/tv/$tvId/heartbeat").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("User-Agent", ua)
                doOutput = true
            }
            val body = JSONObject().apply {
                put("lane_id", laneId)
                put("url", currentUrl)
            }.toString()
            conn.outputStream.use { it.write(body.toByteArray()) }
            val code = conn.responseCode
            val resp = if (code in 200..299) conn.inputStream.bufferedReader().readText() else ""
            conn.disconnect()
            if (code !in 200..299) return HeartbeatResult(ok = false)
            val json = try { JSONObject(resp) } catch (_: Exception) { JSONObject() }
            HeartbeatResult(
                ok = true,
                cmd = json.optString("cmd", null),
                url = json.optString("url", null),
                lane = if (json.has("lane")) json.optInt("lane") else null
            )
        } catch (e: Exception) {
            Log.w(TAG, "Heartbeat failed: ${e.message}")
            HeartbeatResult(ok = false)
        }
    }
}
