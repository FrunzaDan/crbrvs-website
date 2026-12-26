#!/usr/bin/env bash
# Installs the dependencies and makes the production build (dist/). No checks or tests:
# ./build-test.sh runs this script, then all of them.
# Options: -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

usage() { echo "Usage: $0   (checks and tests: ./build-test.sh)"; }
for arg in "$@"; do
  case "$arg" in
    -h | --help)
      usage
      exit 0
      ;;
    --skip-tests)
      echo "build.sh runs no tests. For all checks without the tests: ./build-test.sh --skip-tests" >&2
      exit 1
      ;;
    *)
      echo "Unknown option: $arg" >&2
      usage >&2
      exit 1
      ;;
  esac
done

cd "$ROOT_DIR"

echo "==> [1/3] Checking prerequisites"
missing=()
for cmd in node npm; do
  command -v "$cmd" >/dev/null 2>&1 || missing+=("$cmd")
done
if [[ ${#missing[@]} -gt 0 ]]; then
  echo "Missing required tool(s): ${missing[*]}" >&2
  echo "  - Node.js (includes npm): https://nodejs.org/" >&2
  exit 1
fi

echo "==> [2/3] Installing dependencies"
npm ci

echo "==> [3/3] Building Angular app"
npm run build

echo "==> Build complete."
