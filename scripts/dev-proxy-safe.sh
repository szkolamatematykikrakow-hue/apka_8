#!/usr/bin/env bash
set -euo pipefail

echo "[proxy-safe] Looking for existing local-gemini-proxy.js processes..."
# Find PIDs matching the exact script name
pids=$(pgrep -f "node .*scripts/local-gemini-proxy.js" || true)
if [ -n "$pids" ]; then
  echo "[proxy-safe] Found existing proxy PIDs: $pids. Terminating gracefully..."
  for pid in $pids; do
    kill "$pid" || true
  done
  # wait up to 5 seconds for them to exit
  for i in 1 2 3 4 5; do
    sleep 1
    still=$(pgrep -f "node .*scripts/local-gemini-proxy.js" || true)
    if [ -z "$still" ]; then
      echo "[proxy-safe] Previous proxy processes exited."
      break
    fi
  done
  still=$(pgrep -f "node .*scripts/local-gemini-proxy.js" || true)
  if [ -n "$still" ]; then
    echo "[proxy-safe] Force killing remaining PIDs: $still"
    for pid in $still; do kill -9 "$pid" || true; done
  fi
else
  echo "[proxy-safe] No existing proxy processes found."
fi

# Start the proxy
echo "[proxy-safe] Starting new proxy instance..."
exec node scripts/local-gemini-proxy.js
