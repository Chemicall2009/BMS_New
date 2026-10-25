"""Unit tests for CameraClient in mock mode and configuration parsing."""
import pytest
from server.modules.camera_client import CameraClient

@pytest.mark.asyncio
async def test_mock_mode_default_pins():
    config = {
        "enabled": True,
        "mode": "mock",
        "axis_url": "http://192.168.2.151/axis-cgi/jpg/image.cgi",
        "lanes": {
            "1": {"url": "http://192.168.2.151/axis-cgi/jpg/image.cgi"}
        }
    }
    client = CameraClient(config=config)
    pins = await client.get_standing_pins(1)
    assert pins == [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    await client.close()

@pytest.mark.asyncio
async def test_mock_mode_custom_pins():
    client = CameraClient(mode="mock")
    # Set custom mock pins for lane 1
    client.set_mock_pins("1", [1, 3, 5, 7, 10])
    # Set strike for lane 2
    client.set_mock_pins("2", [])

    pins1 = await client.get_standing_pins("lane1")
    assert pins1 == [1, 3, 5, 7, 10]

    pins2 = await client.get_standing_pins(2)
    assert pins2 == []
    await client.close()

@pytest.mark.asyncio
async def test_camera_disabled_returns_none():
    config = {
        "enabled": False,
        "mode": "mock"
    }
    client = CameraClient(config=config)
    pins = await client.get_standing_pins(1)
    assert pins is None
    await client.close()

def test_camera_lane_url_resolution():
    config = {
        "axis_url": "http://192.168.2.150/default.cgi",
        "lanes": {
            "1": {"url": "http://192.168.2.151/axis-cgi/jpg/image.cgi"},
            "lane2": {"url": "http://192.168.2.152/axis-cgi/jpg/image.cgi"}
        }
    }
    client = CameraClient(config=config)
    assert client.get_lane_url(1) == "http://192.168.2.151/axis-cgi/jpg/image.cgi"
    assert client.get_lane_url("lane1") == "http://192.168.2.151/axis-cgi/jpg/image.cgi"
    assert client.get_lane_url(2) == "http://192.168.2.152/axis-cgi/jpg/image.cgi"
    # Unconfigured lane falls back to default axis_url
    assert client.get_lane_url(3) == "http://192.168.2.150/default.cgi"
