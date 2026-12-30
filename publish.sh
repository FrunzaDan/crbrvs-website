#!/usr/bin/env bash
# Builds (./build.sh), then puts the finished site in output/site/ (git-ignored, replaced on
# every run). It only makes local files and deploys nothing.
# The build folder comes from firebase.json (hosting.public).
# It runs no checks or tests: for those, run ./build-test.sh first.
# Options: -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/common.sh
source "$ROOT_DIR/scripts/common.sh"
OUT_DIR="$ROOT_DIR/output/site"

usage() { echo "Usage: $0   (checks and tests: ./build-test.sh)"; }
for arg in "$@"; do
  case "$arg" in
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

step "[1/2] Building (build.sh)"
run_script build.sh

step "[2/2] Copying the site to output/site"
BUILD_DIR="$(node -p 'JSON.parse(require("node:fs").readFileSync("firebase.json", "utf8")).hosting.public')"
if [[ ! -f "$BUILD_DIR/index.html" ]]; then
  echo "The build made no $BUILD_DIR/index.html. The previous output, if any, is unchanged." >&2
  exit 1
fi
# Made in a staging folder, which replaces the previous site only when it is complete.
STAGE_DIR="$ROOT_DIR/output/.staging"
cleanup() { rm -rf "$STAGE_DIR"; }
rm -rf "$STAGE_DIR"
mkdir -p "$STAGE_DIR"
cp -R "$BUILD_DIR/." "$STAGE_DIR/"
rm -rf "$OUT_DIR"
mv "$STAGE_DIR" "$OUT_DIR"

finish "the finished site is in $OUT_DIR" "nothing is online yet. To put it online: firebase deploy --only hosting"
