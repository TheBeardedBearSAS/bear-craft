#!/usr/bin/env bash
# PostToolUse(Bash), opt-in (see templates/examples/output-filter.json): an output
# of more than 50,000 characters is REPLACED by its first 8,000 characters, so
# that the model never ingests the whole blob. Unlike output-size-hint.sh
# (a mere hint), this actually saves context.
set -u
# shellcheck source=lib/hook-io.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib/hook-io.sh"

hook_has_parser || exit 0
hook_input
OUT=$(hook_get tool_response.stdout)
LEN=${#OUT}
[[ "$LEN" -gt 50000 ]] || exit 0

INTERRUPTED=false
[[ "$(hook_get tool_response.interrupted)" != true ]] || INTERRUPTED=true
HEAD=$(printf '%s' "$OUT" | head -c 8000)
hook_replace_bash_output \
  "[output truncated by the output-filter hook: ${LEN} chars total, first 8000 shown. Re-run with a narrower command (grep/head/tail) to see more.]
${HEAD}" \
  "$(hook_get tool_response.stderr)" "$INTERRUPTED"
exit 0
