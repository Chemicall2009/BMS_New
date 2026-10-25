"""Unit tests for classic CV pin detection algorithm on synthetic pin deck images."""
import time
import numpy as np
import cv2
import pytest
from server.modules.camera_client import CameraClient
from calibrate import generate_synthetic_reference, DEFAULT_POSITIONS_1280x800

@pytest.fixture
def calibration_data():
    return {
        "lane_id": "lane1",
        "resolution": [1280, 800],
        "pin_positions": DEFAULT_POSITIONS_1280x800,
        "pin_radius_px": 25,
    }

def test_detect_all_10_pins_standing(calibration_data):
    client = CameraClient(mode="classic")
    # Generate image with all 10 pins standing
    frame = generate_synthetic_reference(1280, 800, DEFAULT_POSITIONS_1280x800, 25)

    t0 = time.perf_counter()
    detected = client._detect_pins(frame, calibration_data)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0

    assert detected == [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    # Verify execution latency is well within 500 ms limit (usually < 10 ms on CPU)
    assert elapsed_ms < 100.0

def test_detect_knockdown_pins(calibration_data):
    client = CameraClient(mode="classic")
    # All pins standing
    frame = generate_synthetic_reference(1280, 800, DEFAULT_POSITIONS_1280x800, 25)

    # Knock down pins 3, 6, 9 by painting their positions dark (same color as deck floor)
    deck_color = (30, 28, 26)
    for p in ["3", "6", "9"]:
        cx, cy = DEFAULT_POSITIONS_1280x800[p]
        cv2.circle(frame, (cx, cy), 35, deck_color, -1)

    detected = client._detect_pins(frame, calibration_data)
    assert detected == [1, 2, 4, 5, 7, 8, 10]

def test_detect_strike_all_pins_knocked_down(calibration_data):
    client = CameraClient(mode="classic")
    # Empty dark deck without any standing pins
    frame = np.zeros((800, 1280, 3), dtype=np.uint8)
    frame[:, :] = (30, 28, 26)

    detected = client._detect_pins(frame, calibration_data)
    # Strike returns empty list [], NOT None
    assert detected == []

def test_detect_uncertainty_returns_none(calibration_data):
    client = CameraClient(mode="classic")
    frame = generate_synthetic_reference(1280, 800, DEFAULT_POSITIONS_1280x800, 25)

    # Obscure pin 1 so that exactly ~40% of circular area is white (ratio in [0.2, 0.6])
    cx, cy = DEFAULT_POSITIONS_1280x800["1"]
    # Erase more than half the circle
    cv2.rectangle(frame, (cx - 25, cy - 25), (cx + 5, cy + 25), (30, 28, 26), -1)

    detected = client._detect_pins(frame, calibration_data)
    # Between 0.2 and 0.6 should trigger uncertainty and return None
    assert detected is None

def test_detect_empty_or_invalid_frame_returns_none(calibration_data):
    client = CameraClient(mode="classic")
    assert client._detect_pins(None, calibration_data) is None
    assert client._detect_pins(np.zeros((0,), dtype=np.uint8), calibration_data) is None
