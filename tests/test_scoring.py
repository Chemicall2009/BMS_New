"""test_scoring.py — BowlingScorer regression tests.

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
