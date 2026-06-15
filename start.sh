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
echo "    Loan pipeline MFE  →  http://localhost:4201"
echo "    MF + WC MFE        →  http://localhost:4204"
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

if [ ! -d "$ROOT/remote-mf-wc/node_modules" ]; then
  echo "  Installing mf-wc remote dependencies..."
  (cd "$ROOT/remote-mf-wc" && npm install --legacy-peer-deps)
fi

echo "  Starting remote loan-pipeline (port 4201)..."
(cd "$ROOT/remote-loan-pipeline" && npm start) &
REMOTE_PID=$!

echo "  Starting remote mf-wc (port 4204)..."
(cd "$ROOT/remote-mf-wc" && npm start) &
MFWC_PID=$!

echo "  Waiting for remotes to start..."
sleep 8

echo "  Starting shell (port 4200)..."
(cd "$ROOT/shell" && npm start) &
SHELL_PID=$!

echo ""
echo "  All apps are starting. Opening shell at http://localhost:4200"
echo "  Press Ctrl+C to stop them."
echo ""

# Wait and forward signals
trap "kill $REMOTE_PID $MFWC_PID $SHELL_PID 2>/dev/null; exit 0" INT TERM
wait $SHELL_PID $REMOTE_PID $MFWC_PID
