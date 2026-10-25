"""Unit tests for loading, validating, and checking lane calibration configurations."""
import os
import json
import pytest
from server.modules.camera_client import CameraClient

def test_load_lane1_calibration():
    client = CameraClient(config={"data_dir": "data"})
    calib = client._load_calibration("lane1")
    assert calib is not None
    assert calib["lane_id"] == "lane1"
    assert "pin_positions" in calib
    assert len(calib["pin_positions"]) == 10

    # Ensure all 10 pins 1..10 are present
    for i in range(1, 11):
        assert str(i) in calib["pin_positions"]
        pos = calib["pin_positions"][str(i)]
        assert len(pos) == 2
        assert 0 <= pos[0] <= 1280
        assert 0 <= pos[1] <= 800

    # Check homography was loaded
    H = client._homographies.get("1")
    assert H is not None
    assert H.shape == (3, 3)

def test_missing_calibration_returns_none(tmp_path):
    # Point data_dir to empty temporary directory
    client = CameraClient(config={"data_dir": str(tmp_path)})
    calib = client._load_calibration("lane99")
    assert calib is None

def test_invalid_pin_count_rejected(tmp_path):
    # Calibration with only 5 pins should be rejected
    invalid_calib = {
        "lane_id": "lane3",
        "pin_positions": {
            "1": [100, 100],
            "2": [200, 200]
        }
    }
    calib_file = tmp_path / "lane3_calibration.json"
    calib_file.write_text(json.dumps(invalid_calib), encoding="utf-8")

    client = CameraClient(config={"data_dir": str(tmp_path)})
    calib = client._load_calibration("lane3")
    assert calib is None
