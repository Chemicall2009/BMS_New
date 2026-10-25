#!/usr/bin/env python3
"""BoWSys FBox32 Simulator & Diagnostic Tester.
Can simulate an FBox32 controller (sending BD1, BD2, SHOT_NOW, HB to server :8888)
and can send commands to FBox32 on port :8890.
"""
import socket
import time
import sys
import threading
import argparse

SERVER_EVENT_PORT = 8888
FBOX_CMD_PORT = 8890

def simulate_shot(server_ip: str, lane_id: str = "lane1", speed_kmh: float = 30.0, foul: bool = False):
    """Simulates realistic timing of a ball roll:
    BD1 -> dt ms -> BD2 -> to_pins + 2600ms -> SHOT_NOW
    """
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    
    # Speed in cm/s (30 km/h = 833 cm/s)
    speed_cms = int((speed_kmh * 100000.0) / 3600.0)
    if speed_cms <= 0:
        speed_cms = 833
        
    # t12 = (30cm * 1000) / speed_cms
    t12_ms = int((30.0 * 1000) / speed_cms)
    # to_pins = (200cm * 1000) / speed_cms
    to_pins_ms = int((200.0 * 1000) / speed_cms)

    print(f"[*] Simulating shot on {lane_id}: speed={speed_kmh} km/h ({speed_cms} cm/s), dt={t12_ms}ms, to_pins={to_pins_ms}ms")

    # 1. BD1
    sock.sendto(b"BD1_TRIP\n", (server_ip, SERVER_EVENT_PORT))
    print("  -> Sent BD1_TRIP")

    if foul:
        sock.sendto(b"FOL_DETECTED\n", (server_ip, SERVER_EVENT_PORT))
        print("  -> Sent FOL_DETECTED")

    # Wait dt
    time.sleep(max(0.015, t12_ms / 1000.0))

    # 2. BD2
    bd2_pkt = f"BD2_TRIP:dt={t12_ms}:spd={speed_cms}:to={to_pins_ms}\n".encode("ascii")
    sock.sendto(bd2_pkt, (server_ip, SERVER_EVENT_PORT))
    print(f"  -> Sent {bd2_pkt.decode().strip()}")

    # Wait to_pins + 2600ms
    wait_time = (to_pins_ms + 2600) / 1000.0
    print(f"  [*] Waiting post-impact settling time ({wait_time:.2f}s)...")
    time.sleep(wait_time)

    # 3. SHOT_NOW
    shot_pkt = f"SHOT_NOW:spd={speed_cms}:to={to_pins_ms}\n".encode("ascii")
    sock.sendto(shot_pkt, (server_ip, SERVER_EVENT_PORT))
    print(f"  -> Sent {shot_pkt.decode().strip()}")
    sock.close()

def send_heartbeat(server_ip: str, lane_id: str = "lane1", uptime_s: int = 3600, relays: str = "0100"):
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    hb_pkt = f"HB:{lane_id}:up={uptime_s}:r={relays}:ver=5.1.0\n".encode("ascii")
    sock.sendto(hb_pkt, (server_ip, SERVER_EVENT_PORT))
    print(f"[+] Sent Heartbeat: {hb_pkt.decode().strip()} to {server_ip}:{SERVER_EVENT_PORT}")
    sock.close()

def main():
    parser = argparse.ArgumentParser(description="BoWSys FBox32 Test Utility")
    parser.add_argument("--server", default="127.0.0.1", help="Target server IP (default: 127.0.0.1)")
    parser.add_argument("--lane", default="lane1", help="Lane ID (default: lane1)")
    parser.add_argument("--action", choices=["shot", "hb", "strike", "foul"], default="shot", help="Action to perform")
    parser.add_argument("--speed", type=float, default=28.5, help="Ball speed in km/h")

    args = parser.parse_args()

    if args.action == "hb":
        send_heartbeat(args.server, lane_id=args.lane)
    elif args.action == "shot":
        simulate_shot(args.server, lane_id=args.lane, speed_kmh=args.speed, foul=False)
    elif args.action == "strike":
        simulate_shot(args.server, lane_id=args.lane, speed_kmh=34.0, foul=False)
    elif args.action == "foul":
        simulate_shot(args.server, lane_id=args.lane, speed_kmh=24.0, foul=True)

if __name__ == "__main__":
    main()
