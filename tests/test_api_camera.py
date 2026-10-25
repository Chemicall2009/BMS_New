import pytest
from fastapi.testclient import TestClient
from server.api.fastapi_app import create_app
from server.modules.state_manager import StateManager
from server.modules.registry_manager import RegistryManager
from server.modules.udp_sender import UDPSender
from server.modules.camera_client import CameraClient
from server.api.ws_api import WebSocketHub
from server.modules.tariff_engine import TariffEngine
from server.modules.session_manager import SessionManager

@pytest.fixture
def client(tmp_path):
    lanes_file = tmp_path / "lanes.json"
    reg_file = tmp_path / "registry.json"
    lanes_file.write_text("{}", encoding="utf-8")
    reg_file.write_text("{}", encoding="utf-8")

    state_mgr = StateManager(lane_count=4)
    reg_mgr = RegistryManager(lanes_path=str(lanes_file), registry_path=str(reg_file))
    udp_sender = UDPSender()
    ws_hub = WebSocketHub()
    camera_client = CameraClient(config={"enabled": True, "mode": "classic", "data_dir": "data"})
    tariff_engine = TariffEngine(state_mgr, udp_sender, reg_mgr)
    session_mgr = SessionManager(state_mgr, udp_sender, reg_mgr)

    app = create_app(
        state_mgr=state_mgr,
        registry_mgr=reg_mgr,
        udp_sender=udp_sender,
        ws_hub=ws_hub,
        tariff_engine=tariff_engine,
        session_mgr=session_mgr,
        camera_client=camera_client
    )
    return TestClient(app)

def test_get_camera_config(client):
    res = client.get("/api/camera/config")
    assert res.status_code == 200
    data = res.json()
    assert data["enabled"] is True
    assert data["mode"] == "classic"
    assert "lanes" in data
    assert "1" in data["lanes"]
    assert data["lanes"]["1"]["is_calibrated"] is True

def test_update_camera_config(client):
    res = client.post("/api/camera/config", json={"enabled": False, "mode": "mock", "timeout_ms": 1200})
    assert res.status_code == 200
    data = res.json()
    assert data["enabled"] is False
    assert data["mode"] == "mock"
    assert data["timeout_ms"] == 1200

def test_bind_camera_to_lane(client):
    test_url = "http://192.168.2.199/axis-cgi/jpg/image.cgi"
    res = client.post("/api/camera/bind", json={"laneId": 2, "url": test_url})
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["laneId"] == 2
    assert data["url"] == test_url

def test_get_and_save_calibration(client):
    res = client.get("/api/camera/1/calibration")
    assert res.status_code == 200
    data = res.json()
    assert "calibration" in data
    assert "pin_positions" in data["calibration"]
    assert len(data["calibration"]["pin_positions"]) == 10

    # Test saving modified calibration
    pin_positions = data["calibration"]["pin_positions"]
    pin_positions["1"] = [642, 718]
    save_res = client.post("/api/camera/1/calibration", json={
        "pin_positions": pin_positions,
        "pin_radius_px": 28
    })
    assert save_res.status_code == 200
    saved = save_res.json()["calibration"]
    assert saved["pin_radius_px"] == 28
    assert saved["pin_positions"]["1"] == [642, 718]

def test_test_camera_recognition(client):
    # Set to mock with specific pins
    client.post("/api/camera/config", json={"enabled": True, "mode": "mock"})
    res = client.post("/api/camera/1/test")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "standing_pins" in data
    assert "elapsed_ms" in data
