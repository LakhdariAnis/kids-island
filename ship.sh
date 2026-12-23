#!/usr/bin/env bash
# Copies the committed game to the folder the kids play from. Their open page then shows the gift.
# Usage: ./ship.sh [git ref]    ./ship.sh first-version  puts the first game back
set -euo pipefail
cd "$(dirname "$0")"
ref=${1:-HEAD}
live=${KIDS_LIVE:-$HOME/Documents/kids}
[ -z "$(git status --porcelain)" ] || { echo "Not shipped: commit your changes first."; exit 1; }
now=$(grep -oE '[0-9]+' "$live/version.js")
next=$((now + 1))
tmp=$(mktemp -d)
trap 'rm -rf "${tmp:?}"' EXIT
git archive "$ref:game" | tar -x -C "$tmp"
sed -i "s/^const VERSION = [0-9]*;/const VERSION = $next;/" "$tmp/index.html"
# Without this number the gift would open again and again.
grep -q "^const VERSION = $next;" "$tmp/index.html" || { echo "Not shipped: const VERSION is missing in game/index.html."; exit 1; }
cp -r "$tmp/." "$live/"
echo "window.LATEST = $next;" > "$live/version.js"   # last, this line opens the gift
echo "Shipped $ref as version $next to $live"
