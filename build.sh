#!/usr/bin/env bash
# Installs the dependencies and makes the production build (dist/). No checks or tests:
# ./build-test.sh runs this script, then all of them.
# Options: -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/common.sh
source "$ROOT_DIR/scripts/common.sh"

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

step "[1/3] Checking prerequisites"
need_node_for_angular

step "[2/3] Installing dependencies" \
  "usually this is the internet connection: check it."
npm ci

step "[3/3] Building Angular app" \
  "correct the errors listed above."
npm run build

finish "everything is built." "./run.sh starts the app, ./test.sh checks and tests it"
