package com.restoapp.counter

import android.app.Activity
import android.content.Context
import android.content.SharedPreferences
import android.os.BatteryManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.WindowManager
import android.webkit.JavascriptInterface
import androidx.fragment.app.FragmentActivity
import org.json.JSONObject

class AndroidBridge(
    private val activity: Activity,
    private val prefs: SharedPreferences,
    private val biometricHelper: BiometricHelper
) {

    @JavascriptInterface
    fun keepScreenOn(enabled: Boolean) {
        activity.runOnUiThread {
            if (enabled) {
                activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            } else {
                activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
        }
    }

    @JavascriptInterface
    fun vibrate(ms: Int) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vm = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            vm.defaultVibrator.vibrate(VibrationEffect.createOneShot(ms.toLong(), VibrationEffect.DEFAULT_AMPLITUDE))
        } else {
            @Suppress("DEPRECATION")
            val v = activity.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            @Suppress("DEPRECATION")
            v.vibrate(ms.toLong())
        }
    }

    @JavascriptInterface
    fun getDeviceInfo(): String {
        val bm = activity.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val battery = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        return JSONObject().apply {
            put("model", "${Build.MANUFACTURER} ${Build.MODEL}")
            put("androidVersion", Build.VERSION.RELEASE)
            put("batteryLevel", battery)
        }.toString()
    }

    @JavascriptInterface
    fun printTicket(ticketData: String) {
        android.util.Log.d("AndroidBridge", "printTicket called:\n$ticketData")
        // TODO: implement ESC/POS Bluetooth printing
    }

    @JavascriptInterface
    fun isBiometricAvailable(): Boolean = biometricHelper.isAvailable()

    @JavascriptInterface
    fun saveTokenBiometric(token: String) {
        KeystoreHelper.encryptToken(token, prefs)
    }

    @JavascriptInterface
    fun getRestaurantSlug(): String = prefs.getString("slug", "") ?: ""

    @JavascriptInterface
    fun requestBiometric(callbackId: String) {
        activity.runOnUiThread {
            if (activity is FragmentActivity) {
                biometricHelper.authenticate(
                    title = "Connexion",
                    subtitle = prefs.getString("slug", "") ?: "",
                    negativeButtonText = "Utiliser le code",
                    onSuccess = {
                        val token = KeystoreHelper.decryptToken(prefs)
                        if (token != null) {
                            (activity as? MainActivity)?.webView?.evaluateJavascript(
                                "window.__biometricCallback_${callbackId}('${token}')", null
                            )
                        } else {
                            (activity as? MainActivity)?.webView?.evaluateJavascript(
                                "window.__biometricCallback_${callbackId}(null)", null
                            )
                        }
                    },
                    onFailure = {
                        (activity as? MainActivity)?.webView?.evaluateJavascript(
                            "window.__biometricCallback_${callbackId}(null)", null
                        )
                    }
                )
            }
        }
    }
}
