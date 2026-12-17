#!/usr/bin/env bash
# Compares every package in a composer.lock that is installed from a git
# branch with the newest commit of that branch. Dependabot ignores them
# (.github/dependabot.yml) and `composer audit` only reports advisories.
#
# Exits 1 when a package is behind its branch, or when a branch cannot be
# read. Needs git and jq.
#
# Usage: scripts/ci/check-pinned-modules.sh [composer.lock]
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
LOCK_FILE="${1:-$ROOT_DIR/drupal/composer.lock}"
READ_TIMEOUT_SECONDS=60

# Composer writes a branch as dev-<branch>, or as <branch>-dev when the branch
# is a version. A branch alias is not part of the version in the lockfile.
branch_packages() {
  jq -r '
    (.packages + ."packages-dev")[]
    | select(.version | startswith("dev-") or endswith("-dev"))
    | [.name, (.version | ltrimstr("dev-") | rtrimstr("-dev")), .source.url, .source.reference]
    | @tsv
  ' "$LOCK_FILE"
}

newest_commit() {
  GIT_TERMINAL_PROMPT=0 timeout "$READ_TIMEOUT_SECONDS" \
    git ls-remote --exit-code "$1" "refs/heads/$2" | cut -f1
}

packages="$(branch_packages)"
checked=0
behind=0
unread=0

while IFS=$'\t' read -r name branch url locked; do
  if [[ -z "$name" ]]; then
    continue
  fi
  checked=$((checked + 1))
  if ! newest="$(newest_commit "$url" "$branch")"; then
    echo "$name: cannot read branch $branch of $url"
    unread=$((unread + 1))
  elif [[ "$newest" != "$locked" ]]; then
    echo "$name: locked at ${locked:0:12}, branch $branch is at ${newest:0:12}"
    behind=$((behind + 1))
  fi
done <<<"$packages"

echo "$checked packages checked, $behind behind, $unread not readable."
[[ $((behind + unread)) -eq 0 ]]
