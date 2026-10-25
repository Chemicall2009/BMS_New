"""Integration tests for live AXIS P3304 camera connection.
Marked with @pytest.mark.slow for manual on-site verification.
"""
import pytest
import aiohttp
from server.modules.camera_client import CameraClient

@pytest.mark.slow
@pytest.mark.asyncio
async def test_camera_live_fetch():
    """Attempts to connect to configured AXIS camera.
    Skips if hardware is not physically reachable in test environment.
    """
    config = {
        "enabled": True,
        "mode": "classic",
        "axis_url": "http://192.168.2.151/axis-cgi/jpg/image.cgi",
        "timeout_ms": 1000,
        "data_dir": "data",
    }
    client = CameraClient(config=config)

    # Check network reachability
    try:
        frame = await client._fetch_frame("http://192.168.2.151/axis-cgi/jpg/image.cgi")
    except Exception as e:
        pytest.skip(f"Live camera at 192.168.2.151 unreachable in local environment: {e}")

    if frame is None:
        pytest.skip("Live camera at 192.168.2.151 is not reachable or returned empty frame")

    # If reached, verify resolution
    h, w = frame.shape[:2]
    assert w in (1280, 1920, 800, 640)
    assert h in (800, 1080, 720, 480)
    await client.close()
