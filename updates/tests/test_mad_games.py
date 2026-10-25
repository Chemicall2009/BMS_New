import pytest
from server.modules.state_manager import StateManager
from server.modules.game_rules import BowlingScorer

def test_mad_3_frames():
    state_mgr = StateManager(lane_count=1)
    # Start mad_3 game
    state_mgr.start_game(1, ["Player"], mode="mad_3")
    lane = state_mgr.lanes[1]
    
    # 2 frames
    for f in range(2):
        state_mgr.record_roll(1, 10)
    
    assert lane["current_frame"] == 3
    assert lane["status"] == "busy"
    
    # 3rd frame (last)
    state_mgr.record_roll(1, 10) # roll 1
    state_mgr.record_roll(1, 10) # roll 2
    state_mgr.record_roll(1, 10) # roll 3
    
    assert lane["status"] == "finished"
    assert lane["game_count_played"] == 1
    assert len(lane["players"][0]["frames"]) == 3
    assert lane["players"][0]["total_score"] == 90
