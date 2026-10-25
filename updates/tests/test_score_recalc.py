import pytest
from server.modules.game_rules import BowlingScorer

def test_perfect_game():
    player = {"name": "Pro", "rolls": [10]*12, "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(player)
    assert player["total_score"] == 300
    assert len(player["frames"]) == 10
    assert player["frames"][9]["completed"] is True

def test_all_spares():
    # 9 frames of 5,5, and 10th frame 5,5,5
    player = {"name": "Spare", "rolls": [5,5]*10 + [5], "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(player)
    assert player["total_score"] == 150

def test_gutter_game():
    player = {"name": "Noob", "rolls": [0]*20, "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(player)
    assert player["total_score"] == 0

def test_score_edit():
    # Initial: 3 frames of strikes
    rolls = [10, 10, 10]
    player = {"name": "Ed", "rolls": rolls, "frames": [], "total_score": 0}
    BowlingScorer.recalculate_player(player)
    # Frame 1: 10 + 10 + 10 = 30
    assert player["frames"][0]["cumulative_score"] == 30
    
    # Edit frame 1 to 5,4
    player["rolls"] = [5, 4, 10, 10]
    BowlingScorer.recalculate_player(player)
    # Frame 1: 9
    # Frame 2: 10 + 10 + ? (not completed)
    assert player["frames"][0]["cumulative_score"] == 9
    assert player["frames"][1]["completed"] is False
