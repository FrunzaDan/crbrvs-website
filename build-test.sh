#!/usr/bin/env bash
# The full check: builds the app (./build.sh), then checks formatting and linting and runs
# the unit tests. The build type-checks the app, the tests type-check the specs.
# Options: --skip-tests skips only the tests; -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

SKIP_TESTS=0
usage() { echo "Usage: $0 [--skip-tests]"; }
for arg in "$@"; do
  case "$arg" in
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

echo "==> [1/4] Building everything (build.sh)"
"$ROOT_DIR/build.sh"

echo "==> [2/4] Checking formatting"
npm run format:check

echo "==> [3/4] Linting"
npm run lint

echo "==> [4/4] Running Angular tests"
if [[ "$SKIP_TESTS" -eq 1 ]]; then
  echo "    Skipped (--skip-tests)"
else
  npm test -- --watch=false
fi

echo "==> Build and tests complete."
