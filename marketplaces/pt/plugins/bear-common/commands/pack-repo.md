---
description: "Pack the codebase into one AI-friendly file (Repomix wrapper + shell fallback), with token count"
argument-hint: "[--format=xml|markdown|plain] [--output=<path>] [--compress] [--fallback]"
---

# Pack Repo — Repomix wrapper

Packs the whole codebase into **a single file** optimized for LLM analysis, with per-file token counting.

**Source:** [yamadashy/repomix](https://github.com/yamadashy/repomix) (23.4k+ stars) — the 2026 de facto standard.

## When to use

| Use case | Example |
|-------------|---------|
| **Onboarding** | Give the whole project to an agent as initial context |
| **Audit** | Hand the codebase to an external reviewer (AI or human) |
| **Migration** | Extract a module to rewrite it in another stack |
| **Skill generation** | Produce a project summary for `.claude/skills/` |
| **Bug reports** | Attach a minimal pack to tickets |

## Usage

```bash
# Default wrapper (Repomix npm)
/bear-common:pack-repo

# Explicit format
/bear-common:pack-repo --format=xml
/bear-common:pack-repo --format=markdown --output=./docs/repo-snapshot.md

# Compression (cuts ~30% of tokens)
/bear-common:pack-repo --compress

# Force the shell fallback (no npm dependency)
/bear-common:pack-repo --fallback
```

## Execution steps

### 1. Detect the available tool

```bash
if command -v repomix &>/dev/null; then
  TOOL="repomix"
elif command -v npx &>/dev/null && npx --yes repomix --version &>/dev/null; then
  TOOL="npx repomix"
else
  TOOL="fallback"
  echo "⚠️  repomix unavailable, using the native shell fallback"
fi
```

### 2. Run the Repomix wrapper (preferred)

```bash
# Default options: XML, honors .gitignore, token counting
$TOOL \
  --output "${OUTPUT:-repomix-output.xml}" \
  --style "${FORMAT:-xml}" \
  --token-count-encoding o200k_base \
  ${COMPRESS:+--compress} \
  --ignore "node_modules,vendor,dist,build,.git,*.lock,coverage,.next,.nuxt"
```

**Benefits of the Repomix wrapper:**
- Honors `.gitignore` automatically
- Binary detection (skipped)
- Per-file token counting
- XML/Markdown/Plain/JSON formats
- Built-in MCP server (`--mcp` option)
- Smart compression (`--compress` option)

### 3. Shell fallback (without npm)

If Repomix is not available, use `Dev/scripts/pack-repo-fallback.sh`:

```bash
bash Dev/scripts/pack-repo-fallback.sh \
  --format "${FORMAT:-markdown}" \
  --output "${OUTPUT:-./pack-repo-output.md}"
```

**Fallback limitations:**
- No accurate token counting (character-based estimate)
- No compression
- Limited formats (markdown, plain)
- Manual exclusions only

### 4. Report

Display:
- Generated file + size
- Number of files included / excluded
- Estimated token count (o200k_base)
- Warning if > 200k tokens (context limit)

## Options

| Flag | Value | Description |
|------|--------|-------------|
| `--format` | `xml` (default), `markdown`, `plain`, `json` | Output format |
| `--output` | path | Output file (default: `repomix-output.xml`) |
| `--compress` | - | Enables Repomix compression (~30% fewer tokens) |
| `--fallback` | - | Forces the shell fallback (skips Repomix) |
| `--include` | glob | Include only these files (e.g. `src/**/*.ts`) |
| `--exclude` | glob | Exclude additional files |
| `--mcp` | - | Starts Repomix in MCP server mode |

## Concrete examples

### Minimal pack for a security audit

```bash
/bear-common:pack-repo \
  --format=xml \
  --include="src/**/*.{ts,js,php}" \
  --output=./audits/security-snapshot.xml
```

### Compressed pack for LLM analysis

```bash
/bear-common:pack-repo --compress --format=markdown
```

### Fallback pack (environment without npm)

```bash
/bear-common:pack-repo --fallback --format=markdown
```

## Integration

- **`/bear-workflow:init`** — offers pack-repo as initial context for a new project
- **`/bear-common:init --context`** — uses pack-repo to feed `.claude/INDEX.md`
- **`/bear-team:audit`** — packs before a multi-stack audit
- **`atomic-tasks` skill** — lightweight per-feature pack for a fresh subagent

## Warnings

- **NEVER commit** the output file (`repomix-output.*`) — add it to `.gitignore`
- **Secrets**: Repomix detects/masks common patterns (API keys, tokens), but **always review before sharing**
- **Size**: beyond 200k tokens, use `--compress` or split by directory

## Resources

- [Repomix docs](https://repomix.com/)
- [yamadashy/repomix GitHub](https://github.com/yamadashy/repomix)
- Fallback script: `Dev/scripts/pack-repo-fallback.sh`
- `atomic-tasks` skill for task splitting
