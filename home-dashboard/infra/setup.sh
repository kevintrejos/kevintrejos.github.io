#!/usr/bin/env bash
# One-shot installer for the Mac mini. Run as the user that will own the dashboard.
# Idempotent — safe to re-run.

set -euo pipefail

REPO_DIR="${REPO_DIR:-$HOME/home-dashboard}"
LAUNCH_AGENTS="$HOME/Library/LaunchAgents"
LOGS="$HOME/Library/Logs/home-dashboard"

if [[ ! -d "$REPO_DIR" ]]; then
  echo "REPO_DIR=$REPO_DIR does not exist"
  exit 1
fi

mkdir -p "$LAUNCH_AGENTS" "$LOGS"

# Substitute CHANGE_ME → $USER in plists, copy into LaunchAgents/, load.
for src in "$REPO_DIR/infra/launch-agents/"*.plist; do
  name="$(basename "$src")"
  dst="$LAUNCH_AGENTS/$name"
  sed "s|CHANGE_ME|$USER|g" "$src" > "$dst"
  launchctl bootout "gui/$(id -u)/$(/usr/libexec/PlistBuddy -c 'Print :Label' "$dst")" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$dst"
done

echo "✔ launch agents loaded"
echo
echo "Next steps:"
echo "  1. cd $REPO_DIR && cp .env.example .env  (then fill in)"
echo "  2. (cd $REPO_DIR && npm install)"
echo "  3. (cd $REPO_DIR/apps/web && npm run build)"
echo "  4. swift build -c release --package-path $REPO_DIR/tools/calendar-bridge"
echo "  5. swift build -c release --package-path $REPO_DIR/tools/nowplaying"
echo "  6. brew install caddy hammerspoon sox whisper-cpp tailscale"
echo "  7. Wire \$HOME/.hammerspoon/init.lua → require 'home-dashboard.infra.hammerspoon.init'"
echo "  8. Open the dashboard once at http://localhost:3000/api/auth/google to grant Calendar."
echo "  9. Same for /api/auth/spotify."
echo " 10. Settings → Energy Saver → Prevent automatic sleeping when display is off"
