#!/usr/bin/env bats
# =============================================================================
# MultiAccount Sync Command — Tests
# =============================================================================
#
# Run with: docker run --rm -v "$(pwd)/Tools:/mnt" bats/bats:latest /mnt/MultiAccount/tests/sync.bats
# Every test runs the real script: never copy its logic here.
# =============================================================================

SCRIPT="$(cd "$(dirname "$BATS_TEST_FILENAME")/.." && pwd)/claude-accounts.sh"

setup() {
    if ! command -v jq &>/dev/null; then
        apk add --no-cache jq >/dev/null 2>&1
    fi

    export HOME="$(mktemp -d)"
    export SHELL="/bin/bash"
    export CLAUDE_PROFILES_DIR="$HOME/.claude-profiles"
    mkdir -p "$HOME/.claude/hooks" "$CLAUDE_PROFILES_DIR"

    echo 'rtk rewrite --ultra-compact' > "$HOME/.claude/hooks/rtk-rewrite.sh"
    cat > "$HOME/.claude/settings.json" <<'JSON'
{
  "env": { "SHARED_KEY": "global" },
  "hooks": { "Stop": [] },
  "model": "opus",
  "permissions": { "allow": ["Read"], "deny": [] }
}
JSON
    echo "# RTK Meta Commands" > "$HOME/.claude/RTK.md"
}

teardown() {
    rm -rf "$HOME"
}

# Helper: create a profile directory in the given mode
create_profile() {
    local profile_path="$CLAUDE_PROFILES_DIR/$1"
    mkdir -p "$profile_path"
    [ "$2" = "legacy" ] || echo "$2" > "$profile_path/.mode"
}

@test "sync copies hooks and RTK.md to isolated profiles" {
    create_profile client isolated
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    cmp "$HOME/.claude/hooks/rtk-rewrite.sh" "$CLAUDE_PROFILES_DIR/client/hooks/rtk-rewrite.sh"
    cmp "$HOME/.claude/RTK.md" "$CLAUDE_PROFILES_DIR/client/RTK.md"
}

@test "sync copies settings.json when the isolated profile has none" {
    create_profile client isolated
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    cmp "$HOME/.claude/settings.json" "$CLAUDE_PROFILES_DIR/client/settings.json"
}

@test "sync merges env and keeps the isolated profile's own settings" {
    create_profile client isolated
    echo '{"model": "haiku", "env": {"OWN_KEY": "client"}}' > "$CLAUDE_PROFILES_DIR/client/settings.json"
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    jq -e '.model == "haiku" and .hooks.Stop == [] and .env.OWN_KEY == "client" and .env.SHARED_KEY == "global"' \
        "$CLAUDE_PROFILES_DIR/client/settings.json"
}

@test "sync preserves the isolated profile's permissions" {
    create_profile client isolated
    echo '{"permissions": {"allow": ["Glob"], "deny": ["Bash(curl *)"]}}' > "$CLAUDE_PROFILES_DIR/client/settings.json"
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    jq -e '.permissions == {"allow": ["Glob"], "deny": ["Bash(curl *)"]}' \
        "$CLAUDE_PROFILES_DIR/client/settings.json"
}

@test "sync leaves an unreadable settings.json untouched and says so" {
    create_profile client isolated
    echo '{ broken' > "$CLAUDE_PROFILES_DIR/client/settings.json"
    run bash "$SCRIPT" --lang=en sync
    [ "$status" -eq 0 ]
    [[ "$output" == *"merge failed"* ]]
    [ "$(cat "$CLAUDE_PROFILES_DIR/client/settings.json")" = "{ broken" ]
}

@test "sync copies neither hooks nor settings to shared and legacy profiles" {
    create_profile work shared
    create_profile old legacy
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
    for name in work old; do
        [ ! -e "$CLAUDE_PROFILES_DIR/$name/hooks" ]
        [ ! -e "$CLAUDE_PROFILES_DIR/$name/settings.json" ]
    done
}

@test "sync counts synced and skipped profiles" {
    create_profile work shared
    create_profile client-a isolated
    create_profile client-b isolated
    run bash "$SCRIPT" --lang=en sync
    [ "$status" -eq 0 ]
    [[ "$output" == *"2 synced, 1 skipped"* ]]
}

@test "sync succeeds without any profile" {
    run bash "$SCRIPT" sync
    [ "$status" -eq 0 ]
}
