#!/usr/bin/env bats
# =============================================================================
# Tests for claude-accounts.sh
# Run: docker run --rm -v "$(pwd)/Tools:/mnt" bats/bats:latest /mnt/MultiAccount/tests/
# =============================================================================

SCRIPT_DIR="$(cd "$(dirname "$BATS_TEST_FILENAME")/.." && pwd)"
SCRIPT="$SCRIPT_DIR/claude-accounts.sh"

setup() {
    # Install jq if missing (Alpine-based bats image)
    if ! command -v jq &>/dev/null; then
        apk add --no-cache jq >/dev/null 2>&1 || true
    fi
    # Create isolated test environment
    export TEST_DIR=$(mktemp -d)
    export HOME="$TEST_DIR"
    export CLAUDE_PROFILES_DIR="$TEST_DIR/.claude-profiles"
    mkdir -p "$CLAUDE_PROFILES_DIR"
    export PATH="/usr/bin:/usr/local/bin:/bin:$PATH"
    # Create a minimal shell RC
    export SHELL="/bin/bash"
    touch "$TEST_DIR/.bashrc"
}

teardown() {
    rm -rf "$TEST_DIR"
}

# =============================================================================
# Version
# =============================================================================

@test "--version shows version" {
    run bash "$SCRIPT" --version
    [ "$status" -eq 0 ]
    [[ "$output" == "claude-accounts "* ]]
}

@test "-V shows version" {
    run bash "$SCRIPT" -V
    [ "$status" -eq 0 ]
    [[ "$output" == "claude-accounts "* ]]
}

@test "--json --version shows JSON" {
    run bash "$SCRIPT" --json --version
    [ "$status" -eq 0 ]
    echo "$output" | jq -e '.version' >/dev/null
}

# =============================================================================
# sanitize_name (tested via add)
# =============================================================================

@test "add sanitizes profile name (lowercase, remove spaces)" {
    run bash "$SCRIPT" add "My Profile"
    [ "$status" -eq 0 ]
    [ -d "$CLAUDE_PROFILES_DIR/my-profile" ]
}

@test "add sanitizes profile name (special chars)" {
    run bash "$SCRIPT" add "test@foo!bar"
    [ "$status" -eq 0 ]
    [ -d "$CLAUDE_PROFILES_DIR/testfoobar" ]
}

# =============================================================================
# Profile CRUD
# =============================================================================

@test "add creates profile directory" {
    run bash "$SCRIPT" add testprofile
    [ "$status" -eq 0 ]
    [ -d "$CLAUDE_PROFILES_DIR/testprofile" ]
}

@test "add sets permissions 0700" {
    run bash "$SCRIPT" add secureprofile
    [ "$status" -eq 0 ]
    local perms
    perms=$(stat -c '%a' "$CLAUDE_PROFILES_DIR/secureprofile" 2>/dev/null || stat -f '%Lp' "$CLAUDE_PROFILES_DIR/secureprofile")
    [ "$perms" = "700" ]
}

@test "add rejects duplicate profile" {
    bash "$SCRIPT" add duptest
    run bash "$SCRIPT" add duptest
    [ "$status" -ne 0 ]
}

@test "list shows profiles" {
    bash "$SCRIPT" add myprofile
    run bash "$SCRIPT" list
    [ "$status" -eq 0 ]
    [[ "$output" == *"myprofile"* ]]
}

@test "rm deletes profile with --force" {
    bash "$SCRIPT" add todelete
    [ -d "$CLAUDE_PROFILES_DIR/todelete" ]
    run bash "$SCRIPT" rm todelete --force
    [ "$status" -eq 0 ]
    [ ! -d "$CLAUDE_PROFILES_DIR/todelete" ]
}

@test "rm creates backup before deletion" {
    bash "$SCRIPT" add backuptest
    run bash "$SCRIPT" rm backuptest --force
    [ "$status" -eq 0 ]
    [ -f "$CLAUDE_PROFILES_DIR/backuptest.backup.tar.gz" ]
}

@test "rm nonexistent profile returns exit code 3" {
    run bash "$SCRIPT" rm nonexistent --force
    [ "$status" -eq 3 ]
}

# =============================================================================
# run / auth validation
# =============================================================================

@test "run nonexistent profile returns exit code 3" {
    run bash "$SCRIPT" run nonexistent
    [ "$status" -eq 3 ]
}

@test "auth nonexistent profile returns exit code 3" {
    run bash "$SCRIPT" auth nonexistent
    [ "$status" -eq 3 ]
}

# =============================================================================
# --json output
# =============================================================================

@test "--json list outputs valid JSON" {
    bash "$SCRIPT" add jsontest
    run bash "$SCRIPT" --json list
    [ "$status" -eq 0 ]
    echo "$output" | jq -e '.profiles' >/dev/null
}

@test "--json list contains profile data" {
    bash "$SCRIPT" add jsondata
    run bash "$SCRIPT" --json list
    [ "$status" -eq 0 ]
    local name
    name=$(echo "$output" | jq -r '.profiles[0].name')
    [ "$name" = "jsondata" ]
}

@test "--json list shows authenticated false when no credentials" {
    bash "$SCRIPT" add noauth
    run bash "$SCRIPT" --json list
    [ "$status" -eq 0 ]
    local auth
    auth=$(echo "$output" | jq -r '.profiles[0].authenticated')
    [ "$auth" = "false" ]
}

@test "--json list empty returns empty array" {
    rm -rf "$CLAUDE_PROFILES_DIR"/*
    run bash "$SCRIPT" --json list
    [ "$status" -eq 0 ]
    local count
    count=$(echo "$output" | jq '.profiles | length')
    [ "$count" -eq 0 ]
}

# =============================================================================
# Exit codes
# =============================================================================

@test "unknown command returns exit code 2" {
    run bash "$SCRIPT" unknowncmd
    [ "$status" -eq 2 ]
}

@test "help returns exit code 0" {
    run bash "$SCRIPT" help
    [ "$status" -eq 0 ]
}

# =============================================================================
# Doctor
# =============================================================================

@test "doctor runs without error" {
    bash "$SCRIPT" add healthcheck
    run bash "$SCRIPT" doctor
    [ "$status" -eq 0 ]
}

@test "doctor detects permission issues" {
    bash "$SCRIPT" add permtest
    chmod 0755 "$CLAUDE_PROFILES_DIR/permtest"
    run bash "$SCRIPT" doctor
    [ "$status" -eq 0 ]
    [[ "$output" == *"0700"* ]]
}

@test "doctor on empty profiles shows warning" {
    rm -rf "$CLAUDE_PROFILES_DIR"/*
    run bash "$SCRIPT" doctor
    [ "$status" -eq 0 ]
}

# =============================================================================
# Shared mode — ~/.claude instructions
# Claude Code >= 2.1.347 no longer loads them when CLAUDE_CONFIG_DIR is set
# =============================================================================

IMPORT_LINE='@~/.claude/CLAUDE.md'

create_global_instructions() {
    mkdir -p "$HOME/.claude/rules"
    echo "# Global instructions" > "$HOME/.claude/CLAUDE.md"
    echo "# Rule" > "$HOME/.claude/rules/01-rule.md"
}

create_shared_profile() {
    mkdir -p "$CLAUDE_PROFILES_DIR/$1"
    chmod 0700 "$CLAUDE_PROFILES_DIR/$1"
    echo "shared" > "$CLAUDE_PROFILES_DIR/$1/.mode"
    ln -s "$HOME/.claude" "$CLAUDE_PROFILES_DIR/$1/config"
}

@test "add (shared) imports ~/.claude/CLAUDE.md and links rules" {
    create_global_instructions
    run bash "$SCRIPT" add <<< $'work\n1\nn'
    [ "$status" -eq 0 ]
    grep -qxF "$IMPORT_LINE" "$CLAUDE_PROFILES_DIR/work/CLAUDE.md"
    [ -f "$CLAUDE_PROFILES_DIR/work/rules/01-rule.md" ]
}

@test "add (shared) creates no CLAUDE.md or rules when ~/.claude has none" {
    mkdir -p "$HOME/.claude"
    run bash "$SCRIPT" add <<< $'work\n1\nn'
    [ "$status" -eq 0 ]
    [ ! -e "$CLAUDE_PROFILES_DIR/work/CLAUDE.md" ]
    [ ! -L "$CLAUDE_PROFILES_DIR/work/rules" ]
}

@test "add (isolated) creates an isolated profile without the import" {
    create_global_instructions
    run bash "$SCRIPT" add <<< $'client\n2\nn'
    [ "$status" -eq 0 ]
    [ "$(cat "$CLAUDE_PROFILES_DIR/client/.mode")" = "isolated" ]
    [ ! -L "$CLAUDE_PROFILES_DIR/client/config" ]
    [ "$(cat "$CLAUDE_PROFILES_DIR/client/CLAUDE.md")" = "# Global instructions" ]
}

@test "sync repairs an existing shared profile" {
    create_global_instructions
    create_shared_profile work
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    grep -qxF "$IMPORT_LINE" "$CLAUDE_PROFILES_DIR/work/CLAUDE.md"
    [ -f "$CLAUDE_PROFILES_DIR/work/rules/01-rule.md" ]
}

@test "sync keeps the shared profile's own instructions and is idempotent" {
    create_global_instructions
    create_shared_profile work
    printf 'Own instruction' > "$CLAUDE_PROFILES_DIR/work/CLAUDE.md"
    mkdir "$CLAUDE_PROFILES_DIR/work/rules"
    echo "own" > "$CLAUDE_PROFILES_DIR/work/rules/own.md"
    bash "$SCRIPT" sync
    bash "$SCRIPT" sync
    grep -qxF "Own instruction" "$CLAUDE_PROFILES_DIR/work/CLAUDE.md"
    [ "$(grep -cxF "$IMPORT_LINE" "$CLAUDE_PROFILES_DIR/work/CLAUDE.md")" -eq 1 ]
    [ -f "$CLAUDE_PROFILES_DIR/work/rules/own.md" ]
    [ ! -L "$CLAUDE_PROFILES_DIR/work/rules" ]
}

@test "sync never writes through a CLAUDE.md symlink" {
    create_global_instructions
    create_shared_profile work
    ln -s "$HOME/.claude/CLAUDE.md" "$CLAUDE_PROFILES_DIR/work/CLAUDE.md"
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    [ "$(cat "$HOME/.claude/CLAUDE.md")" = "# Global instructions" ]
}

@test "migrate to shared imports ~/.claude/CLAUDE.md and links rules" {
    create_global_instructions
    mkdir -p "$CLAUDE_PROFILES_DIR/old"
    run bash "$SCRIPT" migrate <<< $'1\n1'
    [ "$status" -eq 0 ]
    grep -qxF "$IMPORT_LINE" "$CLAUDE_PROFILES_DIR/old/CLAUDE.md"
    [ -f "$CLAUDE_PROFILES_DIR/old/rules/01-rule.md" ]
}

@test "doctor reports a shared profile that does not load ~/.claude instructions" {
    create_global_instructions
    create_shared_profile work
    run bash "$SCRIPT" doctor
    [[ "$output" == *"claude-accounts sync"* ]]
    bash "$SCRIPT" sync
    run bash "$SCRIPT" doctor
    [[ "$output" != *"claude-accounts sync"* ]]
}

# =============================================================================
# add <name> --mode
# =============================================================================

@test "add <name> creates a shared profile by default" {
    create_global_instructions
    run bash "$SCRIPT" add work
    [ "$status" -eq 0 ]
    [ "$(cat "$CLAUDE_PROFILES_DIR/work/.mode")" = "shared" ]
    grep -qxF "$IMPORT_LINE" "$CLAUDE_PROFILES_DIR/work/CLAUDE.md"
}

@test "add <name> --mode=isolated creates an isolated profile, whatever the order" {
    create_global_instructions
    run bash "$SCRIPT" add client-a --mode=isolated
    [ "$status" -eq 0 ]
    run bash "$SCRIPT" add --mode=isolated client-b
    [ "$status" -eq 0 ]
    for name in client-a client-b; do
        [ "$(cat "$CLAUDE_PROFILES_DIR/$name/.mode")" = "isolated" ]
        [ "$(cat "$CLAUDE_PROFILES_DIR/$name/CLAUDE.md")" = "# Global instructions" ]
    done
}

@test "add --mode without a name asks for the name only" {
    run bash "$SCRIPT" add --mode=isolated <<< $'client\nn'
    [ "$status" -eq 0 ]
    [ "$(cat "$CLAUDE_PROFILES_DIR/client/.mode")" = "isolated" ]
}

@test "add rejects an unknown mode and creates nothing" {
    run bash "$SCRIPT" add work --mode=foo
    [ "$status" -eq 2 ]
    [ ! -e "$CLAUDE_PROFILES_DIR/work" ]
}

# =============================================================================
# Interactive menu
# =============================================================================

@test "menu exits when stdin is closed instead of looping forever" {
    run timeout 10 bash "$SCRIPT" < /dev/null
    [ "$status" -eq 0 ]
}
