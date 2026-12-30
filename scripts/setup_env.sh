#!/usr/bin/env bash
# Installs everything a fresh Linux container needs.
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v ffmpeg >/dev/null; then
  apt-get update && apt-get install -y ffmpeg
fi
node -e 'if (+process.versions.node.split(".")[0] < 20) { console.error("node 20+ required"); process.exit(1) }'

[ -d .venv ] || python3 -m venv .venv
.venv/bin/pip install -q -r requirements.txt
npm --prefix renderer ci
