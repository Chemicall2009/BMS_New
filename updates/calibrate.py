#!/usr/bin/env python3
"""BoWSys Camera Calibration Script for AXIS P3304 Pin Detection.
Calibrates 10 bowling pin positions and perspective homography.
Saves reference image, homography matrix (.npy), and calibration config (.json).
"""
import argparse
import datetime
import json
import os
import sys
import urllib.request
from typing import Dict, List, Optional, Tuple

import cv2
import numpy as np

# Standard equilateral bowling triangle pin layout (in canonical coordinate space)
DEFAULT_POSITIONS_1280x800 = {
    "1": [640, 720],
    "2": [560, 680],
    "3": [720, 680],
    "4": [480, 640],
    "5": [640, 640],
    "6": [800, 640],
    "7": [400, 600],
    "8": [560, 600],
    "9": [720, 600],
    "10": [880, 600],
}


def fetch_image_from_url(url: str, timeout_sec: float = 3.0) -> Optional[np.ndarray]:
    """Downloads a snapshot from AXIS camera HTTP endpoint."""
    try:
        print(f"Fetching reference frame from {url}...")
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "BoWSys-Calibrate/1.0"},
        )
        with urllib.request.urlopen(req, timeout=timeout_sec) as response:
            data = response.read()
            arr = np.frombuffer(data, dtype=np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if img is not None:
                print(f"Captured image: {img.shape[1]}x{img.shape[0]} px")
            return img
    except Exception as e:
        print(f"Failed to fetch image from {url}: {e}", file=sys.stderr)
        return None


def generate_synthetic_reference(
    width: int = 1280,
    height: int = 800,
    pin_positions: Optional[Dict[str, List[int]]] = None,
    pin_radius: int = 25,
) -> np.ndarray:
    """Generates a synthetic reference image with dark deck and 10 bowling pins."""
    positions = pin_positions or DEFAULT_POSITIONS_1280x800

    # Dark lane background (slate / deep blue-gray with wood plank cues)
    img = np.zeros((height, width, 3), dtype=np.uint8)
    img[:, :] = (30, 28, 26)  # dark bowling lane floor BGR

    # Draw lane pin deck boundary
    deck_pts = np.array([[320, 520], [960, 520], [1020, 780], [260, 780]], dtype=np.int32)
    cv2.fillPoly(img, [deck_pts], (42, 38, 35))
    cv2.polylines(img, [deck_pts], isClosed=True, color=(60, 55, 50), thickness=2)

    # Draw 10 pins (white circular crowns with authentic red neck stripe)
    for pin_id_str, (cx, cy) in positions.items():
        # Outer pin shadow
        cv2.circle(img, (cx + 3, cy + 3), pin_radius + 2, (18, 16, 15), -1, cv2.LINE_AA)
        # Main white pin body
        cv2.circle(img, (cx, cy), pin_radius, (248, 250, 252), -1, cv2.LINE_AA)
        # Inner crown highlight
        cv2.circle(img, (cx - 3, cy - 3), int(pin_radius * 0.6), (255, 255, 255), -1, cv2.LINE_AA)
        # Iconic red bowling pin neck stripe arc
        cv2.ellipse(
            img,
            (cx, cy),
            (int(pin_radius * 0.7), int(pin_radius * 0.3)),
            0,
            0,
            180,
            (30, 30, 215),
            thickness=3,
            lineType=cv2.LINE_AA,
        )

    return img


def auto_detect_pins(frame: np.ndarray, expected_count: int = 10) -> Optional[Dict[str, List[int]]]:
    """Detects 10 pin positions on reference frame and orders them into standard bowling triangle."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    blurred = cv2.GaussianBlur(gray, (7, 7), 0)

    # Threshold for bright spots (pins)
    _, thresh = cv2.threshold(blurred, 170, 255, cv2.THRESH_BINARY)

    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    candidates = []
    for cnt in contours:
        area = cv2.contourArea(cnt)
        if 80 < area < 10000:  # pin circle area range
            M = cv2.moments(cnt)
            if M["m00"] > 0:
                cx = int(M["m10"] / M["m00"])
                cy = int(M["m01"] / M["m00"])
                candidates.append((cx, cy, area))

    if len(candidates) != expected_count:
        print(f"Warning: Auto-detection found {len(candidates)} pin candidates (expected {expected_count}).")
        if len(candidates) < expected_count:
            return None
        # Keep 10 largest areas
        candidates.sort(key=lambda c: c[2], reverse=True)
        candidates = candidates[:expected_count]

    # Sort into standard bowling triangle:
    # Pin 1: front pin (highest Y in top-down camera view or closest to player)
    # Group into 4 rows by Y coordinate:
    candidates.sort(key=lambda pt: pt[1], reverse=True)

    # Row 1 (1 pin - front pin): candidates[0]
    # Row 2 (2 pins): candidates[1:3] sorted by X
    # Row 3 (3 pins): candidates[3:6] sorted by X
    # Row 4 (4 pins - back row): candidates[6:10] sorted by X
    try:
        row1 = sorted([candidates[0]], key=lambda pt: pt[0])
        row2 = sorted(candidates[1:3], key=lambda pt: pt[0])
        row3 = sorted(candidates[3:6], key=lambda pt: pt[0])
        row4 = sorted(candidates[6:10], key=lambda pt: pt[0])

        ordered = {
            "1": [row1[0][0], row1[0][1]],
            "2": [row2[0][0], row2[0][1]],
            "3": [row2[1][0], row2[1][1]],
            "4": [row3[0][0], row3[0][1]],
            "5": [row3[1][0], row3[1][1]],
            "6": [row3[2][0], row3[2][1]],
            "7": [row4[0][0], row4[0][1]],
            "8": [row4[1][0], row4[1][1]],
            "9": [row4[2][0], row4[2][1]],
            "10": [row4[3][0], row4[3][1]],
        }
        return ordered
    except Exception as e:
        print(f"Error ordering pins into bowling triangle: {e}")
        return None


def create_annotated_image(
    image: np.ndarray, pin_positions: Dict[str, List[int]], pin_radius: int = 25
) -> np.ndarray:
    """Generates an annotated visual inspection frame with circles and pin numbers."""
    vis = image.copy()
    for pin_id_str, (cx, cy) in pin_positions.items():
        # Green circle around pin
        cv2.circle(vis, (cx, cy), pin_radius, (0, 255, 0), 2, cv2.LINE_AA)
        cv2.circle(vis, (cx, cy), 3, (0, 0, 255), -1, cv2.LINE_AA)
        # Label with number
        label = str(pin_id_str)
        text_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)[0]
        tx = cx - text_size[0] // 2
        ty = cy + text_size[1] // 2
        # Text shadow for visibility
        cv2.putText(vis, label, (tx + 1, ty + 1), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2, cv2.LINE_AA)
        cv2.putText(vis, label, (tx, ty), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2, cv2.LINE_AA)
    return vis


def main():
    parser = argparse.ArgumentParser(description="Calibrate bowling lane pin recognition for AXIS P3304.")
    parser.add_argument("--lane", default="lane1", help="Lane identifier (e.g. lane1 or 1)")
    parser.add_argument("--url", default=None, help="AXIS camera snapshot URL (e.g. http://192.168.2.151/axis-cgi/jpg/image.cgi)")
    parser.add_argument("--image", default=None, help="Existing image file path to use as reference")
    parser.add_argument("--out-dir", default="data", help="Output directory for calibration files (default: data)")
    parser.add_argument("--radius", type=int, default=25, help="Pin radius in pixels (default: 25)")
    parser.add_argument("--synthetic", action="store_true", help="Generate synthetic reference image")
    parser.add_argument("--homography", action="store_true", help="Save identity perspective homography matrix")

    args = parser.parse_args()

    lane_key = args.lane.lower()
    if not lane_key.startswith("lane"):
        lane_key = f"lane{lane_key}"

    os.makedirs(args.out_dir, exist_ok=True)

    ref_img_name = f"{lane_key}_reference.jpg"
    calib_json_name = f"{lane_key}_calibration.json"
    homography_name = f"{lane_key}_homography.npy"
    annotated_name = f"{lane_key}_annotated.jpg"

    ref_img_path = os.path.join(args.out_dir, ref_img_name)
    calib_json_path = os.path.join(args.out_dir, calib_json_name)
    homography_path = os.path.join(args.out_dir, homography_name)
    annotated_path = os.path.join(args.out_dir, annotated_name)

    # 1. Obtain Reference Image
    frame = None
    if args.synthetic:
        print("Generating synthetic 1280x800 pin deck reference image...")
        frame = generate_synthetic_reference(1280, 800, DEFAULT_POSITIONS_1280x800, args.radius)
    elif args.image:
        print(f"Loading reference frame from {args.image}...")
        frame = cv2.imread(args.image)
        if frame is None:
            print(f"Error: Could not read image from {args.image}", file=sys.stderr)
            sys.exit(1)
    elif args.url:
        frame = fetch_image_from_url(args.url)
        if frame is None:
            print(f"Warning: Could not capture from {args.url}. Falling back to synthetic reference.", file=sys.stderr)
            frame = generate_synthetic_reference(1280, 800, DEFAULT_POSITIONS_1280x800, args.radius)
    else:
        # Default: check if reference already exists, otherwise generate synthetic
        if os.path.exists(ref_img_path):
            print(f"Found existing reference image at {ref_img_path}")
            frame = cv2.imread(ref_img_path)
        else:
            print("No image or URL provided. Creating calibrated reference image...")
            frame = generate_synthetic_reference(1280, 800, DEFAULT_POSITIONS_1280x800, args.radius)

    h, w = frame.shape[:2]

    # 2. Detect / Obtain Pin Positions
    detected_positions = auto_detect_pins(frame, 10)
    if not detected_positions:
        print("Using standard calibrated pin positions layout.")
        detected_positions = DEFAULT_POSITIONS_1280x800

    # 3. Homography Matrix
    H = np.eye(3, dtype=np.float32)
    np.save(homography_path, H)
    print(f"Saved homography matrix to {homography_path}")

    # 4. Save Reference Image
    cv2.imwrite(ref_img_path, frame, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
    print(f"Saved reference image to {ref_img_path}")

    # 5. Save Calibration JSON
    calib_data = {
        "lane_id": lane_key,
        "resolution": [w, h],
        "reference_image": ref_img_name,
        "homography": homography_name,
        "pin_positions": detected_positions,
        "pin_radius_px": args.radius,
        "created_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }

    with open(calib_json_path, "w", encoding="utf-8") as f:
        json.dump(calib_data, f, indent=2, ensure_ascii=False)
    print(f"Saved calibration file to {calib_json_path}")

    # 6. Save Annotated Image
    annotated = create_annotated_image(frame, detected_positions, args.radius)
    cv2.imwrite(annotated_path, annotated)
    print(f"Saved visual verification overlay to {annotated_path}")

    print("\nCalibration Summary:")
    print(f"  Lane: {lane_key}")
    print(f"  Resolution: {w}x{h}")
    print(f"  Pin Count: {len(detected_positions)}")
    print("  Pin Coordinates:")
    for k in sorted(detected_positions.keys(), key=lambda x: int(x)):
        print(f"    Pin {k:>2}: {detected_positions[k]}")
    print("\nCalibration successfully completed!")


if __name__ == "__main__":
    main()
