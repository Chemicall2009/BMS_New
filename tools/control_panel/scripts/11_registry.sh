#!/bin/bash
cd /home/rog/BoWSys
echo "=== registry/lanes.json ==="
cat registry/lanes.json 2>/dev/null | python3 -m json.tool
echo ""; echo "=== registry/registry.json ==="
cat registry/registry.json 2>/dev/null | python3 -m json.tool
