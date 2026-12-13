#!/usr/bin/env bash
# freeall — serve the site publicly over a temporary HTTPS tunnel.
#
# Usage:
#   ADMIN_PASSWORD='your-strong-password' ./public.sh
#
# What it does:
#   1. Starts the Node server on localhost if it is not already running.
#   2. Starts a Tunnelmole HTTPS tunnel and prints the public URL.
#   3. Restarts the tunnel automatically if it drops, so the URL in
#      public-url.txt is always the newest one.
#
# Keep this terminal open. Closing it (or stopping the device) takes the
# public site offline. For a permanent deployment see DEPLOYMENT.md.
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-8000}"

if [ -z "${ADMIN_PASSWORD:-}" ]; then
  echo "ERROR: set a strong admin password first." >&2
  echo "  ADMIN_PASSWORD='your-strong-password' ./public.sh" >&2
  exit 1
fi

SERVER_PID=""
cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

if ! curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
  echo "Starting freeall on port $PORT ..."
  HOST=127.0.0.1 TRUST_PROXY=1 PORT="$PORT" ADMIN_PASSWORD="$ADMIN_PASSWORD" node server.js &
  SERVER_PID=$!
  for _ in $(seq 1 40); do
    if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
      break
    fi
    sleep 0.2
  done
else
  echo "freeall is already running on port $PORT."
fi

if [ ! -f node_modules/tunnelmole/dist/bin/tunnelmole.js ]; then
  echo "Installing tunnelmole (one-time, not added to package.json) ..."
  npm install --no-save --no-audit --no-fund tunnelmole >/dev/null
fi

echo
echo "Public HTTPS tunnel starting. Share the URL printed below."
echo "Press Ctrl+C to stop."
echo

# Restart the tunnel if it drops. Every printed URL is saved to public-url.txt.
while true; do
  node node_modules/tunnelmole/dist/bin/tunnelmole.js "$PORT" 2>&1 | while IFS= read -r line; do
    printf '%s\n' "$line"
    url=$(printf '%s' "$line" | grep -oE 'https://[a-zA-Z0-9.-]+\.tunnelmole\.net' | head -1 || true)
    if [ -n "$url" ]; then
      printf '%s\n' "$url" > public-url.txt
    fi
  done
  echo
  echo "[public.sh] Tunnel closed. Reconnecting in 3 seconds ..."
  sleep 3
done
