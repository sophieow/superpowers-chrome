#!/bin/bash
# Compile a temporary copy so checks never replace the bundle used by live MCPs.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BUILD_ROOT="$(mktemp -d)"
cleanup() { rm -rf "$BUILD_ROOT"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

mkdir -p "$BUILD_ROOT/mcp"
cp -R "$ROOT/mcp/src" "$BUILD_ROOT/mcp/src"
cp "$ROOT/mcp/package.json" "$ROOT/mcp/tsconfig.json" "$BUILD_ROOT/mcp/"
# Copy dependencies too: esbuild embeds resolved module paths in the bundle.
# A symlink back to the checkout would create false differences.
cp -R "$ROOT/mcp/node_modules" "$BUILD_ROOT/mcp/node_modules"
if ! (cd "$BUILD_ROOT/mcp" && npm run build) > "$BUILD_ROOT/build.log" 2>&1; then
  cat "$BUILD_ROOT/build.log" >&2
  echo "ERROR: bundle verification build failed; existing mcp/dist is unchanged." >&2
  exit 1
fi

if ! diff -r "$ROOT/mcp/dist" "$BUILD_ROOT/mcp/dist" > "$BUILD_ROOT/diff.log" 2>&1; then
  echo "ERROR: mcp/dist/ is stale. Run 'npm run build' and commit the result."
  head -20 "$BUILD_ROOT/diff.log"
  exit 1
fi
echo "Bundle is fresh."
