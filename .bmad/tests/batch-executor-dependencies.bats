#!/usr/bin/env bats
# =============================================================================
# batch-executor `add` must copy the story's `dependencies` (the field written
# by the commands, the template and the Kanban schema) into the queue entry —
# not `blocked_by`, which nobody writes.
# =============================================================================

BMAD_DIR="$(cd "$(dirname "$BATS_TEST_FILENAME")/.." && pwd)"

setup() {
    if ! command -v yq >/dev/null 2>&1; then
        # Never skip silently in CI: a missing yq would hide the regression.
        [ "${CI:-}" != "true" ] || { echo "yq is required in CI" >&2; return 1; }
        skip "yq required"
    fi
    P="$BATS_TEST_TMPDIR/project"
    mkdir -p "$P/.bmad/lib"
    cp "$BMAD_DIR/lib/batch-executor.sh" "$BMAD_DIR/lib/status-lock.sh" "$P/.bmad/lib/"
    cat > "$P/.bmad/sprint-status.yaml" <<'YAML'
stories:
  US-001:
    status: ready-for-dev
    dependencies: []
  US-002:
    status: ready-for-dev
    dependencies: ["US-001"]
YAML
}

@test "batch add copies the dependencies field into the queue entry" {
    run bash "$P/.bmad/lib/batch-executor.sh" add US-002 1
    [ "$status" -eq 0 ]
    [ "$(yq '.queue[0].dependencies | length' "$P/.bmad/batch-queue.yaml")" = "1" ]
    [ "$(yq '.queue[0].dependencies[0]' "$P/.bmad/batch-queue.yaml")" = "US-001" ]
}

@test "batch add leaves an empty dependency list for an independent story" {
    run bash "$P/.bmad/lib/batch-executor.sh" add US-001 1
    [ "$status" -eq 0 ]
    [ "$(yq '.queue[0].dependencies | length' "$P/.bmad/batch-queue.yaml")" = "0" ]
}
