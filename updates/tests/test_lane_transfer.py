import pytest
import asyncio
from server.modules.state_manager import StateManager
from server.modules.session_manager import SessionManager
from server.modules.registry_manager import RegistryManager

class MockUDPSender:
    def __init__(self):
        self.commands = []
    def power_off(self, ip):
        self.commands.append(("POWER_OFF", ip))
    def power_on(self, ip):
        self.commands.append(("POWER_ON", ip))

@pytest.mark.asyncio
async def test_lane_transfer_success():
    state_mgr = StateManager(lane_count=2)
    udp_sender = MockUDPSender()
    registry_mgr = RegistryManager()
    registry_mgr.update_device("fbox_lane1", ip_address="192.168.1.10")
    registry_mgr.update_device("fbox_lane2", ip_address="192.168.1.20")
    
    mgr = SessionManager(state_mgr, udp_sender, registry_mgr)
    
    state_mgr.start_game(1, ["Alice"], duration_min=45)
    lane1 = state_mgr.lanes[1]
    lane1["players"][0]["rolls"] = [10]
    
    success = await mgr.transfer_lane(1, 2)
    assert success is True
    
    lane2 = state_mgr.lanes[2]
    assert state_mgr.lanes[2]["status"] == "busy"
    assert state_mgr.lanes[2]["players"][0]["name"] == "Alice"
    assert state_mgr.lanes[2]["players"][0]["rolls"] == [10]
    assert state_mgr.lanes[2]["time_left_min"] == 45
    
    assert state_mgr.lanes[1]["status"] == "free"
    assert len(state_mgr.lanes[1]["players"]) == 0
    
    # Order: POWER_ON lane 2, then POWER_OFF lane 1
    assert udp_sender.commands[0] == ("POWER_ON", "192.168.1.20")
    assert udp_sender.commands[1] == ("POWER_OFF", "192.168.1.10")

@pytest.mark.asyncio
async def test_lane_transfer_failure_busy():
    state_mgr = StateManager(lane_count=2)
    udp_sender = MockUDPSender()
    registry_mgr = RegistryManager()
    mgr = SessionManager(state_mgr, udp_sender, registry_mgr)
    
    state_mgr.start_game(1, ["Alice"])
    state_mgr.start_game(2, ["Bob"])
    
    success = await mgr.transfer_lane(1, 2)
    assert success is False
