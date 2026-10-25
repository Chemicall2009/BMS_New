#!/usr/bin/env python3
"""BoWSys Control Panel v4 — optimized layout, 6 groups."""
import subprocess
import threading
import time
import tkinter as tk
from tkinter import scrolledtext, messagebox
from pathlib import Path

PROJECT = Path("/home/rog/BoWSys")
SCRIPTS = Path(__file__).parent / "scripts"

GROUPS = [
    ("🔥 Частое", [
        ("🖥️ FrontDesk", "09_frontdesk.sh",  "#0078d4"),
        ("📋 Логи",      "10_logs.sh",       "#605e5c"),
        ("🔁 Рестарт",   "04_restart.sh",    "#8764b8"),
        ("🚑 Quick Fix", "36_quick_fix.sh",  "#d13438"),
        ("🔬 Diagnose",  "20_diagnose.sh",   "#0078d4"),
    ]),
    ("📦 Lifecycle", [
        ("📥 Update A2",   "01_update.sh",   "#0078d4"),
        ("▶️ Старт",        "05_start.sh",    "#107c10"),
        ("🛑 Стоп",        "03_stop.sh",     "#d13438"),
        ("🧪 Pytest",      "07_pytest.sh",   "#605e5c"),
        ("💾 Save State",  "38_save_state.sh","#8764b8"),
    ]),
    ("🚑 Repair Advanced", [
        ("🚨 Full Repair",     "19_full_repair.sh",     "#d13438"),
        ("⏮️ Rollback",        "37_rollback.sh",        "#d13438"),
        ("💉 Fix Deps Root",   "21_fix_deps_root.sh",   "#d13438"),
        ("📝 Fix Config",      "15_fix_config.sh",      "#d13438"),
        ("💾 Fix Registry",    "22_fix_registry_save.sh","#8764b8"),
    ]),
    ("🔧 Specific Fixes", [
        ("🔌 Fix Port",    "14_fix_port.sh",      "#8764b8"),
        ("📷 Camera Auth", "17_camera_auth.sh",   "#8764b8"),
        ("📺 Repair TV",   "13_repair_tv.sh",     "#8764b8"),
        ("🎯 Fix Scoring", "16_fix_scoring.sh",   "#8764b8"),
    ]),
    ("🌐 Сеть", [
        ("✏️ Edit Plan",       "30_network_edit.sh",      "#0078d4"),
        ("🔍 Scan LAN",        "31_network_scan.sh",      "#605e5c"),
        ("📶 ESP WiFi",        "34_wifi_update.sh",       "#8764b8"),
        ("📡 OpenWRT",         "32_openwrt_apply.sh",     "#d13438"),
        ("🌍 Apply Configs",   "33_apply_to_configs.sh",  "#d13438"),
        ("✅ Verify",          "35_network_verify.sh",    "#107c10"),
    ]),
    ("📊 Утилиты", [
        ("💾 Бэкап",       "06_backup.sh",   "#8764b8"),
        ("🌳 Git",         "08_git.sh",      "#605e5c"),
        ("📷 Снимок",      "12_camera.sh",   "#605e5c"),
    ]),
]


class ControlPanel:
    def __init__(self, root):
        self.root = root
        self.root.title("BoWSys Control Panel v4")
        self.root.geometry("1240x940")
        self.root.configure(bg="#1e1e1e")
        self.current_proc = None

        # Status bar
        sb = tk.Frame(root, bg="#252526", height=34)
        sb.pack(fill=tk.X)
        sb.pack_propagate(False)
        self.status_label = tk.Label(sb, text="⚪ Loading...",
                                     bg="#252526", fg="#d4d4d4",
                                     font=("Consolas", 11), anchor="w")
        self.status_label.pack(side=tk.LEFT, padx=12, pady=6)
        self.working_label = tk.Label(sb, text="",
                                      bg="#252526", fg="#f48771",
                                      font=("Consolas", 10, "bold"))
        self.working_label.pack(side=tk.RIGHT, padx=12, pady=6)

        # Buttons
        mf = tk.Frame(root, bg="#1e1e1e")
        mf.pack(fill=tk.X, padx=12, pady=(12, 0))

        for title, buttons in GROUPS:
            gf = tk.LabelFrame(mf, text=title, bg="#252526", fg="#4ec9b0",
                               font=("Segoe UI", 9, "bold"),
                               bd=1, relief=tk.SOLID)
            gf.pack(fill=tk.X, pady=3)
            rf = tk.Frame(gf, bg="#252526")
            rf.pack(fill=tk.X, padx=4, pady=4)

            for label, script, color in buttons:
                b = tk.Button(rf, text=label, bg=color, fg="white",
                              activebackground="#333", activeforeground="white",
                              font=("Segoe UI", 9, "bold"), relief=tk.FLAT,
                              cursor="hand2", bd=0,
                              command=lambda s=script, l=label: self.run_script(s, l))
                b.pack(side=tk.LEFT, padx=2, ipady=4, ipadx=4, fill=tk.X, expand=True)

        # Log
        lf = tk.Frame(root, bg="#1e1e1e")
        lf.pack(fill=tk.BOTH, expand=True, padx=12, pady=(8, 12))
        tk.Label(lf, text="Лог", bg="#1e1e1e", fg="#569cd6",
                 font=("Segoe UI", 10, "bold"), anchor="w").pack(fill=tk.X)
        self.log = scrolledtext.ScrolledText(
            lf, bg="#1e1e1e", fg="#d4d4d4",
            font=("Consolas", 10), insertbackground="#d4d4d4",
            wrap=tk.WORD, relief=tk.FLAT, bd=0, height=14)
        self.log.pack(fill=tk.BOTH, expand=True, pady=(6, 0))
        self.log.configure(state=tk.DISABLED)

        # Footer
        ft = tk.Frame(root, bg="#1e1e1e")
        ft.pack(fill=tk.X, padx=12, pady=(0, 8))
        tk.Button(ft, text="Очистить лог", bg="#333", fg="#d4d4d4",
                  font=("Segoe UI", 9), relief=tk.FLAT, bd=0,
                  command=self.clear_log).pack(side=tk.LEFT, padx=(0, 6))
        tk.Button(ft, text="📂 Открыть скрипты", bg="#333", fg="#d4d4d4",
                  font=("Segoe UI", 9), relief=tk.FLAT, bd=0,
                  command=lambda: subprocess.Popen(["xdg-open", str(SCRIPTS)],
                                                   stdout=subprocess.DEVNULL,
                                                   stderr=subprocess.DEVNULL)).pack(side=tk.LEFT)
        tk.Button(ft, text="✏️ network.yaml", bg="#333", fg="#d4d4d4",
                  font=("Segoe UI", 9), relief=tk.FLAT, bd=0,
                  command=lambda: subprocess.Popen(["xdg-open", str(SCRIPTS.parent / "network.yaml")],
                                                   stdout=subprocess.DEVNULL,
                                                   stderr=subprocess.DEVNULL)).pack(side=tk.LEFT, padx=(6, 0))

        self.append_log("BoWSys Control Panel v4 ready")
        self.append_log(f"Project: {PROJECT}")
        self.append_log(f"→ {len(GROUPS)} групп, {sum(len(g[1]) for g in GROUPS)} кнопок")
        self.append_log("")

        self.update_status()
        root.after(10000, self.update_status)

    def append_log(self, text):
        self.log.configure(state=tk.NORMAL)
        self.log.insert(tk.END, text + "\n")
        self.log.see(tk.END)
        self.log.configure(state=tk.DISABLED)

    def clear_log(self):
        self.log.configure(state=tk.NORMAL)
        self.log.delete("1.0", tk.END)
        self.log.configure(state=tk.DISABLED)

    def run_script(self, script_name, label):
        sp = SCRIPTS / script_name
        if not sp.exists():
            messagebox.showerror("Not found", str(sp))
            return
        if self.current_proc and self.current_proc.poll() is None:
            messagebox.showwarning("Занято", "Другой скрипт выполняется")
            return
        self.working_label.config(text=f"⚙ {label}")
        self.append_log(f"\n{'='*70}")
        self.append_log(f"[{time.strftime('%H:%M:%S')}] {label}  ({script_name})")
        self.append_log(f"{'='*70}")

        def worker():
            try:
                self.current_proc = subprocess.Popen(
                    ["bash", str(sp)], cwd=str(PROJECT),
                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                    text=True, bufsize=1)
                for line in iter(self.current_proc.stdout.readline, ""):
                    self.append_log(line.rstrip())
                self.current_proc.wait()
                self.append_log(f"\n[exit: {self.current_proc.returncode}]")
            except Exception as e:
                self.append_log(f"ERROR: {e}")
            finally:
                self.root.after(0, lambda: self.working_label.config(text=""))

        threading.Thread(target=worker, daemon=True).start()

    def update_status(self):
        try:
            r = subprocess.run(
                ["bash", "-c", r"""
                    B=$(curl -s -o /dev/null -w '%{http_code}' --max-time 1 http://localhost:8000/api/health 2>/dev/null)
                    U=$(sudo ss -ulnp 2>/dev/null | grep -c ':8888' || echo 0)
                    F=$(curl -s -o /dev/null -w '%{http_code}' --max-time 1 http://localhost:3001/ 2>/dev/null)
                    [ "$F" = "000" ] && F=$(curl -s -o /dev/null -w '%{http_code}' --max-time 1 http://localhost:3000/ 2>/dev/null || echo 000)
                    R=$(ls fastapi pydantic server/lib 2>/dev/null | wc -l)
                    echo "$B|$U|$F|$R"
                """], capture_output=True, text=True, timeout=4)
            parts = r.stdout.strip().split("|")
            if len(parts) != 4: return
            b, u, f, r = parts
            u = int(u or 0); r = int(r or 0)
            dot = "🟢" if (b == "200" and u > 0) else "🔴"
            warn = f"  ⚠️ {r} deps в корне" if r > 0 else ""
            self.status_label.config(
                text=f"{dot}  :8000={b}  |  :8888={'✅' if u>0 else '❌'}  |  Front={f}{warn}")
        except Exception:
            pass
        self.root.after(10000, self.update_status)


if __name__ == "__main__":
    root = tk.Tk()
    ControlPanel(root)
    root.mainloop()
