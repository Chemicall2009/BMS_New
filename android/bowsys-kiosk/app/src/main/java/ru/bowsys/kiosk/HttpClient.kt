package ru.bowsys.kiosk

import android.util.Log
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit

object HttpClient {
    private const val TAG = "BoWSysKiosk"

    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(15, TimeUnit.SECONDS)
        .build()

    private val JSON = "application/json; charset=utf-8".toMediaType()

    fun sendHeartbeat(serverUrl: String, tvId: String, url: String, ua: String): Boolean {
        return try {
            val jsonBody = """
                {
                    "tv_id": "$tvId",
                    "url": "$url",
                    "ua": "$ua"
                }
            """.trimIndent()

            val body = jsonBody.toRequestBody(JSON)
            val req = Request.Builder()
                .url("$serverUrl/api/android-tv/heartbeat")
                .post(body)
                .build()

            client.newCall(req).execute().use { response ->
                val success = response.isSuccessful
                if (!success) {
                    Log.w(TAG, "Heartbeat failed with code: ${response.code}")
                }
                success
            }
        } catch (e: Exception) {
            Log.e(TAG, "Heartbeat exception: ${e.message}")
            false
        }
    }

    fun checkHealth(serverUrl: String): Boolean {
        return try {
            val req = Request.Builder()
                .url("$serverUrl/api/health")
                .get()
                .build()

            client.newCall(req).execute().use { response ->
                response.isSuccessful
            }
        } catch (e: Exception) {
            Log.e(TAG, "Health check exception: ${e.message}")
            false
        }
    }
}
