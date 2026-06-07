#!/usr/bin/env bash
# =============================================================================
# start.sh — Start both shell and remote microfrontend concurrently
# Usage: ./start.sh
# =============================================================================
set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "  ╔══════════════════════════════════════════╗"
echo "  ║   Unified Platform — MFE POC Launcher    ║"
echo "  ╚══════════════════════════════════════════╝"
echo ""
echo "  Starting:"
echo "    Shell app          →  http://localhost:4200"
echo "    Remote MFE         →  http://localhost:4201"
echo ""

# Install deps if node_modules missing
if [ ! -d "$ROOT/shell/node_modules" ]; then
  echo "  Installing shell dependencies..."
  (cd "$ROOT/shell" && npm install --legacy-peer-deps)
fi

if [ ! -d "$ROOT/remote-loan-pipeline/node_modules" ]; then
  echo "  Installing remote dependencies..."
  (cd "$ROOT/remote-loan-pipeline" && npm install --legacy-peer-deps)
fi

echo "  Starting remote (port 4201)..."
(cd "$ROOT/remote-loan-pipeline" && npm start) &
REMOTE_PID=$!

echo "  Waiting for remote to start..."
sleep 8

echo "  Starting shell (port 4200)..."
(cd "$ROOT/shell" && npm start) &
SHELL_PID=$!

echo ""
echo "  Both apps are starting. Opening shell at http://localhost:4200"
echo "  Press Ctrl+C to stop both."
echo ""

# Wait and forward signals
trap "kill $REMOTE_PID $SHELL_PID 2>/dev/null; exit 0" INT TERM
wait $SHELL_PID $REMOTE_PID
