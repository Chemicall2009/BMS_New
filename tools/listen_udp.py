#!/usr/bin/env python3
"""BoWSys UDP Event Listener Tool.
Listens on UDP :8888 and prints incoming events with timestamps and source IPs.
"""
import socket
import datetime
import sys

PORT = 8888

def main():
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        sock.bind(("0.0.0.0", PORT))
        print(f"[*] Listening for BoWSys UDP events on 0.0.0.0:{PORT}...")
    except Exception as e:
        print(f"[!] Failed to bind port {PORT}: {e}")
        sys.exit(1)

    while True:
        try:
            data, addr = sock.recvfrom(2048)
            now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
            text = data.decode("ascii", errors="replace").strip()
            print(f"[{now}] [{addr[0]}:{addr[1]}] {text}")
        except KeyboardInterrupt:
            print("\nExiting...")
            break
        except Exception as e:
            print(f"[!] Error: {e}")

if __name__ == "__main__":
    main()
