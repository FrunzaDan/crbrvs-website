#!/usr/bin/env bash
# Checks formatting and linting and runs the unit tests, without the production build. Installs the
# dependencies first if node_modules is missing or older than package-lock.json.
# ./build-test.sh is the same after a full build (./build.sh).
# Options: --skip-tests skips only the tests; --build runs ./build.sh first (./build-test.sh does that); -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/common.sh
source "$ROOT_DIR/scripts/common.sh"

usage() {
  echo "Usage: ./test.sh [--skip-tests]         checks and tests only"
  echo "       ./build-test.sh [--skip-tests]   builds everything first"
  echo "  --skip-tests  skip the tests, keep the other checks"
}

BUILD=0
SKIP_TESTS=0
for arg in "$@"; do
  case "$arg" in
    --build)
      BUILD=1
      SCRIPT_NAME=build-test.sh
      ;;
    --skip-tests) SKIP_TESTS=1 ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $arg" >&2
      usage >&2
      exit 1
      ;;
  esac
done

cd "$ROOT_DIR"

if [[ "$BUILD" -eq 1 ]]; then
  step "[1/4] Building everything (build.sh)"
  run_script build.sh
else
  step "[1/4] Checking dependencies"
  need_node_for_angular
  npm_packages
fi

step "[2/4] Checking formatting" \
  "run: npm run format. It corrects the files listed above."
npm run format:check

step "[3/4] Linting" \
  "run: npm run lint -- --fix. Correct by hand what is left."
npm run lint

step "[4/4] Running Angular tests" \
  "each failed test is named above, with what it expected and what it got."
if [[ "$SKIP_TESTS" -eq 1 ]]; then
  skipped "--skip-tests"
else
  npm test -- --watch=false
fi

if [[ "$SKIP_TESTS" -eq 1 ]]; then
  finish "all checks passed. The tests were skipped (--skip-tests)."
else
  finish "all checks and tests passed."
fi
