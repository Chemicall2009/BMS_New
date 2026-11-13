package ru.bowsys.kiosk

import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.RadioButton
import android.widget.RadioGroup
import android.widget.TextView
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class SetupActivity : Activity() {

    private lateinit var etServerUrl: EditText
    private lateinit var rgLaneId: RadioGroup
    private lateinit var etTvId: EditText
    private lateinit var btnSave: Button
    private lateinit var tvStatus: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        if (Config.isConfigured(this)) {
            val intent = Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            }
            startActivity(intent)
            finish()
            return
        }

        setContentView(R.layout.activity_setup)

        etServerUrl = findViewById(R.id.etServerUrl)
        rgLaneId = findViewById(R.id.rgLaneId)
        etTvId = findViewById(R.id.etTvId)
        btnSave = findViewById(R.id.btnSave)
        tvStatus = findViewById(R.id.tvStatus)

        val currentServerUrl = Config.getServerUrl(this)
        val currentLaneId = Config.getLaneId(this)
        val currentTvId = Config.getTvId(this)

        etServerUrl.setText(currentServerUrl)
        etTvId.setText(currentTvId)

        when (currentLaneId) {
            1 -> findViewById<RadioButton>(R.id.rbLane1)?.isChecked = true
            2 -> findViewById<RadioButton>(R.id.rbLane2)?.isChecked = true
            3 -> findViewById<RadioButton>(R.id.rbLane3)?.isChecked = true
            4 -> findViewById<RadioButton>(R.id.rbLane4)?.isChecked = true
            else -> findViewById<RadioButton>(R.id.rbLane1)?.isChecked = true
        }

        rgLaneId.setOnCheckedChangeListener { _, checkedId ->
            val lane = when (checkedId) {
                R.id.rbLane1 -> 1
                R.id.rbLane2 -> 2
                R.id.rbLane3 -> 3
                R.id.rbLane4 -> 4
                else -> 1
            }
            if (etTvId.text.toString().startsWith("tv-")) {
                etTvId.setText("tv-$lane")
            }
        }

        btnSave.setOnClickListener {
            saveAndVerify()
        }
    }

    private fun saveAndVerify() {
        val serverUrl = etServerUrl.text.toString().trim()
        if (serverUrl.isEmpty()) {
            etServerUrl.error = "Server URL required"
            return
        }

        val selectedLaneId = when (rgLaneId.checkedRadioButtonId) {
            R.id.rbLane2 -> 2
            R.id.rbLane3 -> 3
            R.id.rbLane4 -> 4
            else -> 1
        }

        val tvId = etTvId.text.toString().trim().ifEmpty { "tv-$selectedLaneId" }

        btnSave.isEnabled = false
        tvStatus.text = getString(R.string.checking_health)

        CoroutineScope(Dispatchers.IO).launch {
            val isHealthy = HttpClient.checkHealth(serverUrl)
            withContext(Dispatchers.Main) {
                if (isHealthy) {
                    proceedSave(serverUrl, selectedLaneId, tvId)
                } else {
                    AlertDialog.Builder(this@SetupActivity)
                        .setTitle("Server Health Check Failed")
                        .setMessage(R.string.server_unreachable_warning)
                        .setPositiveButton("Save Anyway") { _, _ ->
                            proceedSave(serverUrl, selectedLaneId, tvId)
                        }
                        .setNegativeButton("Cancel") { _, _ ->
                            btnSave.isEnabled = true
                            tvStatus.text = "Setup cancelled."
                        }
                        .show()
                }
            }
        }
    }

    private fun proceedSave(serverUrl: String, laneId: Int, tvId: String) {
        Config.save(this, serverUrl, laneId, tvId)
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        startActivity(intent)
        finish()
    }
}
