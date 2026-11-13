package ru.bowsys.kiosk

import android.app.Activity
import android.app.admin.DevicePolicyManager
import android.content.Context
import android.os.Build
import android.util.Log

object KioskController {
    private const val TAG = "BoWSysKiosk"

    fun startLockTaskIfOwner(activity: Activity) {
        try {
            val dpm = activity.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
            if (dpm != null && dpm.isDeviceOwnerApp(activity.packageName)) {
                activity.startLockTask()
                Log.i(TAG, "Device Owner active: startLockTask() invoked.")
            } else {
                Log.w(TAG, "Not Device Owner. Running in standard kiosk simulation mode.")
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                    activity.setShowWhenLocked(true)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error in startLockTaskIfOwner: ${e.message}")
        }
    }
}
