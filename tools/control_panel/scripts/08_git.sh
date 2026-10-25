#!/bin/bash
cd /home/rog/BoWSys
if [ ! -d .git ]; then echo "no .git"; exit 0; fi
echo "=== Branch ==="; git branch --show-current
echo ""; echo "=== Status ==="; git status --short | head -40
echo ""; echo "=== Last 10 commits ==="; git log --oneline -10
echo ""; echo "=== Tags ==="; git tag | tail -10
