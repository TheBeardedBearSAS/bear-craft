#!/usr/bin/env bash
# PreToolUse(Bash): blocks destructive system commands.
#   - recursive + forced rm: BLOCK_RM_RF=dangerous (default) only blocks critical
#     targets (/, ~, $HOME, ., .., *, system directories); BLOCK_RM_RF=all blocks every
#     rm -rf (used by the bear-craft repository itself)
#   - mkfs, dd of=/dev/<disk>, redirection to a disk, fork bomb
#   - sudo / su / doas, chmod 777, chown -R /
#   - reading secrets (cat/less/head/… on .env, keys, credentials)
# Commands are only recognized in command position (start of a segment, after
# sudo/xargs/env/VAR=…, or find -exec) and heredoc bodies are ignored: `docker run
# --rm … chown -R`, `grep -r mkfs`, a commit message or `2>/dev/null` trigger nothing.
set -u
# shellcheck source=lib/hook-io.sh
. "$(dirname "${BASH_SOURCE[0]}")/lib/hook-io.sh"

hook_require_parser
hook_input
CMD=$(hook_get tool_input.command)
[[ -n "$CMD" ]] || exit 0

MODE=${BLOCK_RM_RF:-dangerous}
TEXT=$(printf '%s\n' "$CMD" | hook_strip_heredocs | hook_shell_segments)

# Fork bomb `f(){ f|f& }` (f = `:` or a name) on the unsplit text: quoted data is
# masked, quoted code (sh -c '…', eval "…") is kept.
FLAT=$(printf '%s\n' "$CMD" | hook_strip_heredocs | hook_shell_segments flat)
# (awk rather than an ERE backreference, which grep -E lacks under busybox/musl)
if printf '%s\n' "$FLAT" | awk '
  {
    s = $0
    while (match(s, /[A-Za-z_:][A-Za-z0-9_:]*[[:space:]]*\([[:space:]]*\)[[:space:]]*\{/)) {
      name = substr(s, RSTART, RLENGTH); sub(/[[:space:]]*\(.*/, "", name)
      s = substr(s, RSTART + RLENGTH); body = s; sub(/\}.*/, "", body); gsub(/[[:space:]]/, "", body)
      if (index(body, name "|" name)) found = 1
    }
  }
  END { exit !found }'; then
  hook_block "Fork bomb detected"
fi
if printf '%s' "$TEXT" | grep -qE '>[[:space:]]*/dev/(sd|hd|nvme|mmcblk|disk|xvd|vd)'; then
  hook_block "Writing to a block device is not allowed"
fi

# One segment per line (hook_shell_segments); each is analyzed from its first word.
verdicts=$(printf '%s\n' "$TEXT" | awk -v mode="$MODE" '
  function base(t) { sub(/.*\//, "", t); return t }
  function dangerous(a) {
    while (length(a) > 1 && substr(a, length(a)) == "/") a = substr(a, 1, length(a) - 1)
    return a ~ /^(\/|\/\*|~|\$HOME|\.|\.\.|\*)$/ || a ~ /^\/(etc|usr|var|bin|boot|home|lib|opt|root|srv|sbin)$/
  }
  function check_rm(from,   j, a, r, f, hit, eod) {
    for (j = from; j <= nt; j++) {
      a = t[j]
      if (!eod && a == "--") { eod = 1; continue }
      if (!eod && a ~ /^-/) {
        if (a == "--recursive" || a ~ /^-[a-zA-Z]*[rR]/) r = 1
        if (a == "--force" || a ~ /^-[a-zA-Z]*f/) f = 1
        continue
      }
      if (dangerous(a)) hit = 1
    }
    if (r && f && (mode == "all" || hit)) { print "BLOCK Destructive rm command detected (recursive+force)"; exit }
  }
  {
      nt = split(substr($0, index($0, "\t") + 1), t); i = 1; pre = 0
      while (i <= nt) {
        if (t[i] ~ /^(env|nohup|command|exec|eval|time|nice|xargs)$/) { pre = 1; i++; continue }
        if (pre && t[i] ~ /^-/) { i++; continue }
        if (t[i] ~ /^[A-Za-z_][A-Za-z0-9_]*=/) { i++; continue }
        if (base(t[i]) ~ /^(sh|bash|zsh|dash|ksh)$/ && i < nt && t[i + 1] ~ /^-[a-z]*c$/) { i += 2; pre = 0; continue }
        break
      }
      for (j = 1; j < nt; j++) if (t[j] ~ /^-exec(dir)?$/ && base(t[j + 1]) == "rm") check_rm(j + 2)
      if (i > nt) next
      cmd = base(t[i])
      if (cmd ~ /^(sudo|su|doas)$/) { print "BLOCK Elevated privilege commands are not allowed"; exit }
      if (cmd ~ /^mkfs/) { print "BLOCK mkfs is not allowed"; exit }
      if (cmd == "rm") check_rm(i + 1)
      if (cmd == "dd") for (j = i + 1; j <= nt; j++) if (t[j] ~ /^of=\/dev\/(sd|hd|nvme|mmcblk|disk|xvd|vd)/) { print "BLOCK dd to a block device is not allowed"; exit }
      if (cmd == "chmod") for (j = i + 1; j <= nt; j++) if (t[j] ~ /^0?777$/) { print "BLOCK chmod 777 is not allowed"; exit }
      if (cmd == "chown") {
        rec = 0; root = 0
        for (j = i + 1; j <= nt; j++) { if (t[j] ~ /^-[a-zA-Z]*R/ || t[j] == "--recursive") rec = 1; if (t[j] == "/") root = 1 }
        if (rec && root) { print "BLOCK chown -R / is not allowed"; exit }
      }
      if (cmd ~ /^(cat|less|more|head|tail|strings|bat)$/)
        for (j = i + 1; j <= nt; j++) if (t[j] !~ /^-/) print "READ " t[j]
  }')

while IFS= read -r line; do
  case "$line" in
    "BLOCK "*) hook_block "${line#BLOCK }" ;;
    "READ "*)
      # \037 = blank inside a quoted name (`cat "my .env"`)
      f=$(printf '%s' "${line#READ }" | tr '\037' ' ')
      is_sensitive_path "$f" && hook_block "Command might expose secrets ($f)" ;;
  esac
done <<EOF
$verdicts
EOF
exit 0
