#!/usr/bin/env bash
set -euo pipefail
# Backups live outside the project work tree: a copy of .claude/ left in the project gets committed
# by `git add -A` (#346). Same rule as cli/lib/backup-dir.js.
#
#   BEAR_CRAFT_BACKUP_DIR  -> exact root (tests, custom location)
#   XDG_CACHE_HOME         -> $XDG_CACHE_HOME/bear-craft/backups
#   otherwise              -> ~/.cache/bear-craft/backups

bear_backup_root() {
    if [[ -n "${BEAR_CRAFT_BACKUP_DIR:-}" ]]; then
        echo "$BEAR_CRAFT_BACKUP_DIR"
    else
        echo "${XDG_CACHE_HOME:-$HOME/.cache}/bear-craft/backups"
    fi
}

# bear_backup_dir <project-dir> [stamp]
# Creates (mode 0700) and prints <root>/<project path, "/" -> "-">/<stamp>, with a numeric suffix
# when that directory already exists (several scripts back up in the same second).
bear_backup_dir() {
    local project_dir="$1" stamp="${2:-$(date +%Y%m%d-%H%M%S)}" abs base dir n=1
    abs="$(cd "$project_dir" 2>/dev/null && pwd -P)" || return 1
    base="$(bear_backup_root)/${abs//\//-}"
    dir="$base/$stamp"
    while [[ -e "$dir" ]]; do
        n=$((n + 1))
        dir="$base/$stamp-$n"
    done
    (umask 077 && mkdir -p "$dir") || return 1
    echo "$dir"
}
