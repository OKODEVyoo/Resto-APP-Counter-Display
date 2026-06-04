package com.restoapp.counter

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class SetupActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val prefs = getSharedPreferences("counter_prefs", MODE_PRIVATE)
        val savedSlug = prefs.getString("slug", null)
        val savedUrl = prefs.getString("backend_url", null)

        if (!savedSlug.isNullOrBlank() && !savedUrl.isNullOrBlank()) {
            startActivity(Intent(this, MainActivity::class.java))
            finish()
            return
        }

        setContentView(R.layout.activity_setup)

        val etSlug = findViewById<EditText>(R.id.etSlug)
        val etBackendUrl = findViewById<EditText>(R.id.etBackendUrl)
        val btnSave = findViewById<Button>(R.id.btnSave)

        etSlug.setText(savedSlug ?: "")
        etBackendUrl.setText(savedUrl ?: "http://")

        btnSave.setOnClickListener {
            val slug = etSlug.text.toString().trim()
            val url = etBackendUrl.text.toString().trim().trimEnd('/')

            if (slug.isBlank()) {
                Toast.makeText(this, "Identifiant restaurant requis", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            if (url.isBlank() || (!url.startsWith("http://") && !url.startsWith("https://"))) {
                Toast.makeText(this, "URL backend invalide", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            prefs.edit()
                .putString("slug", slug)
                .putString("backend_url", url)
                .apply()

            startActivity(Intent(this, MainActivity::class.java))
            finish()
        }
    }
}
