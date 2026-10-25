import pytest
import asyncio
from server.modules.state_manager import StateManager
from server.modules.tariff_engine import TariffEngine
from server.modules.udp_sender import UDPSender
from server.modules.registry_manager import RegistryManager

class MockUDPSender:
    def __init__(self):
        self.commands = []
    def power_off(self, ip):
        self.commands.append(("POWER_OFF", ip))
    def power_on(self, ip):
        self.commands.append(("POWER_ON", ip))

@pytest.mark.asyncio
async def test_tariff_time_expiration():
    state_mgr = StateManager(lane_count=1)
    udp_sender = MockUDPSender()
    registry_mgr = RegistryManager()
    registry_mgr.update_device("fbox_lane1", ip_address="192.168.1.10")
    
    engine = TariffEngine(state_mgr, udp_sender, registry_mgr)
    
    # Start prepaid game 1 min
    state_mgr.start_game(1, ["Player 1"], duration_min=1, mode="time", payment_type="prepaid")
    lane = state_mgr.lanes[1]
    
    # Simulate time passing
    lane["time_left_min"] = 0
    await engine.check_lane_limits(1)
    
    assert lane["status"] == "time_expired"
    assert lane["allow_current_frame"] is True
    
    # Record roll to finish frame
    # Frame 1, Roll 1: 5
    state_mgr.record_roll(1, 5)
    await engine.check_lane_limits(1)
    assert lane["status"] == "time_expired" # Still in frame
    
    # Frame 1, Roll 2: 3 (Frame completed)
    state_mgr.record_roll(1, 3)
    await engine.check_lane_limits(1)
    
    assert lane["status"] == "finished"
    assert ("POWER_OFF", "192.168.1.10") in udp_sender.commands

@pytest.mark.asyncio
async def test_tariff_postpaid():
    state_mgr = StateManager(lane_count=1)
    udp_sender = MockUDPSender()
    registry_mgr = RegistryManager()
    engine = TariffEngine(state_mgr, udp_sender, registry_mgr)
    
    state_mgr.start_game(1, ["Player 1"], duration_min=1, mode="time", payment_type="postpaid")
    lane = state_mgr.lanes[1]
    
    lane["time_left_min"] = 0
    await engine.check_lane_limits(1)
    
    assert lane["status"] == "busy"
    assert lane["owed_minutes"] == 1
