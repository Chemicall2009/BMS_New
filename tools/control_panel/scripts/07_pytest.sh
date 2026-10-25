#!/bin/bash
cd /home/rog/BoWSys
source .venv/bin/activate 2>/dev/null
pytest tests/ -v 2>&1 | tail -60
