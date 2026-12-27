# shellcheck shell=bash
# Shared library for Claude Code hooks (sourced, never executed).
#
# Claude Code contract: JSON payload on stdin; exit 2 + stderr = block;
# only hookSpecificOutput.additionalContext reaches the model (systemMessage = UI).
# jq is used if present, otherwise node (always there for bear-craft).

HOOK_INPUT=""

hook_input() { HOOK_INPUT=$(cat); }

hook_has_jq() { command -v jq >/dev/null 2>&1; }

hook_has_parser() { hook_has_jq || command -v node >/dev/null 2>&1; }

# Value at the dotted path (`tool_input.command`); object/array => compact JSON.
hook_get() {
  if hook_has_jq; then
    printf '%s' "$HOOK_INPUT" | jq -r --arg p "$1" \
      'getpath($p | split(".")) // empty | if type == "string" then . else tojson end'
  else
    printf '%s' "$HOOK_INPUT" | node -e '
      let s = "";
      process.stdin.on("data", (d) => (s += d)).on("end", () => {
        let v = JSON.parse(s || "{}");
        for (const k of process.argv[1].split(".")) v = v == null ? undefined : v[k];
        if (v == null || v === false) return;
        process.stdout.write(typeof v === "string" ? v : JSON.stringify(v));
      });' "$1"
  fi
}

# hook_context <Event> <text>: additional context visible to the model.
hook_context() {
  if hook_has_jq; then
    jq -cn --arg e "$1" --arg c "$2" '{hookSpecificOutput: {hookEventName: $e, additionalContext: $c}}'
  else
    node -e 'process.stdout.write(JSON.stringify({hookSpecificOutput: {hookEventName: process.argv[1], additionalContext: process.argv[2]}}) + "\n")' "$1" "$2"
  fi
}

# hook_replace_bash_output <stdout> <stderr> <interrupted:true|false>: PostToolUse(Bash),
# replaces what the model sees. updatedToolOutput must have the shape of the tool
# output: for Bash {stdout, stderr, interrupted, isImage}.
hook_replace_bash_output() {
  if hook_has_jq; then
    jq -cn --arg o "$1" --arg e "$2" --argjson i "$3" \
      '{hookSpecificOutput: {hookEventName: "PostToolUse", updatedToolOutput: {stdout: $o, stderr: $e, interrupted: $i, isImage: false}}}'
  else
    node -e 'process.stdout.write(JSON.stringify({hookSpecificOutput: {hookEventName: "PostToolUse", updatedToolOutput: {stdout: process.argv[1], stderr: process.argv[2], interrupted: process.argv[3] === "true", isImage: false}}}) + "\n")' "$1" "$2" "$3"
  fi
}

# hook_stop_block <reason>: Stop/SubagentStop — prevents the stop (JSON on stdout, exit 0).
hook_stop_block() {
  if hook_has_jq; then
    jq -cn --arg r "$1" '{decision: "block", reason: $r}'
  else
    node -e 'process.stdout.write(JSON.stringify({decision: "block", reason: process.argv[1]}) + "\n")' "$1"
  fi
}

# hook_object <key> <value> [<key> <value>…]: compact JSON object on one line.
# An integer value (^-?[0-9]+$) becomes a number, anything else an escaped string.
hook_object() {
  if hook_has_jq; then
    jq -cn '$ARGS.positional as $a | reduce range(0; $a | length; 2) as $i ({};
      .[$a[$i]] = ($a[$i + 1] | if test("^-?[0-9]+$") then tonumber else . end))' --args "$@"
  else
    node -e '
      const a = process.argv.slice(1), o = {};
      for (let i = 0; i < a.length; i += 2) o[a[i]] = /^-?[0-9]+$/.test(a[i + 1]) ? Number(a[i + 1]) : a[i + 1];
      process.stdout.write(JSON.stringify(o) + "\n");' "$@"
  fi
}

hook_block() {
  printf 'BLOCKED: %s\n' "$1" >&2
  exit 2
}

# Security guard without a JSON parser: block rather than let everything through.
hook_require_parser() {
  hook_has_parser || hook_block "hook requires jq or node to inspect the tool input"
}

# stdin -> stdout without heredoc bodies (`<<EOF`, `<<-'EOF'`): they are
# data (commit message, written file), not commands to analyze.
# Here-strings `<<<` are not concerned.
hook_strip_heredocs() {
  awk '
    skip { t = $0; sub(/^[\t]+/, "", t); if (t == delim) skip = 0; next }
    {
      print
      rest = $0
      while (match(rest, /<<-?[ \t]*["\047]?[A-Za-z_][A-Za-z0-9_]*/)) {
        pre = substr(rest, RSTART - 1, 1); tok = substr(rest, RSTART, RLENGTH)
        rest = substr(rest, RSTART + RLENGTH)
        if (RSTART > 1 && pre == "<") continue
        if (substr(rest, 1, 1) == "<") continue
        sub(/^<<-?[ \t]*["\047]?/, "", tok); delim = tok; skip = 1
      }
    }'
}

# stdin (shell command, heredocs already removed) -> one line per segment:
#   "<sep>\t<segment>"  with sep = ";" (new statement), "|" (pipe stage),
#   "(" (content of a substitution $(…), <(…), `…`; the parent segment carries __SUB__).
# A quoted string is data: its blanks and separators become \037 and split
# nothing (`grep 'rm -rf' f`, `git commit -m "a; sudo b"`). It becomes code
# again after `sh|bash|… -c` or `eval`, and inside $(…) / `…` even within double quotes.
# `hook_shell_segments flat`: a single unsplit line, where quoted data is
# masked (\037) and quoted code is kept (multi-segment patterns: fork bomb).
hook_shell_segments() {
  awk -v flat_mode="${1:-}" '
    function shell(w) { sub(/.*\//, "", w); return w ~ /^(sh|bash|zsh|dash|ksh)$/ }
    function code_quote(   w, k) {
      k = split(seg, w)
      return (k >= 1 && w[k] == "eval") || (k >= 2 && w[k] ~ /^-[a-z]*c$/ && shell(w[k - 1]))
    }
    function emit(next_sep) { if (flat_mode != "flat") print sep "\t" seg; seg = ""; sep = next_sep }
    function push(s) { st[++sp] = s }
    function pop() { if (sp > 0) sp-- }
    function data(ch) { seg = seg (ch ~ /[ \t\n;&|(){}<>`]/ ? "\037" : ch); flat = flat "\037" }
    function open_sub(kind) { seg = seg " __SUB__ "; emit("("); push(kind) }
    { src = src $0 "\n" }
    END {
      sep = ";"; seg = ""; sp = 0; n = length(src); prev = ""; invar = 0
      for (i = 1; i <= n; i++) {
        c = substr(src, i, 1); nx = substr(src, i + 1, 1); ctx = sp ? st[sp] : "top"
        if (ctx == "sq") { if (c == "\047") pop(); else data(c); continue }
        if (ctx == "dq") {
          if (c == "\\") { data(nx); i++ }
          else if (c == "\"") pop()
          else if (c == "$" && nx == "(") { open_sub("sub"); i++ }
          else if (c == "`") open_sub("bt")
          else data(c)
          continue
        }
        # Code contexts: top, sub (…), bt `…`, csq / cdq (quotes after -c / eval).
        if (c != "\047" && c != "\"") flat = flat c
        if (c == "\\") { seg = seg nx; i++; continue }
        if (c == "\047") { if (ctx == "csq") pop(); else push(code_quote() ? "csq" : "sq"); continue }
        if (c == "\"") { if (ctx == "cdq") pop(); else push(code_quote() ? "cdq" : "dq"); continue }
        if (c == "`") { if (ctx == "bt") { pop(); emit(";") } else open_sub("bt"); continue }
        if ((c == "$" || c == "<" || c == ">") && nx == "(") { open_sub("sub"); i++; continue }
        if (c == "$" && nx == "{") { seg = seg "$"; invar = 1; i++; continue }
        if (c == "}" && invar) { invar = 0; continue }
        if (c == "(") { emit(";"); push("sub"); continue }
        if (c == ")") { if (ctx == "sub") pop(); emit(";"); continue }
        if (c == "|") { if (nx == "|") { i++; emit(";") } else emit("|"); continue }
        if (c == "&" && (prev == ">" || prev == "<" || nx == ">")) { seg = seg c; prev = c; continue }
        if (c == "&") { if (nx == "&") i++; emit(";"); continue }
        if (c == ";" || c == "\n" || c == "{" || c == "}") { emit(";"); continue }
        seg = seg c; prev = c
      }
      emit(";")
      if (flat_mode == "flat") print flat
    }'
}

# Sensitive path (secrets)? Lowercased basename + a few known directories.
# Example variants (.example, .sample, .template, .dist, .pub) are safe.
is_sensitive_path() {
  local p b
  p=$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]')
  b=${p##*/}
  case "$b" in
    *.example | *.sample | *.template | *.dist | *.defaults | *.pub) return 1 ;;
  esac
  case "$b" in
    .env | .env.* | .envrc | .npmrc | .netrc | .pgpass | .htpasswd | kubeconfig) return 0 ;;
    id_rsa | id_dsa | id_ecdsa | id_ed25519) return 0 ;;
    *.pem | *.key | *.p12 | *.pfx | *.jks | *.keystore) return 0 ;;
    credentials | credentials.json | secrets.yml | secrets.yaml | secrets.json | secrets.toml | secrets.env) return 0 ;;
  esac
  case "$p" in
    */.ssh/* | */.aws/* | */.gnupg/* | */.kube/config | */.docker/config.json) return 0 ;;
  esac
  return 1
}
