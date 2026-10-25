import unittest
import sys
import os

# Add server directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from server.modules.game_rules import BowlingScorer

class TestBowlingScorer(unittest.TestCase):
    def test_gutter_game(self):
        rolls = [0] * 20
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 0)

    def test_all_ones(self):
        rolls = [1] * 20
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 20)

    def test_one_spare(self):
        rolls = [5, 5, 3] + [0] * 17
        # Frame 1: 10 + 3 = 13
        # Frame 2: 3 + 0 = 3
        # Total: 16
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 16)

    def test_one_strike(self):
        rolls = [10, 3, 4] + [0] * 16
        # Frame 1: 10 + 3 + 4 = 17
        # Frame 2: 3 + 4 = 7
        # Total: 24
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 24)

    def test_perfect_game(self):
        # 12 strikes in a row = 300
        rolls = [10] * 12
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 300)

    def test_all_spares(self):
        # 10 frames of 5/5 with final 5 = 150
        rolls = [5] * 21
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 150)

    def test_tenth_frame_strike_bonus(self):
        # 9 frames of 0, 10th frame: strike + 10 + 10 = 30
        rolls = [0] * 18 + [10, 10, 10]
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 30)

    def test_tenth_frame_spare_bonus(self):
        # 9 frames of 0, 10th frame: 7 + 3 + 5 = 15
        rolls = [0] * 18 + [7, 3, 5]
        total = BowlingScorer.calculate_total_score(rolls)
        self.assertEqual(total, 15)

if __name__ == "__main__":
    unittest.main()
