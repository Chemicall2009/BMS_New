#!/usr/bin/env python3
"""patch_block_B.py — B.1 overlay + B.2 tests. B.3 done (verify only)."""
import argparse, re, shutil, subprocess, sys
from datetime import datetime
from pathlib import Path

ROOT = Path("/home/rog/BoWSys")
BDIR = ROOT / "runtime" / "block_b_backups"
BDIR.mkdir(parents=True, exist_ok=True)

TV = ROOT / "src/modules/TvPanel/TvPanel.tsx"
TESTS = ROOT / "tests"

def backup(p):
    b = BDIR / (p.name + ".bak." + datetime.now().strftime("%Y%m%d-%H%M%S"))
    shutil.copy2(p, b); return b
def h(t): print(); print("═"*72); print(f"  {t}"); print("═"*72)

# ─── B.1: Trigger + Countdown + JSX ──────────────────────────────────────
TRIGGER = '''
  // v9: trigger overlay on game completion
  React.useEffect(() => {
    const status = String(lane?.status || "");
    const isGameOver = status === "finished" || (lane as any)?.gameOver === true;
    const was = lastStatusRef.current === "gameover";
    if (isGameOver && !was) {
      setPostGameVisible(true);
      setPostGameSecondsLeft(40);
      lastStatusRef.current = "gameover";
    } else if (!isGameOver) {
      setPostGameVisible(false);
      lastStatusRef.current = status;
    }
  }, [lane?.status, (lane as any)?.gameOver]);

  // v9: countdown timer
  React.useEffect(() => {
    if (!postGameVisible) return;
    const t = setInterval(() => {
      setPostGameSecondsLeft((p: number) => {
        if (p <= 1) { setPostGameVisible(false); return 0; }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [postGameVisible]);
'''

JSX_OVERLAY = '''      {postGameVisible && (
        <div className="absolute inset-0 z-[100] bg-slate-950/95 backdrop-blur-2xl flex flex-col items-center justify-center px-6 py-10 overflow-y-auto">
          <div className="text-7xl mb-2">🏆</div>
          <h2 className="text-white font-black text-3xl md:text-5xl uppercase italic tracking-tighter mb-8">
            ПАРТИЯ ЗАВЕРШЕНА
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full max-w-4xl">
            {/* Current game results */}
            <div className="bg-white/5 border border-amber-400/30 rounded-3xl p-5">
              <h3 className="text-amber-300 text-xs uppercase tracking-widest font-black mb-3">Итоги партии</h3>
              <table className="w-full">
                <tbody>
                  {((lane as any)?.gameResults || []).map((r: any) => (
                    <tr key={r.slot} className={r.place === 1 ? "text-amber-300" : "text-white"}>
                      <td className="py-2 text-2xl w-10 text-center">
                        {r.place === 1 ? "🥇" : r.place === 2 ? "🥈" : r.place === 3 ? "🥉" : r.place}
                      </td>
                      <td className="py-2 text-xl font-black uppercase italic">{r.name}</td>
                      <td className="py-2 text-2xl font-black text-right tabular-nums">{r.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tournament ranking */}
            {Array.isArray((lane as any)?.tournamentRanking) && (lane as any).tournamentRanking.length > 0 && (
              <div className="bg-white/5 border border-sky-400/30 rounded-3xl p-5">
                <h3 className="text-sky-300 text-xs uppercase tracking-widest font-black mb-3">Рейтинг турнира</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 text-[10px] uppercase">
                      <th className="text-left py-1 w-8">#</th>
                      <th className="text-left py-1">Игрок</th>
                      <th className="text-right py-1 w-10">Игр</th>
                      <th className="text-right py-1 w-10">Поб</th>
                      <th className="text-right py-1 w-14">Всего</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(lane as any).tournamentRanking.slice(0, 5).map((t: any) => (
                      <tr key={t.name} className="border-t border-white/10">
                        <td className="py-1">{t.rank === 1 ? "🥇" : t.rank === 2 ? "🥈" : t.rank === 3 ? "🥉" : t.rank}</td>
                        <td className="py-1 font-black uppercase italic">{t.name}</td>
                        <td className="py-1 text-right tabular-nums">{t.games}</td>
                        <td className="py-1 text-right tabular-nums text-amber-400 font-black">{t.wins}</td>
                        <td className="py-1 text-right tabular-nums font-black">{t.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <p className="text-3xl md:text-4xl font-black uppercase italic text-white animate-pulse">
              🎳 {((lane as any)?.gameResults?.[0]?.name) || "Игрок 1"} — кати шар!
            </p>
            <p className="mt-2 text-sm uppercase tracking-widest text-amber-300">
              Новая партия — продолжить турнир
            </p>
            {postGameSecondsLeft > 0 && (
              <p className="mt-1 text-xs uppercase text-slate-400">
                Скрытие через {postGameSecondsLeft} сек
              </p>
            )}
          </div>
        </div>
      )}

'''

def b1(dry):
    h("B.1: TvPanel — game_over overlay")
    if not TV.exists(): print("  ✗ TvPanel not found"); return False
    c = TV.read_text()

    has_trigger = "setPostGameVisible(true)" in c
    has_jsx = "ПАРТИЯ ЗАВЕРШЕНА" in c
    print(f"  trigger:  {has_trigger}")
    print(f"  JSX:      {has_jsx}")

    if has_trigger and has_jsx:
        print("  · already present"); return True

    if dry:
        if not has_trigger: print("  → dry-run: + trigger effect")
        if not has_jsx:    print("  → dry-run: + JSX overlay")
        return True

    b = backup(TV)

    if not has_trigger:
        # anchor: const [postGameSecondsLeft, setPostGameSecondsLeft] = ...
        m = re.search(r'(const\s+\[postGameSecondsLeft,\s*setPostGameSecondsLeft\][^;]+;)', c)
        if not m:
            print("  ✗ postGameSecondsLeft not found"); return False
        c = c[:m.end()] + TRIGGER + c[m.end():]
        print("  ✓ trigger effect added")

    if not has_jsx:
        # anchor: {activeBanner && !postGameVisible && <EventBanner
        anchor = '{activeBanner && !postGameVisible && <EventBanner'
        if anchor not in c:
            print("  ✗ activeBanner anchor not found")
            # fallback: insert before `</div>` closing main root — try to find event banner
            print("  пришли: grep -n 'activeBanner' src/modules/TvPanel/TvPanel.tsx")
            return False
        c = c.replace(anchor, JSX_OVERLAY + "      " + anchor, 1)
        print("  ✓ JSX overlay added")

    # balance check
    if c.count("{") != c.count("}"):
        print(f"  ✗ braces: {{={c.count('{')} }}={c.count('}')}")
        shutil.copy2(b, TV); return False
    if c.count("(") != c.count(")"):
        print(f"  ✗ parens: (={c.count('(')} )={c.count(')')}")
        shutil.copy2(b, TV); return False

    TV.write_text(c)
    print(f"  ✓ written (backup: {b.name})")
    return True

# ─── B.2: Scoring tests ──────────────────────────────────────────────────
TEST_SCORING = '''"""test_scoring.py — BowlingScorer regression tests.

Run: .venv/bin/python3 -m unittest tests.test_scoring -v
"""
import unittest
import sys, os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from server.modules.game_rules import BowlingScorer


class TestScoring(unittest.TestCase):
    def score(self, rolls, max_frames=10):
        return BowlingScorer.calculate_total_score(rolls, max_frames=max_frames)

    def test_perfect_300(self):
        self.assertEqual(self.score([10]*12), 300)

    def test_all_spares_150(self):
        self.assertEqual(self.score([5,5]*10 + [5]), 150)

    def test_gutter_0(self):
        self.assertEqual(self.score([0]*20), 0)

    def test_strike_then_7_2(self):
        # F1: strike(10) + 7+2 = 19, F2: 7+2=9 → 28
        self.assertEqual(self.score([10, 7, 2] + [0]*17), 28)

    def test_open_frame(self):
        # F1: 7+2=9, F2: 3+4=7 → 16
        self.assertEqual(self.score([7, 2, 3, 4] + [0]*16), 16)

    def test_spare_then_strike(self):
        # F1: spare(10) + 10 bonus = 20, F2: strike(10)+0+0 = 10 → 30
        self.assertEqual(self.score([5, 5, 10, 0, 0] + [0]*15), 30)

    def test_10th_strike_three_rolls(self):
        # 9 open frames 0-0, 10th strike+strike+strike = 30 → 30
        self.assertEqual(self.score([0]*18 + [10, 10, 10]), 30)

    def test_10th_spare_then_strike(self):
        # 9 open frames 0-0, 10th spare(5+5)+strike(10) = 20 → 20
        self.assertEqual(self.score([0]*18 + [5, 5, 10]), 20)

    def test_10th_open(self):
        # 9 open frames 0-0, 10th 7+2 = 9 → 9
        self.assertEqual(self.score([0]*18 + [7, 2]), 9)

    def test_is_game_complete(self):
        # Not complete: too few rolls
        self.assertFalse(BowlingScorer.is_game_complete([0]*4))
        # Complete: 20 open frames
        self.assertTrue(BowlingScorer.is_game_complete([0]*20))
        # Complete: 10th strike needs 3 rolls
        self.assertFalse(BowlingScorer.is_game_complete([0]*18 + [10]))
        self.assertFalse(BowlingScorer.is_game_complete([0]*18 + [10, 10]))
        self.assertTrue(BowlingScorer.is_game_complete([0]*18 + [10, 10, 10]))


class TestGameResults(unittest.TestCase):
    def test_results_sorted_with_places(self):
        players = [
            {"name": "A", "rolls": [0]*20},           # 0
            {"name": "B", "rolls": [10]*12},          # 300
            {"name": "C", "rolls": [5,5]*10 + [5]},   # 150
        ]
        res = BowlingScorer.get_game_results(players)
        self.assertEqual([r["name"] for r in res], ["B", "C", "A"])
        self.assertEqual([r["place"] for r in res], [1, 2, 3])
        self.assertEqual(res[0]["score"], 300)

    def test_tied_players_same_place(self):
        players = [
            {"name": "A", "rolls": [5,5]*10 + [5]},   # 150
            {"name": "B", "rolls": [5,5]*10 + [5]},   # 150
            {"name": "C", "rolls": [0]*20},           # 0
        ]
        res = BowlingScorer.get_game_results(players)
        self.assertEqual(res[0]["place"], 1)
        self.assertEqual(res[1]["place"], 1)  # tie
        self.assertEqual(res[2]["place"], 3)  # skip 2


if __name__ == "__main__":
    unittest.main()
'''

def b2(dry):
    h("B.2: tests/test_scoring.py")
    TESTS.mkdir(parents=True, exist_ok=True)
    p = TESTS / "test_scoring.py"
    if p.exists():
        print(f"  · exists ({p.stat().st_size} B)"); return True
    if dry:
        print(f"  → dry-run: create ({len(TEST_SCORING)} B)"); return True
    p.write_text(TEST_SCORING)
    print(f"  ✓ created ({len(TEST_SCORING)} B)")
    return True

def build_restart(dry):
    if dry: return True
    h("BUILD + RESTART")
    r = subprocess.run(["npm", "run", "build"], cwd=ROOT, capture_output=True, text=True, timeout=300)
    if r.returncode != 0:
        print("  ✗ BUILD FAILED")
        for ln in (r.stdout + r.stderr).splitlines():
            if "error" in ln.lower() or "Transform" in ln:
                print(f"    {ln.strip()[:160]}")
        return False
    for ln in (r.stdout + r.stderr).splitlines():
        if "index-" in ln and ".js" in ln: print(f"  {ln.strip()}")
    print("  ✓ build OK")
    r = subprocess.run(["sudo", "-n", "systemctl", "restart", "bowsys.service"],
                       capture_output=True, text=True)
    if r.returncode != 0: print("  ⚠ restart manually")
    else:
        import time; time.sleep(2); print("  ✓ restarted")
    return True

def run_tests(dry):
    if dry: return
    h("TESTS")
    r = subprocess.run(
        [".venv/bin/python3", "-m", "unittest", "tests.test_scoring", "-v"],
        cwd=ROOT, capture_output=True, text=True, timeout=120
    )
    print(r.stderr[-3000:] if r.stderr else "")
    if r.returncode == 0:
        print("  ✓ ALL TESTS PASSED")
    else:
        print(f"  ⚠ tests failed (code {r.returncode})")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--apply", action="store_true")
    args = ap.parse_args()
    dry = not args.apply

    h(f"BLOCK B PATCH  ({'DRY-RUN' if dry else 'APPLY'})")
    results = [
        ("B.1 overlay",  b1(dry)),
        ("B.2 tests",    b2(dry)),
    ]
    h("SUMMARY")
    for n, r in results:
        print(f"  {'✓' if r else '✗'} {n}")

    if all(r for _, r in results):
        if not dry:
            if build_restart(dry): run_tests(dry)
    else:
        print("\n  ⚠ some failed — build not run")
        return 1

    h("ГОТОВО")
    if not dry:
        print("  → Ctrl+Shift+R на TV")
        print("  → Сыграй партию до конца → overlay ПАРТИЯ ЗАВЕРШЕНА")
        print("  → Тесты: .venv/bin/python3 -m unittest tests.test_scoring -v")
    return 0

if __name__ == "__main__":
    sys.exit(main())
