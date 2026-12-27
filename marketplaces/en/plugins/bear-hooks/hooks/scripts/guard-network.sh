#!/usr/bin/env bash
# PreToolUse(Bash): blocks the direct execution of a downloaded script.
#   1. interpreter fed by a substitution: bash <(curl …), sh -c "$(curl …)", eval
#   2. download followed by an interpreter in the same pipeline: curl … | [sudo] sh
#   3. interpreter run on a file that was just downloaded: curl -O …/i.sh && bash i.sh
# Commands are only recognized in command position (after sudo/env/VAR=…),
# so `2>/dev/null`, `grep -o`, a `.pl` domain or a commit message do not count.
# Downloading a file (`curl -o`) remains a matter for permissions, not for this hook.
set -u
# shellcheck source=lib/hook-io.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib/hook-io.sh"

hook_require_parser
hook_input
CMD=$(hook_get tool_input.command)
[[ -n "$CMD" ]] || exit 0

# Heredoc bodies removed, then one segment per line (hook_shell_segments): quoted
# text is data, except after sh -c / eval and inside $(…) / `…`. A "|" segment
# extends the current pipeline; a "(" segment is the content of the substitution
# carried (__SUB__) by the last parent segment.
verdict=$(printf '%s\n' "$CMD" | hook_strip_heredocs | hook_shell_segments | awk '
  function base(t) { sub(/[?#].*$/, "", t); sub(/.*\//, "", t); return t }
  function is_interp(c) {
    return c == "." || c ~ /^(sh|bash|zsh|dash|ksh|fish|python[0-9.]*|perl|ruby|node|deno|bun|php|pwsh|source|eval)$/
  }
  {
    sep = substr($0, 1, 1)
    if (sep != "|") piped = 0
    nt = split(substr($0, index($0, "\t") + 1), t); i = 1; pre = 0; first = ""; hassub = 0
    for (j = 1; j <= nt; j++) if (t[j] == "__SUB__") hassub = 1
    while (i <= nt) {
      if (t[i] ~ /^(sudo|doas|env|nohup|command|exec|time|nice|xargs)$/) { pre = 1; i++; continue }
      if (pre && t[i] ~ /^-/) { i++; continue }
      if (t[i] ~ /^[A-Za-z_][A-Za-z0-9_]*=/) { i++; continue }
      if (first == "") first = base(t[i])
      if (base(t[i]) ~ /^(sh|bash|zsh|dash|ksh)$/ && i < nt && t[i + 1] ~ /^-[a-z]*c$/) { i += 2; pre = 0; continue }
      break
    }
    cmd = i <= nt ? base(t[i]) : ""
    if (sep == "(" && subint && (cmd == "curl" || cmd == "wget")) { print "sub"; exit }
    if (hassub) subint = is_interp(first)
    if (cmd == "curl" || cmd == "wget") {
      piped = 1
      for (j = i + 1; j <= nt; j++) if (t[j] !~ /^-/ && base(t[j]) != "") dl[base(t[j])] = 1
      next
    }
    if (!is_interp(cmd)) next
    if (piped) { print "pipe"; exit }
    for (j = i + 1; j <= nt; j++) if (t[j] !~ /^-/) { if (base(t[j]) in dl) { print "file"; exit } break }
  }')

case "$verdict" in
  sub) hook_block "Feeding a download into an interpreter is not allowed" ;;
  pipe) hook_block "Piping a download into an interpreter is not allowed" ;;
  file) hook_block "Executing a freshly downloaded script is not allowed" ;;
esac
exit 0
