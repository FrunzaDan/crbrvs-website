#!/usr/bin/env bash
# Publishes the site: runs the full check (./build-test.sh), then deploys the fresh production
# build to Firebase Hosting. The project comes from .firebaserc, the folder from firebase.json.
# Before the full check it makes sure that you are logged in and that the project exists, and
# asks you to type the project id.
# Options:
#   --dry-run      full check and output check only: no contact with Firebase, nothing deployed
#   --skip-checks  only build, without the format check, lint and tests
#   --yes          don't ask for the project id (needed when there is no terminal)
#   -h, --help
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

DRY_RUN=0
SKIP_CHECKS=0
YES=0
usage() { echo "Usage: $0 [--dry-run] [--skip-checks] [--yes]"; }
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --skip-checks) SKIP_CHECKS=1 ;;
    --yes) YES=1 ;;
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

echo "==> [1/5] Checking prerequisites"
required=(node npm)
[[ "$DRY_RUN" -eq 1 ]] || required+=(firebase)
missing=()
for cmd in "${required[@]}"; do
  command -v "$cmd" >/dev/null 2>&1 || missing+=("$cmd")
done
if [[ ${#missing[@]} -gt 0 ]]; then
  echo "Missing required tool(s): ${missing[*]}" >&2
  echo "  - Node.js (includes npm): https://nodejs.org/" >&2
  echo "  - Firebase CLI: npm install -g firebase-tools" >&2
  exit 1
fi

# Prints a value of a JSON file, for example: json_value firebase.json hosting.public
json_value() {
  node -e '
    const [file, path] = process.argv.slice(1);
    const json = JSON.parse(require("node:fs").readFileSync(file, "utf8"));
    const value = path.split(".").reduce((node, key) => node?.[key], json);
    if (typeof value !== "string" || !value) {
      console.error(`${file} has no ${path}`);
      process.exit(1);
    }
    console.log(value);
  ' "$1" "$2"
}
PROJECT="$(json_value .firebaserc projects.default)"
OUTPUT_DIR="$(json_value firebase.json hosting.public)"

echo "==> [2/5] Checking Firebase project $PROJECT"
if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "    Skipped (--dry-run)"
else
  # Read-only. With --json the CLI writes its result, or its error, to stdout.
  if ! projects="$(firebase projects:list --json </dev/null)"; then
    echo "Could not list your Firebase projects. If you are not logged in: firebase login" >&2
    echo "$projects" >&2
    exit 1
  fi
  found="$(node -e '
    const { result } = JSON.parse(process.argv[1]);
    console.log(result.some((project) => project.projectId === process.argv[2]) ? "yes" : "no");
  ' "$projects" "$PROJECT")"
  if [[ "$found" != yes ]]; then
    echo "Firebase project $PROJECT (.firebaserc) does not exist, or your account has no access to it." >&2
    echo "  - Your account: firebase login:list. Its projects: firebase projects:list" >&2
    echo "  - If the project was deleted, create a new one and put its id in .firebaserc." >&2
    exit 1
  fi
fi

if [[ -n "$(git status --porcelain 2>/dev/null || true)" ]]; then
  echo "    Warning: the working tree has uncommitted changes; they will be part of the build." >&2
fi

echo "==> [3/5] Confirming"
if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "    Skipped (--dry-run)"
elif [[ "$YES" -eq 1 ]]; then
  echo "    Skipped (--yes)"
elif [[ ! -t 0 ]]; then
  echo "No terminal to confirm on. Pass --yes to deploy to $PROJECT without asking." >&2
  exit 1
else
  answer=""
  read -r -p "    This replaces the live site. Type the project id ($PROJECT) to continue: " answer || true
  if [[ "$answer" != "$PROJECT" ]]; then
    echo "Not confirmed. Nothing was deployed." >&2
    exit 1
  fi
fi

if [[ "$SKIP_CHECKS" -eq 1 ]]; then
  echo "==> [4/5] Building only (--skip-checks)"
  "$ROOT_DIR/build.sh"
else
  echo "==> [4/5] Running the full check (build-test.sh)"
  "$ROOT_DIR/build-test.sh"
fi
if [[ ! -f "$OUTPUT_DIR/index.html" ]]; then
  echo "The build made no $OUTPUT_DIR/index.html. Nothing was deployed." >&2
  exit 1
fi

echo "==> [5/5] Deploying $OUTPUT_DIR to Firebase Hosting ($PROJECT)"
if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "    Skipped (--dry-run). Would run: firebase deploy --only hosting --project $PROJECT"
  echo "==> Dry run complete. Nothing was deployed."
else
  firebase deploy --only hosting --project "$PROJECT"
  echo "==> Published to $PROJECT."
fi
