#!/usr/bin/env bash
# SessionStart (matcher startup): detects the project stack and passes it to the model
# (hookSpecificOutput.additionalContext); exports a few non-sensitive
# environment variables from .env.local into CLAUDE_ENV_FILE.
set -u
# shellcheck source=lib/hook-io.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib/hook-io.sh"

hook_has_parser || exit 0
hook_input
CWD=$(hook_get cwd)
[[ -z "$CWD" ]] || cd "$CWD" 2>/dev/null || true

# Safe variables from .env.local, as `export NAME=value`. Values restricted to
# [A-Za-z0-9_.:/-]: CLAUDE_ENV_FILE is sourced by the shell, no metacharacters.
# DATABASE_URL is excluded (may hold credentials); comments and empty lines are ignored.
if [[ -n "${CLAUDE_ENV_FILE:-}" ]] && [[ -f .env.local ]]; then
  sed -n -E 's#^(NODE_ENV|APP_ENV|APP_DEBUG|DATABASE_HOST|DATABASE_PORT|LOG_LEVEL|PORT|HOST)=([A-Za-z0-9_.:/-]*)$#export \1=\2#p' \
    .env.local >>"$CLAUDE_ENV_FILE" 2>/dev/null
fi

# json_field <file> <dotted.path>: value of a field in a JSON file.
json_field() {
  local saved=$HOOK_INPUT value
  HOOK_INPUT=$(cat "$1" 2>/dev/null)
  value=$(hook_get "$2" 2>/dev/null)
  HOOK_INPUT=$saved
  printf '%s' "$value"
}

CONTEXT=""
add() { [[ -z "$2" ]] || CONTEXT="$CONTEXT$1 $2, "; }

if [[ -f composer.json ]]; then
  add Symfony "$(json_field composer.json 'require.symfony/framework-bundle')"
  add PHP "$(json_field composer.json require.php)"
fi
if [[ -f package.json ]]; then
  add React "$(json_field package.json dependencies.react)"
  add Next.js "$(json_field package.json dependencies.next)"
fi
[[ ! -f pubspec.yaml ]] || CONTEXT="${CONTEXT}Flutter/Dart, "
[[ ! -f pyproject.toml ]] || CONTEXT="${CONTEXT}Python, "

# Services declared in the Compose files (canonical and legacy names).
COMPOSE=$(cat compose.yaml compose.yml docker-compose.yaml docker-compose.yml 2>/dev/null)
for svc in postgres:PostgreSQL mysql:MySQL redis:Redis; do
  ! printf '%s' "$COMPOSE" | grep -qi "${svc%%:*}" || CONTEXT="${CONTEXT}${svc##*:}, "
done

CONTEXT=${CONTEXT%, }
[[ -z "$CONTEXT" ]] || hook_context SessionStart "Project stack: $CONTEXT"
exit 0
