#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

log() { printf 'ok: %s\n' "$*"; }
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
bounded() { printf 'bounded: %s\n' "$*"; }

SITE_ROOT="apps/cross-host-benchmark-site"
WORKFLOW=".github/workflows/deploy-pages.yml"
OUT="$SITE_ROOT/out"

if [[ ! -d "$SITE_ROOT" ]]; then
  bounded "no checked-in Pages site found at $SITE_ROOT; nothing to check"
  exit 0
fi

required_site_files=(
  "$SITE_ROOT/package.json"
  "$SITE_ROOT/build.mjs"
  "$SITE_ROOT/data.mjs"
  "$SITE_ROOT/test/site.test.mjs"
  "$SITE_ROOT/static/site.css"
  "$SITE_ROOT/static/site.js"
  "$SITE_ROOT/static/theme.js"
  "$SITE_ROOT/static/icon.svg"
  "$SITE_ROOT/static/fonts/OFL.txt"
  "$SITE_ROOT/generated/manifest.json"
  "$SITE_ROOT/generated/copilot-snapshots.json"
  "$SITE_ROOT/generated/cursor-snapshots.json"
)

for path in "${required_site_files[@]}"; do
  [[ -f "$path" ]] || fail "missing required Pages file: $path"
  log "$path"
done

[[ -f "$WORKFLOW" ]] || fail "missing Pages deploy workflow: $WORKFLOW"
log "$WORKFLOW"

grep -Eq 'actions/upload-pages-artifact@v[0-9]+' "$WORKFLOW" \
  || fail "deploy workflow must use actions/upload-pages-artifact"
grep -Eq 'actions/deploy-pages@v[0-9]+' "$WORKFLOW" \
  || fail "deploy workflow must use actions/deploy-pages"
grep -q "$OUT" "$WORKFLOW" \
  || fail "deploy workflow must upload $OUT"
grep -q 'validate-cross-host-benchmark-data\.mjs' "$WORKFLOW" \
  || fail "deploy workflow must validate the benchmark data before it builds the site"
log "deploy workflow validates the data and uses official Pages artifact/deploy actions"

# The build has no dependencies and takes about a second, so the pages themselves are checked.
node "$SITE_ROOT/build.mjs" >/dev/null || fail "the site does not build: node $SITE_ROOT/build.mjs"
for page in index.html history/index.html methodology/index.html 404.html history.html methodology.html; do
  [[ -f "$OUT/$page" ]] || fail "missing page: $OUT/$page"
  log "$OUT/$page"
done

grep -q '<h1>.*oh-my-copilot' "$OUT/index.html" \
  || fail "front page must lead with the name oh-my-copilot"
grep -q 'href="methodology/"' "$OUT/index.html" \
  || fail "front page must link to the methodology page"
grep -q 'href="history/"' "$OUT/index.html" \
  || fail "front page must link to the history page"
grep -q '>Benchmark docs<' "$OUT/index.html" \
  || fail "front page must keep the Benchmark docs link"
grep -q '>References<' "$OUT/index.html" \
  || fail "front page must keep the References link"
grep -q 'https://peterponyu.github.io/oh-my-cursor/' "$OUT/index.html" \
  || fail "front page must link to the sister project oh-my-cursor"
grep -q 'cannot be weighed against each other' "$OUT/index.html" \
  || fail "front page must say that the totals of the two projects are not compared"
for label in outcome-comparable reporting-comparable not-comparable; do
  grep -q "$label" "$OUT/methodology/index.html" \
    || fail "methodology page must name the class $label"
done
log "pages keep their addresses, links, sister project and the limits of the comparison"
