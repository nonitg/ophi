#!/usr/bin/env bash
# Checks the running site dev server (port 3111) serves /privacy and links it from the home footer.
curl -sf localhost:3111/privacy | grep -c "Standards: what we claim"
curl -s localhost:3111/ | grep -o 'href="/privacy"' | head -1
