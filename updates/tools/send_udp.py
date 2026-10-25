#!/usr/bin/env python3
"""BoWSys UDP Command Sender Tool.
Sends command to FBox32 on UDP port 8890.
Usage: python3 send_udp.py <ip> <command>
Examples:
    python3 send_udp.py 192.168.2.92 POWER_ON
    python3 send_udp.py 192.168.2.92 CYCLE:800
    python3 send_udp.py 192.168.2.92 HALF_CYCLE
    python3 send_udp.py 192.168.2.92 PING
"""
import socket
import sys

CMD_PORT = 8890

def main():
    if len(sys.argv) < 3:
        print("Usage: python3 send_udp.py <target_ip> <command>")
        print("Example: python3 send_udp.py 192.168.2.92 POWER_ON")
        sys.exit(1)

    ip = sys.argv[1]
    cmd = sys.argv[2]

    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        payload = cmd.strip().encode("ascii")
        sock.sendto(payload, (ip, CMD_PORT))
        print(f"[+] Sent '{cmd}' to {ip}:{CMD_PORT}")
    except Exception as e:
        print(f"[!] Failed to send: {e}")
        sys.exit(1)
    finally:
        sock.close()

if __name__ == "__main__":
    main()
