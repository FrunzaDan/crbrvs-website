#!/usr/bin/env bash
# Starts the Angular dev server and opens the browser (Ctrl+C stops it). Installs the
# dependencies first if node_modules is missing or older than package-lock.json.
# Options: -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/common.sh
source "$ROOT_DIR/scripts/common.sh"

usage() { echo "Usage: $0"; }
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

step "[1/3] Checking prerequisites"
need_node_for_angular

# The dev server's port: angular.json, or Angular's default.
PORT="$(node -p 'Object.values(require("./angular.json").projects)[0].architect.serve.options?.port ?? 4200')"
need_free_port "$PORT" "http://localhost:$PORT"

step "[2/3] Checking dependencies"
npm_packages

step "[3/3] Starting Angular dev server on http://localhost:$PORT and opening the browser (Ctrl+C stops it)..."
npm start -- --open
