#!/usr/bin/env bash
# Replays every result the Web Basics lessons show, against the real tools, and compares with expected.json:
#   01  Apache's status codes (curl) and git's status after add / commit / push (a throwaway repo)
#   02–10  what headless Chrome does with the Crumb pages and their JavaScript (probe.html)
# The engine tests (tests/web-basics-engine.test.mjs) check the animations against the same expected.json.
#   ./web-basics/lab/check-labs.sh           compare      (needs ./web-basics/lab/lab.sh start, Chrome, git, internet for the Bootstrap and Tailwind CDNs)
#   ./web-basics/lab/check-labs.sh --record  write expected.json from what the tools answer now
set -euo pipefail
cd "$(dirname "$0")"
BASE=http://127.0.0.1:8260
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

echo "01 Web and tools: HTTP status codes and git"
{
  for p in / /menu.html /Menu.html /pages/visit.html /cakes.html; do
    printf '%s\t%s\n' "$p" "$(curl -s -o /dev/null -w '%{http_code}' "$BASE$p")"
  done
} > "$TMP/http.tsv"

(
  cd "$TMP" && git init -q --bare -b main origin.git && git clone -q origin.git site 2>/dev/null && cd site
  git config user.name lab && git config user.email lab@example.com
  echo '<h1>Crumb</h1>' > index.html && git add . && git commit -qm 'First page' && git push -q -u origin main 2>/dev/null
  st() { git status --short --branch; echo '---'; }
  echo '<h1>About</h1>' > about.html; st
  git add .; st
  git commit -qm 'Add about page'; st
  git push -q 2>/dev/null; st
  echo '<p>Fresh bread</p>' >> index.html; st
  git add .; st
) > "$TMP/git.txt"

echo "02 HTML basics · 03 Forms · 04 HTML5 · 05 CSS · 06 Bootstrap · 07 Tailwind · 08 JavaScript · 09 Data types · 10 Async: the browser probe"
"$CHROME" --headless=new --disable-gpu --user-data-dir="$TMP/chrome" --virtual-time-budget=15000 \
  --dump-dom "$BASE/_lab/probe.html" 2>/dev/null > "$TMP/probe.html"

node --input-type=module - "$TMP" "${1:-}" <<'EOF'
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [dir, mode] = process.argv.slice(2);
const html = readFileSync(`${dir}/probe.html`, 'utf8');
const raw = html.match(/<pre id="out">([\s\S]*?)<\/pre>/)?.[1]
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
if (!raw || !raw.startsWith('{')) { console.error('The probe did not finish:', raw?.slice(0, 200) ?? 'no output (is the lab running?)'); process.exit(1); }
const observed = {
  http: Object.fromEntries(readFileSync(`${dir}/http.tsv`, 'utf8').trim().split('\n').map(l => { const [p, s] = l.split('\t'); return [p, Number(s)]; })),
  git: readFileSync(`${dir}/git.txt`, 'utf8').split('---\n').filter(Boolean).map(s => s.trim().split('\n')),
  ...JSON.parse(raw),
};
const file = new URL('./expected.json', `file://${process.cwd()}/`);
if (mode === '--record') { writeFileSync(file, JSON.stringify(observed, null, 2) + '\n'); console.log('Wrote expected.json'); process.exit(0); }
const expected = JSON.parse(readFileSync(file, 'utf8'));
let n = 0, failed = 0;
const walk = (e, o, path) => {
  if (e && typeof e === 'object') { for (const k of Object.keys(e)) walk(e[k], o?.[k], `${path}.${k}`); return; }
  n++;
  try { assert.deepEqual(o, e); } catch { failed++; console.log(`FAIL ${path}: expected ${JSON.stringify(e)}, got ${JSON.stringify(o)}`); }
};
walk(expected, observed, 'lab');
console.log(failed ? `\n${failed} of ${n} checks failed` : `\nAll ${n} checks passed`);
process.exit(failed ? 1 : 0);
EOF
