import pytest
from server.modules.state_manager import StateManager
from server.modules.session_manager import SessionManager
from server.modules.registry_manager import RegistryManager

class MockUDPSender:
    def __init__(self):
        self.commands = []
    def power_on(self, ip):
        self.commands.append(("POWER_ON", ip))

@pytest.mark.asyncio
async def test_split_roster():
    state_mgr = StateManager(lane_count=2)
    udp_sender = MockUDPSender()
    registry_mgr = RegistryManager()
    mgr = SessionManager(state_mgr, udp_sender, registry_mgr)
    
    state_mgr.start_game(1, ["P1", "P2", "P3", "P4"])
    lane1 = state_mgr.lanes[1]
    
    # Split P3 and P4 to lane 2
    success = await mgr.split_roster(1, 2, [2, 3])
    assert success is True
    
    assert len(lane1["players"]) == 2
    assert lane1["players"][0]["name"] == "P1"
    assert lane1["players"][1]["name"] == "P2"
    
    lane2 = state_mgr.lanes[2]
    assert lane2["status"] == "busy"
    assert len(lane2["players"]) == 2
    assert lane2["players"][0]["name"] == "P3"
    assert lane2["players"][1]["name"] == "P4"
