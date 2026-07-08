package com.restoapp.counter

import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.spec.GCMParameterSpec

object KeystoreHelper {
    private const val KEY_ALIAS = "atonse_counter_jwt_key"
    private const val PREFS_ENC = "counter_token_enc"
    private const val PREFS_IV = "counter_token_iv"

    private fun getOrCreateKey(): javax.crypto.SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        if (!ks.containsAlias(KEY_ALIAS)) {
            KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply {
                init(
                    KeyGenParameterSpec.Builder(
                        KEY_ALIAS,
                        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
                    )
                        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                        .setUserAuthenticationRequired(false)
                        .build()
                )
                generateKey()
            }
        }
        return (ks.getEntry(KEY_ALIAS, null) as KeyStore.SecretKeyEntry).secretKey
    }

    fun encryptToken(token: String, prefs: android.content.SharedPreferences) {
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey())
        val enc = cipher.doFinal(token.toByteArray())
        prefs.edit()
            .putString(PREFS_ENC, Base64.encodeToString(enc, Base64.DEFAULT))
            .putString(PREFS_IV, Base64.encodeToString(cipher.iv, Base64.DEFAULT))
            .apply()
    }

    fun decryptToken(prefs: android.content.SharedPreferences): String? {
        val enc = prefs.getString(PREFS_ENC, null) ?: return null
        val iv = prefs.getString(PREFS_IV, null) ?: return null
        return try {
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(
                Cipher.DECRYPT_MODE,
                getOrCreateKey(),
                GCMParameterSpec(128, Base64.decode(iv, Base64.DEFAULT))
            )
            String(cipher.doFinal(Base64.decode(enc, Base64.DEFAULT)))
        } catch (e: Exception) {
            null
        }
    }

    fun clearToken(prefs: android.content.SharedPreferences) {
        prefs.edit().remove(PREFS_ENC).remove(PREFS_IV).apply()
    }
}
