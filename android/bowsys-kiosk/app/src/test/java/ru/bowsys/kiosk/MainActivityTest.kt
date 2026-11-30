package ru.bowsys.kiosk

import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ScrollView
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows
import org.robolectric.annotation.Config as RobolectricConfig

@RunWith(RobolectricTestRunner::class)
@RobolectricConfig(sdk = [34])
class MainActivityTest {

    @Test
    fun `normalizeServerUrl adds http and strips trailing slashes`() {
        assertEquals(
            "http://192.168.2.134:3000",
            Config.normalizeServerUrl("192.168.2.134:3000/")
        )
        assertEquals(
            "http://192.168.2.134:3000",
            Config.normalizeServerUrl("  http://192.168.2.134:3000///  ")
        )
        assertEquals(
            "https://bowsys.local",
            Config.normalizeServerUrl("https://bowsys.local/")
        )
        assertEquals(
            "http://192.168.2.134:3000",
            Config.normalizeServerUrl("   ")
        )
    }

    @Test
    fun `parseHeartbeatResponse handles reload and open_url commands`() {
        val reloadCmd = HttpClient.parseHeartbeatResponse("""{"ok":true,"command":{"cmd":"reload"}}""")
        assertEquals(RemoteCommand.Reload, reloadCmd)

        val openUrlCmd = HttpClient.parseHeartbeatResponse(
            """{"command":{"cmd":"open_url","url":"http://192.168.2.134:3000/tv/7","lane":7}}"""
        )
        assertEquals(
            RemoteCommand.OpenUrl(url = "http://192.168.2.134:3000/tv/7", lane = 7),
            openUrlCmd
        )

        assertNull(HttpClient.parseHeartbeatResponse("""{"ok":true}"""))
        assertNull(HttpClient.parseHeartbeatResponse("""invalid json"""))
    }

    @Test
    fun `first launch shows setupOverlay and saves settings`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        context.getSharedPreferences(Config.PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .clear()
            .commit()

        val activity = Robolectric.buildActivity(MainActivity::class.java).setup().get()
        val setupOverlay = activity.findViewById<ScrollView>(R.id.setupOverlay)
        assertEquals(View.VISIBLE, setupOverlay.visibility)

        val etUrl = activity.findViewById<EditText>(R.id.etServerUrl)
        val btnLane4 = activity.findViewById<Button>(R.id.btnLane4)
        val etTvId = activity.findViewById<EditText>(R.id.etTvId)
        val btnSave = activity.findViewById<Button>(R.id.btnSaveAndRun)
        val btnCancel = activity.findViewById<Button>(R.id.btnCancel)
        val webViewContainer = activity.findViewById<android.widget.FrameLayout>(R.id.webViewContainer)

        assertEquals(View.GONE, btnCancel.visibility)
        assertEquals(0, webViewContainer.childCount)

        etUrl.setText("192.168.10.50:3000/")
        btnLane4.performClick()
        assertEquals("tv-4", etTvId.text.toString())

        btnSave.performClick()
        assertEquals(View.GONE, setupOverlay.visibility)
        assertEquals(1, webViewContainer.childCount)

        val loaded = Config.load(context)
        assertEquals("http://192.168.10.50:3000", loaded.serverUrl)
        assertEquals(4, loaded.laneId)
        assertEquals("tv-4", loaded.tvId)
        assertTrue(loaded.autoStart)
    }

    @Test
    fun `crash overlay displays saved crash log and clears on close`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        Config.save(context, "http://192.168.2.134:3000", 1, "tv-1", true)
        Config.saveCrashLog(context, "java.lang.RuntimeException: test crash")

        val activity = Robolectric.buildActivity(MainActivity::class.java).setup().get()
        val crashOverlay = activity.findViewById<android.widget.LinearLayout>(R.id.crashOverlay)
        val tvCrashLog = activity.findViewById<android.widget.TextView>(R.id.tvCrashLog)
        val btnCloseCrash = activity.findViewById<Button>(R.id.btnCloseCrash)

        assertEquals(View.VISIBLE, crashOverlay.visibility)
        assertEquals("java.lang.RuntimeException: test crash", tvCrashLog.text.toString())

        btnCloseCrash.performClick()
        assertEquals(View.GONE, crashOverlay.visibility)
        assertNull(Config.getCrashLog(context))
    }

    @Test
    fun `five taps in top left opens setupOverlay with cancel button`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        Config.save(context, "http://192.168.2.134:3000", 2, "tv-2", true)

        val activity = Robolectric.buildActivity(MainActivity::class.java).setup().get()
        val setupOverlay = activity.findViewById<ScrollView>(R.id.setupOverlay)
        val touchTopLeft = activity.findViewById<View>(R.id.touchTopLeft)
        val btnCancel = activity.findViewById<Button>(R.id.btnCancel)

        assertEquals(View.GONE, setupOverlay.visibility)
        repeat(4) { touchTopLeft.performClick() }
        assertEquals(View.GONE, setupOverlay.visibility)

        touchTopLeft.performClick()
        assertEquals(View.VISIBLE, setupOverlay.visibility)
        assertEquals(View.VISIBLE, btnCancel.visibility)

        btnCancel.performClick()
        assertEquals(View.GONE, setupOverlay.visibility)
    }

    @Test
    fun `boot receiver respects auto_start, configured check, and MY_PACKAGE_REPLACED`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val prefs = context.getSharedPreferences(Config.PREFS_NAME, Context.MODE_PRIVATE)
        val receiver = BootReceiver()
        val shadowApp = Shadows.shadowOf(context as android.app.Application)

        // Unconfigured -> should not launch
        prefs.edit().clear().commit()
        receiver.onReceive(context, Intent(Intent.ACTION_BOOT_COMPLETED))
        assertNull(shadowApp.nextStartedActivity)

        // Configured with autoStart = false -> should not launch
        Config.save(context, "http://192.168.2.134:3000", 1, "tv-1", false)
        receiver.onReceive(context, Intent(Intent.ACTION_BOOT_COMPLETED))
        assertNull(shadowApp.nextStartedActivity)

        // Configured with autoStart = true -> launches on BOOT_COMPLETED and MY_PACKAGE_REPLACED
        Config.save(context, "http://192.168.2.134:3000", 1, "tv-1", true)
        receiver.onReceive(context, Intent(Intent.ACTION_BOOT_COMPLETED))
        assertEquals(MainActivity::class.java.name, shadowApp.nextStartedActivity?.component?.className)

        receiver.onReceive(context, Intent(Intent.ACTION_MY_PACKAGE_REPLACED))
        assertEquals(MainActivity::class.java.name, shadowApp.nextStartedActivity?.component?.className)
    }
}
