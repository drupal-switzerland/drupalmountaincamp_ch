#!/usr/bin/env bash
# Runs `bun audit` on the frontend and fails on every advisory that is not in
# scripts/ci/frontend-audit-known.txt. Known advisories that no longer apply
# are printed, so that they can be removed from the list.
#
# Reads package.json and bun.lock only, no install. Also fails when the audit
# cannot run. Needs bun and jq.
#
# Usage: scripts/ci/check-frontend-audit.sh [frontend directory] [known list]
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
FRONTEND_DIR="${1:-$ROOT_DIR/frontend}"
KNOWN_FILE="${2:-$ROOT_DIR/scripts/ci/frontend-audit-known.txt}"

known="$(sed -e 's/#.*//' -e 's/[[:space:]]//g' -e '/^$/d' "$KNOWN_FILE" | sort -u)"

# bun audit exits 1 for advisories and for a failed request. Only a completed
# audit prints a JSON object.
report="$(bun audit --json --cwd="$FRONTEND_DIR" || true)"
if ! jq -es 'length == 1 and (.[0] | type == "object")' <<<"$report" >/dev/null; then
  echo "bun audit did not complete."
  exit 1
fi

found="$(jq -r '
  to_entries[] | .key as $package | .value[]
  | [(.url | split("/") | last), $package, .severity, .title]
  | @tsv
' <<<"$report" | sort -u)"

is_listed() {
  grep -qxF -- "$1" <<<"$2"
}

new=0
while IFS=$'\t' read -r id package severity title; do
  if [[ -z "$id" ]] || is_listed "$id" "$known"; then
    continue
  fi
  echo "New: $id $package ($severity) $title"
  new=$((new + 1))
done <<<"$found"

found_ids="$(cut -f1 <<<"$found")"
while IFS= read -r id; do
  if [[ -n "$id" ]] && ! is_listed "$id" "$found_ids"; then
    echo "No longer reported, remove from the list: $id"
  fi
done <<<"$known"

echo "$new new advisories."
[[ $new -eq 0 ]]
