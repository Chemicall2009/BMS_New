import pytest
from server.modules.state_manager import StateManager
from server.modules.tariff_engine import TariffEngine
from server.modules.registry_manager import RegistryManager

class MockUDPSender:
    def __init__(self):
        self.commands = []
    def power_off(self, ip):
        self.commands.append(("POWER_OFF", ip))

@pytest.mark.asyncio
async def test_tariff_game_limit():
    state_mgr = StateManager(lane_count=1)
    udp_sender = MockUDPSender()
    registry_mgr = RegistryManager()
    registry_mgr.update_device("fbox_lane1", ip_address="192.168.1.10")
    engine = TariffEngine(state_mgr, udp_sender, registry_mgr)
    
    # 1 game limit
    state_mgr.start_game(1, ["Player 1"], mode="game", games=1)
    lane = state_mgr.lanes[1]
    
    # Finish 10 frames
    for f in range(1, 10):
        state_mgr.record_roll(1, 10) # 9 strikes
    
    # 10th frame: 3 strikes
    state_mgr.record_roll(1, 10)
    state_mgr.record_roll(1, 10)
    state_mgr.record_roll(1, 10)
    
    assert lane["game_count_left"] == 0
    assert lane["game_count_played"] == 1
    
    await engine.check_lane_limits(1)
    assert lane["status"] == "finished"
    assert ("POWER_OFF", "192.168.1.10") in udp_sender.commands
