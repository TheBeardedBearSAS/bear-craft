#!/usr/bin/env bats
# Ralph must read a story's dependencies from `dependencies` (the field written
# by the commands, the template and the Kanban schema), never `blocked_by`
# (written by nobody). A story is startable only once every dependency is done
# (conductor: done or review; parallel graph: completed by Ralph itself).

setup() {
    PROJECT_ROOT="$(cd "$BATS_TEST_DIRNAME/../../.." && pwd)"
    RALPH_LIB="$PROJECT_ROOT/Tools/Ralph/lib"
    P="$BATS_TEST_TMPDIR/project"
    mkdir -p "$P/.bmad"
    cat > "$P/.bmad/sprint-status.yaml" <<'YAML'
stories:
  US-001:
    status: done
    dependencies: []
  US-002:
    status: ready-for-dev
    dependencies: ["US-001"]
  US-003:
    status: in-progress
    dependencies: []
  US-004:
    status: ready-for-dev
    dependencies: ["US-003"]
  US-005:
    status: ready-for-dev
    dependencies: []
YAML
    export BMAD_DIR="$P/.bmad"
}

@test "yq is available (never skip silently)" {
    command -v yq
}

@test "conductor: ready stories honour dependencies (done/review satisfy, others block)" {
    run bash -c "source '$RALPH_LIB/sprint-conductor.sh' >/dev/null 2>&1; get_all_ready_stories"
    [ "$status" -eq 0 ]
    [[ "$output" == *"US-002"* ]]
    [[ "$output" == *"US-005"* ]]
    [[ "$output" != *"US-004"* ]]
}

@test "conductor: independent stories are those with an empty dependencies list" {
    run bash -c "source '$RALPH_LIB/sprint-conductor.sh' >/dev/null 2>&1; get_independent_ready_stories"
    [ "$status" -eq 0 ]
    [[ "$output" == *"US-005"* ]]
    [[ "$output" != *"US-002"* ]]
    [[ "$output" != *"US-004"* ]]
}

@test "parallel: dependency graph draws edges from dependencies" {
    run bash -c "source '$RALPH_LIB/parallel-manager.sh' >/dev/null 2>&1
        PARALLEL_DEPENDENCY_GRAPH='$P/graph.json'
        build_dependency_graph \$'US-002\nUS-004'"
    [ "$status" -eq 0 ]
    [ "$(echo "$output" | jq -c '[.edges[] | "\(.from)>\(.to)"] | sort')" = '["US-001>US-002","US-003>US-004"]' ]
}
