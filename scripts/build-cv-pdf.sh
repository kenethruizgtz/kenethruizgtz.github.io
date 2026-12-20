#!/usr/bin/env bash
# Prints /cv/ to public/keneth-ruiz-cv.pdf with headless Chrome. Run with: npm run cv:pdf
set -euo pipefail
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PORT=4329
npm run build >/dev/null
./node_modules/.bin/astro preview --port "$PORT" >/dev/null 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null; lsof -ti tcp:$PORT | xargs kill 2>/dev/null || true' EXIT
for _ in $(seq 1 30); do
  curl -sf "http://localhost:$PORT/cv/" >/dev/null && break
  sleep 0.5
done
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
  --print-to-pdf=public/keneth-ruiz-cv.pdf "http://localhost:$PORT/cv/" 2>/dev/null
echo "wrote public/keneth-ruiz-cv.pdf"
