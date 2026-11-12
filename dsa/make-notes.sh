#!/bin/bash
# Turns a lesson's notes.md into notes.pdf and notes.docx, using only Chrome and macOS's built-in textutil.
# Usage:  ./dsa/make-notes.sh dsa/02-linked-list
set -euo pipefail

LESSON="${1:?give a lesson folder, e.g. dsa/02-linked-list}"
cd "$LESSON"
[ -f index.html ] && [ -f notes.md ] || { echo "Need index.html and notes.md in $LESSON"; exit 1; }

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT=8733
TMP="$(mktemp -d)"

# The page fetches notes.md, which browsers block on file://, so serve the folder locally for a moment.
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null; wait $SERVER 2>/dev/null || true; rm -rf "$TMP"' EXIT  # wait hides bash's "Terminated" notice
sleep 1
kill -0 $SERVER 2>/dev/null || { echo "Port $PORT is busy (another server running?). Stop it and try again."; exit 1; }

URL="http://127.0.0.1:$PORT/index.html?print"
FLAGS=(--headless=new --disable-gpu --virtual-time-budget=10000 --user-data-dir="$TMP/profile")

"$CHROME" "${FLAGS[@]}" --no-pdf-header-footer --print-to-pdf="$PWD/notes.pdf" "$URL" 2>/dev/null
"$CHROME" "${FLAGS[@]}" --dump-dom "$URL" 2>/dev/null > "$TMP/notes.html"

# Stop if the notes never rendered (e.g. no internet for the Markdown library).
grep -q 'data-ready="yes"' "$TMP/notes.html" || { echo "Notes did not render; check your internet connection."; exit 1; }

textutil -convert docx -output "$PWD/notes.docx" "$TMP/notes.html"
echo "Made $LESSON/notes.pdf and $LESSON/notes.docx"
