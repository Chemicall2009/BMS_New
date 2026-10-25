import pytest
from server.modules.state_manager import StateManager
from server.modules.tariff_engine import TariffEngine
from server.modules.registry_manager import RegistryManager

class MockUDPSender:
    def power_on(self, ip): pass
    def power_off(self, ip): pass

def test_dynamic_rebalancing():
    state_mgr = StateManager(lane_count=1)
    engine = TariffEngine(state_mgr, MockUDPSender(), RegistryManager())
    
    # 800 RUB tariff
    tariff1 = {"id": "1", "name": "Day", "price": 800}
    state_mgr.start_game(1, ["Player"], duration_min=60, tariff=tariff1)
    lane = state_mgr.lanes[1]
    
    # 30 mins left
    lane["time_left_min"] = 30
    
    # Change to 1200 RUB tariff
    tariff2 = {"id": "2", "name": "Night", "price": 1200}
    engine.rebalance_tariff(1, tariff2)
    
    # 30 * (800/1200) = 20
    assert lane["time_left_min"] == 20
    assert lane["tariff"]["id"] == "2"
