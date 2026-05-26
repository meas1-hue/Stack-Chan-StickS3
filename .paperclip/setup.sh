#!/usr/bin/env bash
# Sets up and starts Paperclip for the Stack-Chan project.
# Run from the repo root: bash .paperclip/setup.sh

set -e

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Checking prerequisites..."
node --version
pnpm --version

echo ""
echo "==> Installing Paperclip (if not already installed)..."
# Onboard installs paperclip globally and initialises the database
npx paperclipai onboard --yes

echo ""
echo "==> Registering agents from .paperclip/agents.json..."
npx paperclipai agents import "$REPO_ROOT/.paperclip/agents.json" \
  --cwd "$REPO_ROOT" || true

echo ""
echo "==> Paperclip setup complete."
echo "    Start the dashboard: npx paperclipai start"
echo "    Default URL: http://localhost:3001"
