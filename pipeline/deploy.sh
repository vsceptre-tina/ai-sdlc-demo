#!/usr/bin/env bash
# Safe deployment script template — requires environment variables:
# PRODUCTION_USER, PRODUCTION_HOST, PRODUCTION_PATH, ARTIFACT (optional)
set -euo pipefail
: "${PRODUCTION_HOST:?Need PRODUCTION_HOST}"
: "${PRODUCTION_USER:?Need PRODUCTION_USER}"
: "${PRODUCTION_PATH:?Need PRODUCTION_PATH}"

SSH_TARGET="${PRODUCTION_USER}@${PRODUCTION_HOST}"
LOCAL_DIR="$(cd "$(dirname "$0")/.." && pwd)"

usage() {
  echo "Usage: $0 [--dry-run] [--artifact <path>]"
  exit 2
}

DRY_RUN=0
ARTIFACT=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY_RUN=1; shift ;;
    --artifact) ARTIFACT="$2"; shift 2 ;;
    -h|--help) usage ;;
    *) echo "Unknown arg: $1"; usage ;;
  esac
done

echo "Starting deploy to $SSH_TARGET:$PRODUCTION_PATH (dry-run=$DRY_RUN)"

# If no artifact provided, use git archive or current directory tar
if [[ -z "$ARTIFACT" ]]; then
  TEMP_ARCHIVE="$(mktemp /tmp/deploy.XXXXXX.tar.gz)"
  echo "Creating archive of repository at $TEMP_ARCHIVE"
  tar -czf "$TEMP_ARCHIVE" -C "$LOCAL_DIR" .
  ARTIFACT="$TEMP_ARCHIVE"
  CLEANUP=1
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "DRY RUN: would rsync $ARTIFACT to $SSH_TARGET:$PRODUCTION_PATH"
else
  echo "Transferring artifact..."
  rsync -avz --delete "$ARTIFACT" "$SSH_TARGET:${PRODUCTION_PATH}/"
  echo "Running remote release steps (if any)..."
  ssh -o BatchMode=yes "$SSH_TARGET" "cd '${PRODUCTION_PATH}' && [ -x ./deploy-hooks/post-deploy ] && ./deploy-hooks/post-deploy || echo 'No remote post-deploy hook'"
  echo "Deployment complete."
fi

if [[ "${CLEANUP:-0}" -eq 1 ]]; then
  rm -f "$ARTIFACT"
fi
