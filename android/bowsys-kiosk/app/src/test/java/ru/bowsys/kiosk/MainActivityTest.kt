package ru.bowsys.kiosk

import android.content.Context
import android.content.Intent
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ScrollView
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class MainActivityTest {

    @Test
    fun `normalizeServerUrl adds http and strips trailing slashes`() {
        assertEquals(
            "http://192.168.2.134:3000",
            MainActivity.normalizeServerUrl("192.168.2.134:3000/")
        )
        assertEquals(
            "http://192.168.2.134:3000",
            MainActivity.normalizeServerUrl("  http://192.168.2.134:3000///  ")
        )
        assertEquals(
            "https://bowsys.local",
            MainActivity.normalizeServerUrl("https://bowsys.local/")
        )
        assertEquals(
            "http://192.168.2.134:3000",
            MainActivity.normalizeServerUrl("   ")
        )
    }

    @Test
    fun `first launch shows setupOverlay and saves settings`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        context.getSharedPreferences(MainActivity.PREFS_NAME, Context.MODE_PRIVATE)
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

        etUrl.setText("192.168.10.50:3000/")
        btnLane4.performClick()
        assertEquals("tv-4", etTvId.text.toString())

        btnSave.performClick()
        assertEquals(View.GONE, setupOverlay.visibility)

        val prefs = context.getSharedPreferences(MainActivity.PREFS_NAME, Context.MODE_PRIVATE)
        assertEquals("http://192.168.10.50:3000", prefs.getString(MainActivity.KEY_SERVER_URL, ""))
        assertEquals(4, prefs.getInt(MainActivity.KEY_LANE_ID, -1))
        assertEquals("tv-4", prefs.getString(MainActivity.KEY_TV_ID, ""))
        assertTrue(prefs.getBoolean(MainActivity.KEY_AUTO_START, false))
    }

    @Test
    fun `five taps in top left opens setupOverlay`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        context.getSharedPreferences(MainActivity.PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(MainActivity.KEY_SERVER_URL, "http://192.168.2.134:3000")
            .putInt(MainActivity.KEY_LANE_ID, 2)
            .commit()

        val activity = Robolectric.buildActivity(MainActivity::class.java).setup().get()
        val setupOverlay = activity.findViewById<ScrollView>(R.id.setupOverlay)
        val touchTopLeft = activity.findViewById<View>(R.id.touchTopLeft)

        assertEquals(View.GONE, setupOverlay.visibility)
        repeat(4) { touchTopLeft.performClick() }
        assertEquals(View.GONE, setupOverlay.visibility)

        touchTopLeft.performClick()
        assertEquals(View.VISIBLE, setupOverlay.visibility)
    }

    @Test
    fun `boot receiver respects auto_start preference`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val prefs = context.getSharedPreferences(MainActivity.PREFS_NAME, Context.MODE_PRIVATE)
        val receiver = BootReceiver()
        val bootIntent = Intent(Intent.ACTION_BOOT_COMPLETED)

        prefs.edit().putBoolean(MainActivity.KEY_AUTO_START, false).commit()
        receiver.onReceive(context, bootIntent)
        val shadowApp = Shadows.shadowOf(context as android.app.Application)
        assertFalse(shadowApp.nextStartedActivity != null)

        prefs.edit().putBoolean(MainActivity.KEY_AUTO_START, true).commit()
        receiver.onReceive(context, bootIntent)
        val started = shadowApp.nextStartedActivity
        assertEquals(MainActivity::class.java.name, started?.component?.className)
    }
}
