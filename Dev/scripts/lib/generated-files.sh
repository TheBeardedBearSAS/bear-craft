#!/bin/bash
set -euo pipefail
# generated-files.sh — tell the files Bear Craft wrote in .claude/ from the user's own.
#
# A project may have its own files under the names we use. Each file we write is therefore recorded with its
# checksum in .claude/.bear-craft-generated:
#   recorded, same checksum  -> ours, may be replaced
#   recorded, other checksum -> edited since: the user's, kept
#   not recorded             -> the user's, kept, unless a version without the record (<= 11.2.1) wrote it:
#     - same content as the file about to be written, or a rule of shipped-rules.cksum: ours, replaced;
#     - INDEX.md and context.yaml with our title, and the files of an installation by copy
#       (detect_unrecorded_copy): ours or edited, nothing tells them apart. Saved outside the project, replaced.
# A symbolic link is never ours.
#
# Usage (sourced), <name> being relative to .claude/:
#   may_write_generated <target_dir> <name> <dry_run> [checksum of the new content] || return 0
#   ... write .claude/<name> ...
#   record_generated <target_dir> <name>
# or, for files copied as is: copy_shipped / copy_shipped_dir.
#
# OVERWRITE_USER_FILES=true (an explicit --force) skips the check.
# KEEP_CLAUDE_MD=true (--keep-claude-md) leaves an existing CLAUDE.md alone, even one we generated.
# The names kept are added to KEPT_USER_FILES; warn_kept_user_files prints them once.

GENERATED_RECORD=".bear-craft-generated"
KEPT_USER_FILES=()
COPIED_COUNT=0

_GENERATED_LIB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# Checksums of every rule shipped before the record existed (all languages). Frozen: later rules are recorded.
SHIPPED_RULES="$_GENERATED_LIB_DIR/shipped-rules.cksum"

if ! type bear_backup_dir &>/dev/null; then
    # shellcheck source=backup-dir.sh
    source "$_GENERATED_LIB_DIR/backup-dir.sh"
fi

# Checksum of stdin. Line endings are ignored: git may check the file out with CRLF.
generated_checksum() {
    tr -d '\r' | cksum | awk '{ print $1 "-" $2 }'
}

_recorded_checksum() {
    local record="$1/.claude/$GENERATED_RECORD"
    [[ -f "$record" ]] || return 0
    tr -d '\r' < "$record" | awk -v name="$2" '$1 == name { print $2 }'
}

# Copy .claude/<name> to the backup folder, outside the project (one folder per run); fails when it cannot.
save_outside_project() {
    local target_dir="$1" name="$2" saved
    GENERATED_BACKUP_DIR="${GENERATED_BACKUP_DIR:-$(bear_backup_dir "$target_dir")}" || return 1
    saved="$GENERATED_BACKUP_DIR/.claude/$name"
    mkdir -p "$(dirname "$saved")" && cp "$target_dir/.claude/$name" "$saved" || return 1
    echo "  Previous .claude/$name saved: $saved"
}

# Before writing the commands of <namespace>: were they copied by a version without the record?
detect_unrecorded_copy() {
    local target_dir="$1" namespace="$2" record="$1/.claude/$GENERATED_RECORD"
    UNRECORDED_COPY=false
    [[ -d "$target_dir/.claude/commands/bear-$namespace" ]] || return 0
    if [[ ! -f "$record" ]] || ! grep -q "^commands/bear-$namespace/" "$record"; then
        UNRECORDED_COPY=true
    fi
}

# Written by a version without the record, but possibly edited since?
_maybe_unrecorded() {
    case "$2" in
        CLAUDE.md | rules/* | references/*) return 1 ;;
        INDEX.md | context.yaml)
            head -n 1 "$1" | grep -qE '^# (Bear|Claude)-Craft (Rules Index|Context Configuration)' ;;
        *) [[ "${UNRECORDED_COPY:-false}" = "true" ]] ;;
    esac
}

may_write_generated() {
    local target_dir="$1" name="$2" dry_run="${3:-false}" new_checksum="${4:-}"
    local file="$target_dir/.claude/$name" recorded current kept
    [[ -e "$file" || -L "$file" ]] || return 0
    [[ "$name" != "CLAUDE.md" || "${KEEP_CLAUDE_MD:-false}" != "true" ]] || return 1
    [[ "${OVERWRITE_USER_FILES:-false}" != "true" ]] || return 0

    if [[ -f "$file" && ! -L "$file" ]]; then
        current="$(generated_checksum < "$file")"
        recorded="$(_recorded_checksum "$target_dir" "$name")"
        [[ "$current" != "$new_checksum" && "$current" != "$recorded" ]] || return 0
        if [[ -z "$recorded" ]]; then
            if [[ "$name" == rules/* ]] && grep -qxF -- "$current" "$SHIPPED_RULES"; then
                return 0
            elif _maybe_unrecorded "$file" "$name"; then
                if [[ "$dry_run" = "true" ]] || save_outside_project "$target_dir" "$name"; then
                    return 0
                fi
            fi
        fi
    fi
    for kept in ${KEPT_USER_FILES[@]+"${KEPT_USER_FILES[@]}"}; do
        [[ "$kept" != ".claude/$name" ]] || return 1
    done
    KEPT_USER_FILES+=(".claude/$name")
    return 1
}

record_generated() {
    local target_dir="$1" name="$2"
    local record="$target_dir/.claude/$GENERATED_RECORD" others=""
    if [[ -f "$record" ]]; then
        others="$(tr -d '\r' < "$record" | awk -v name="$name" '!/^#/ && NF && $1 != name')"
    fi
    {
        echo "# Files written by Bear Craft, with their checksum. Once edited, a file is yours and is never replaced."
        [[ -z "$others" ]] || printf '%s\n' "$others"
        echo "$name $(generated_checksum < "$target_dir/.claude/$name")"
    } > "$record"
}

# copy_shipped <target_dir> <source file> <name>
copy_shipped() {
    local target_dir="$1" src="$2" name="$3"
    may_write_generated "$target_dir" "$name" false "$(generated_checksum < "$src")" || return 0
    mkdir -p "$(dirname "$target_dir/.claude/$name")"
    cp "$src" "$target_dir/.claude/$name"
    record_generated "$target_dir" "$name"
    COPIED_COUNT=$((COPIED_COUNT + 1))
}

# copy_shipped_dir <target_dir> <folder in .claude/> <source dir>... : the *.md of each source, the last one winning.
# COPIED_COUNT is the number of files written.
copy_shipped_dir() {
    local target_dir="$1" folder="$2" dir later file name
    shift 2
    COPIED_COUNT=0
    while [[ $# -gt 0 ]]; do
        dir="$1"
        shift
        for file in "$dir"/*.md; do
            [[ -f "$file" ]] || continue
            name="$(basename "$file")"
            for later in "$@"; do
                [[ ! -f "$later/$name" ]] || continue 2
            done
            copy_shipped "$target_dir" "$file" "$folder/$name"
        done
    done
}

# warn_kept_user_files [what to run to get our version]
warn_kept_user_files() {
    [[ ${#KEPT_USER_FILES[@]} -gt 0 ]] || return 0
    local list
    list="$(printf '%s, ' "${KEPT_USER_FILES[@]}")"
    log_warning "Kept your files: ${list%, } (written or edited by you, or generated by 11.2.1 or earlier). To get the Bear Craft version, rename yours and run ${1:-bear-craft update}."
    KEPT_USER_FILES=()
}
