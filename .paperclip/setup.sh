#!/usr/bin/env bash
# Sets up and starts Paperclip for the Stack-Chan project.
#
# Prerequisites:
#   - Node.js 20+, pnpm 9.15+
#   - PostgreSQL running (or set DATABASE_URL for an external instance)
#   - ANTHROPIC_API_KEY in environment (for Claude agent)
#
# Run from the repo root: bash .paperclip/setup.sh
set -e

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUGIN_DIR="/opt/hermes-plugin"
DB_URL="${DATABASE_URL:-postgresql://paperclip:paperclip@localhost:5432/paperclip}"

echo "==> Checking prerequisites..."
node --version
pnpm --version 2>/dev/null || npm --version

echo ""
echo "==> Installing Paperclip CLI (if needed)..."
npm install -g paperclipai opencode-ai hermes-paperclip-adapter 2>&1 | tail -3

echo ""
echo "==> Running Paperclip onboarding (first run only)..."
paperclipai onboard --yes 2>/dev/null || true

echo ""
echo "==> Building Hermes plugin adapter..."
mkdir -p "$PLUGIN_DIR/dist/server" "$PLUGIN_DIR/dist/shared"

# Install plugin dependencies
cd "$PLUGIN_DIR"
npm install @paperclipai/adapter-utils @paperclipai/plugin-sdk picocolors hermes-paperclip-adapter 2>&1 | tail -3

# Copy server modules from hermes-paperclip-adapter
HERMES_SRC="$PLUGIN_DIR/node_modules/hermes-paperclip-adapter/dist"
cp "$HERMES_SRC"/server/*.js "$PLUGIN_DIR/dist/server/" 2>/dev/null || true
cp "$HERMES_SRC"/shared/*.js "$PLUGIN_DIR/dist/shared/" 2>/dev/null || true
cp "$HERMES_SRC"/index.js "$PLUGIN_DIR/dist/" 2>/dev/null || true

# Write package.json
cat > "$PLUGIN_DIR/package.json" << 'PKG'
{
  "name": "hermes-paperclip-adapter",
  "version": "0.3.0",
  "type": "module",
  "paperclipPlugin": { "manifest": "./dist/manifest.js" },
  "dependencies": {
    "@paperclipai/adapter-utils": "^2026.325.0",
    "@paperclipai/plugin-sdk": "*",
    "picocolors": "^1.1.0"
  }
}
PKG

# Write manifest
cat > "$PLUGIN_DIR/dist/manifest.js" << 'MANIFEST'
export default {
  id: "hermes-paperclip-adapter", apiVersion: 1, version: "0.3.0",
  displayName: "Hermes Agent", author: "Nous Research",
  description: "Run Hermes Agent as a managed employee in a Paperclip company.",
  categories: ["connector"], capabilities: ["environment.drivers.register"],
  entrypoints: { worker: "./dist/worker.js" },
  environmentDrivers: [{
    driverKey: "hermes_local", displayName: "Hermes Agent (local)",
    configSchema: { type: "object", properties: {
      hermesCommand: { type: "string" }, model: { type: "string" },
      provider: { type: "string" }, timeoutSec: { type: "number" },
      graceSec: { type: "number" }, persistSession: { type: "boolean" },
    }},
  }],
};
MANIFEST

# Write worker
cat > "$PLUGIN_DIR/dist/worker.js" << 'WORKER'
import { runWorker } from "@paperclipai/plugin-sdk";
import { execute, testEnvironment } from "./server/index.js";
import manifest from "./manifest.js";
const plugin = {
  manifest,
  definition: {
    async setup(_ctx) {},
    onEnvironmentProbe: async (p) => { try { await testEnvironment(p); return { ok: true }; } catch(e) { return { ok: false, message: String(e?.message ?? e) }; } },
    onEnvironmentExecute: async (p) => execute(p),
  },
};
runWorker(plugin, import.meta.url);
WORKER

cd "$REPO_ROOT"

echo ""
echo "==> Starting Paperclip..."
DATABASE_URL="$DB_URL" paperclipai run &
sleep 20

echo ""
echo "==> Installing Hermes plugin..."
DATABASE_URL="$DB_URL" paperclipai plugin install "$PLUGIN_DIR" 2>/dev/null || \
  DATABASE_URL="$DB_URL" paperclipai plugin enable hermes-paperclip-adapter 2>/dev/null || true

echo ""
echo "==> Setup complete!"
echo "    Dashboard: http://127.0.0.1:3100"
echo "    Create agents via the UI or API at http://127.0.0.1:3100/api"
echo ""
echo "    Agents configured in .paperclip/agents.json:"
cat "$REPO_ROOT/.paperclip/agents.json" | python3 -c \
  "import json,sys; [print(f\"      - {a['name']} ({a['title']}) via {a['adapterType']}\") for a in json.load(sys.stdin)['agents']]"
