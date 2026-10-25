import pytest
from unittest.mock import MagicMock, AsyncMock
from fastapi.testclient import TestClient
from server.api.fastapi_app import create_app, get_registry_mgr, get_udp_sender, get_scan_wait

@pytest.fixture
def mock_managers():
    return {
        "state_mgr": MagicMock(),
        "registry_mgr": MagicMock(),
        "udp_sender": MagicMock(),
        "ws_hub": AsyncMock()  # FIXED: Use AsyncMock for awaited calls
    }

@pytest.fixture
def app(mock_managers):
    # Base app creation
    app = create_app(
        state_mgr=mock_managers["state_mgr"],
        registry_mgr=mock_managers["registry_mgr"],
        udp_sender=mock_managers["udp_sender"],
        ws_hub=mock_managers["ws_hub"],
        tariff_engine=MagicMock(),
        session_mgr=MagicMock()
    )
    
    # Use dependency_overrides for isolation as requested
    app.dependency_overrides[get_registry_mgr] = lambda: mock_managers["registry_mgr"]
    app.dependency_overrides[get_udp_sender] = lambda: mock_managers["udp_sender"]
    app.dependency_overrides[get_scan_wait] = lambda: 0.0  # Instant scan for tests
    
    return app

@pytest.fixture
def client(app):
    return TestClient(app)

class TestDiscoveryScan:
    def test_discovery_scan_endpoint(self, client, mock_managers):
        # Mock pending and registered devices
        mock_managers["registry_mgr"].pending_devices = {"192.168.2.91": {"ip": "192.168.2.91"}}
        mock_managers["registry_mgr"].devices = {"fbox_lane1": {"status": "ok"}}
        
        response = client.post("/api/discovery/scan")
        assert response.status_code == 200
        data = response.json()
        assert data["ok"] is True
        assert data["status"] == "scanning"
        
        # Verify pending devices are returned
        assert len(data["pending"]) == 1
        assert data["pending"][0]["ip"] == "192.168.2.91"
        
        # Verify UDPSender.send_command was called with PING and port 8890
        mock_managers["udp_sender"].send_command.assert_called_with("192.168.2.255", "PING", port=8890)

    def test_bind_device_endpoint(self, client, mock_managers, tmp_path):
        payload = {
            "ipAddress": "192.168.2.91",
            "laneId": 1,
            "macAddress": "AA:BB:CC:DD:EE:FF"
        }
        
        # Mock the devices dict in registry_mgr
        mock_managers["registry_mgr"].devices = {}
        
        response = client.post("/api/registry/bind", json=payload)
        assert response.status_code == 200
        
        # Verify registry update and command send
        mock_managers["registry_mgr"].update_device.assert_called_with("fbox_lane1", ip_address="192.168.2.91", mac="AABBCCDDEEFF")
        mock_managers["udp_sender"].send_command.assert_any_call("192.168.2.91", "SET_LANE:lane1")
        
        # Verify WS broadcast was triggered (AsyncMock supports assert_called)
        mock_managers["ws_hub"].broadcast.assert_called()
