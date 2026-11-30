package ru.bowsys.kiosk

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.os.Bundle
import android.text.InputType
import android.view.Gravity
import android.widget.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class SetupActivity : Activity() {

    private lateinit var etServerUrl: EditText
    private lateinit var spLane: Spinner
    private lateinit var etTvId: EditText
    private lateinit var btnTest: Button
    private lateinit var btnSave: Button
    private lateinit var tvStatus: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val reconfigure = intent?.getBooleanExtra("reconfigure", false) == true
        val crashMsg = intent?.getStringExtra("crash_msg")

        if (Config.isConfigured(this) && !reconfigure && crashMsg.isNullOrEmpty()) {
            launchMain()
            return
        }

        val scroll = ScrollView(this).apply {
            setBackgroundColor(Color.parseColor("#0B1120"))
            isFillViewport = true
        }

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(48, 40, 48, 40)
        }
        scroll.addView(root)

        val title = TextView(this).apply {
            text = "🎳 BoWSys TV Kiosk v1.2"
            setTextColor(Color.WHITE)
            textSize = 26f
            setTypeface(null, Typeface.BOLD)
            setPadding(0, 0, 0, 12)
        }
        root.addView(title)

        val sub = TextView(this).apply {
            text = "Настройка подключения ТВ-панели к серверу боулинга"
            setTextColor(Color.parseColor("#94A3B8"))
            textSize = 14f
            setPadding(0, 0, 0, 24)
        }
        root.addView(sub)

        if (!crashMsg.isNullOrEmpty()) {
            val errBox = TextView(this).apply {
                text = "⚠️ Предыдущий запуск прерван: $crashMsg"
                setTextColor(Color.parseColor("#FCA5A5"))
                setBackgroundColor(Color.parseColor("#450A0A"))
                setPadding(24, 16, 24, 16)
                textSize = 13f
            }
            root.addView(errBox)
        }

        val form = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 16 }
        }
        root.addView(form)

        // Server URL
        form.addView(makeLabel("Адрес сервера BoWSys (URL)"))
        etServerUrl = EditText(this).apply {
            setText(Config.getServerUrl(this@SetupActivity))
            hint = Config.DEFAULT_SERVER_URL
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            setTextColor(Color.WHITE)
            setHintTextColor(Color.parseColor("#64748B"))
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(24, 20, 24, 20)
            textSize = 16f
        }
        form.addView(etServerUrl)

        // Lane selector (1..12)
        form.addView(makeLabel("Номер дорожки (1–12)"))
        val lanes = (1..12).map { "Дорожка $it" }
        spLane = Spinner(this).apply {
            adapter = ArrayAdapter(this@SetupActivity, android.R.layout.simple_spinner_dropdown_item, lanes)
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(16, 12, 16, 12)
            setSelection((Config.getLaneId(this@SetupActivity) - 1).coerceIn(0, 11))
        }
        form.addView(spLane)

        // TV ID
        form.addView(makeLabel("Идентификатор приставки (TV ID)"))
        etTvId = EditText(this).apply {
            setText(Config.getTvId(this@SetupActivity))
            hint = "tv-1"
            setTextColor(Color.WHITE)
            setHintTextColor(Color.parseColor("#64748B"))
            setBackgroundColor(Color.parseColor("#1E293B"))
            setPadding(24, 20, 24, 20)
            textSize = 16f
        }
        form.addView(etTvId)

        spLane.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: android.view.View?, pos: Int, id: Long) {
                val lane = pos + 1
                val cur = etTvId.text.toString().trim()
                if (cur.isEmpty() || cur.startsWith("tv-")) {
                    etTvId.setText("tv-$lane")
                }
            }
            override fun onNothingSelected(parent: AdapterView<*>?) {}
        }

        // Buttons row
        val btnRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            layoutParams = LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = 28 }
        }
        form.addView(btnRow)

        btnTest = Button(this).apply {
            text = "🔍 Проверить связь"
            setBackgroundColor(Color.parseColor("#334155"))
            setTextColor(Color.WHITE)
            textSize = 15f
            layoutParams = LinearLayout.LayoutParams(0, 110, 1f).apply { rightMargin = 12 }
        }
        btnRow.addView(btnTest)

        btnSave = Button(this).apply {
            text = "🚀 Сохранить и запустить"
            setBackgroundColor(Color.parseColor("#2563EB"))
            setTextColor(Color.WHITE)
            setTypeface(null, Typeface.BOLD)
            textSize = 15f
            layoutParams = LinearLayout.LayoutParams(0, 110, 1.3f).apply { leftMargin = 12 }
        }
        btnRow.addView(btnSave)

        tvStatus = TextView(this).apply {
            text = "Совет: чтобы открыть это меню во время работы, нажмите 5 раз в левый верхний угол экрана."
            setTextColor(Color.parseColor("#94A3B8"))
            textSize = 13f
            gravity = Gravity.CENTER
            setPadding(0, 24, 0, 0)
        }
        form.addView(tvStatus)

        setContentView(scroll)

        btnTest.setOnClickListener {
            val rawUrl = etServerUrl.text.toString().trim().ifEmpty { Config.DEFAULT_SERVER_URL }
            val url = if (rawUrl.startsWith("http")) rawUrl else "http://$rawUrl"
            tvStatus.setTextColor(Color.parseColor("#38BDF8"))
            tvStatus.text = "⏳ Проверка подключения к $url/api/health ..."
            btnTest.isEnabled = false
            CoroutineScope(Dispatchers.IO).launch {
                val ok = HttpClient.checkHealth(url)
                withContext(Dispatchers.Main) {
                    btnTest.isEnabled = true
                    if (ok) {
                        tvStatus.setTextColor(Color.parseColor("#4ADE80"))
                        tvStatus.text = "✅ Сервер доступен! Можно нажимать «Сохранить и запустить»."
                    } else {
                        tvStatus.setTextColor(Color.parseColor("#FBBF24"))
                        tvStatus.text = "⚠️ Сервер $url не ответил, но вы всё равно можете сохранить настройки и запустить."
                    }
                }
            }
        }

        btnSave.setOnClickListener {
            val rawUrl = etServerUrl.text.toString().trim().ifEmpty { Config.DEFAULT_SERVER_URL }
            val lane = spLane.selectedItemPosition + 1
            val tvId = etTvId.text.toString().trim().ifEmpty { "tv-$lane" }
            Config.save(this, rawUrl, lane, tvId)
            launchMain()
        }
    }

    private fun makeLabel(text: String): TextView {
        return TextView(this).apply {
            this.text = text
            setTextColor(Color.parseColor("#CBD5E1"))
            textSize = 13f
            setTypeface(null, Typeface.BOLD)
            setPadding(0, 20, 0, 8)
        }
    }

    private fun launchMain() {
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        startActivity(intent)
        finish()
    }
}
