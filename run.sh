#!/usr/bin/env bash
# Starts the Angular dev server and opens the browser (Ctrl+C stops it). Installs the
# dependencies first if node_modules is missing or older than package-lock.json.
# Options: -h, --help.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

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

# The dev server's port: angular.json, or Angular's default.
PORT="$(node -p 'Object.values(require("./angular.json").projects)[0].architect.serve.options?.port ?? 4200')"
for host in 127.0.0.1 ::1; do
  if (exec 3<>"/dev/tcp/$host/$PORT") 2>/dev/null; then
    echo "Port $PORT is already in use ($host). Is the app already running?" >&2
    if command -v lsof >/dev/null 2>&1; then
      lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >&2 || true
    fi
    exit 1
  fi
done

echo "==> [2/3] Checking dependencies"
# npm writes node_modules/.package-lock.json at the end of every install.
if [[ package-lock.json -nt node_modules/.package-lock.json ]]; then
  echo "    node_modules is missing or older than package-lock.json, installing dependencies..."
  npm ci
else
  echo "    Up to date"
fi

echo "==> [3/3] Starting Angular dev server on http://localhost:$PORT and opening the browser (Ctrl+C stops it)..."
npm start -- --open
