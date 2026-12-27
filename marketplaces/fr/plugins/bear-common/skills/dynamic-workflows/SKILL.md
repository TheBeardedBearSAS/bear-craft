---
name: dynamic-workflows
description: Orchestrate subagents via Dynamic Workflows (`ultracode`). Use when a task exceeds one agent.
context: fork
---

# Dynamic Workflows — scripted multi-agent orchestration

Dynamic Workflows (Claude Code 2.1.154+, trigger keyword **`ultracode`**) let Claude
**write a JavaScript script** that orchestrates subagents deterministically (loops,
conditions, fan-out). The script runs in the background; follow its execution with `/workflows`.

> ⚠️ Costly opt-in: a workflow can launch dozens to hundreds of subagents. Use it only
> on explicit request (the word "ultracode", "use a workflow", "fan out agents") or when the
> complexity tier below is crossed.

## When to use it — the 3 orchestration tiers

| Tier | Tool | Concurrency | When |
|------|------|-------------|------|
| 1 | **Single sub-agent** (Task/Agent) | 1 | An isolated investigation, keeping the main context clean |
| 2 | **Parallel sub-agents / Agent Teams** (`/bear-team:audit`, `/bear-team:delivery`, `/bear-team:security`) | 1 leader + ~3 workers | Bounded, synchronous parallel work that fits in one round |
| 3 | **Dynamic Workflows** (`ultracode`) | 1,000 `agent()` calls max per run, 16 concurrent by default (`CLAUDE_CODE_WORKFLOW_MAX_CONCURRENT_AGENTS`, 1-256) | The task exceeds one agent's context OR requires >4 workers OR a deterministic loop/pipeline |

**Break-even heuristic:** as soon as you would write "launch N agents, then for each one do X, then
aggregate" — it is a workflow. If N ≤ 4 and a single pass is enough, stay on Agent Teams.

## Composable patterns (minimal prompts)

- **Fan-out & synthesize** — N readers in parallel on disjoint subsystems → one agent
  synthesizes. (audit, code mapping)
- **Adversarial verification** — each finding is handed to ≥1 skeptic tasked with **refuting** it;
  keep only the `CONFIRMED` ones. *The most important quality pattern for autonomous generation.*
- **Generate-and-filter** — generate broadly (ideas, candidates), then filter with a judge.
- **Classify-and-act** — a classifier routes each item to the appropriate processing.
- **Pipeline** — each item goes through all the stages with no barrier (latency = the worst chain, not
  the sum of the stages). This is the multi-stage default.
- **Loop-until-done / loop-until-dry** — relaunch searchers until K rounds bring nothing new
  (discovery of unknown size: bugs, edge cases).

## Typical skeleton (review → verify)

```js
const results = await pipeline(
  DIMENSIONS,
  d => agent(d.prompt, { phase: 'Review', schema: FINDINGS }),
  review => parallel(review.findings.map(f => () =>
    agent(`Adversarially verify: ${f.title}. Default isReal=false if unsure.`,
          { phase: 'Verify', schema: VERDICT }).then(v => ({ ...f, verdict: v }))))
)
const confirmed = results.flat().filter(Boolean).filter(f => f.verdict?.isReal)
```

`pipeline()` by default (no barrier); `parallel()` only when stage N needs ALL
the results of N-1 (dedup, early exit, cross-comparison). `schema` forces a validated structured
output. For concurrent file edits, `isolation: 'worktree'`.

## Monitoring

- **`/workflows`**: live progress (phases, agents, tokens).
- The script returns an aggregated result; read it and decide what comes next (often several
  workflows in sequence: understand → design → implement → review).

## Not to be confused with

- **ralph-run** (`/bear-common:ralph-run`): single-context sequential loop until a DoD — no
  parallelism. For a task that exceeds this model, switch to a Dynamic Workflow.
- **`/effort ultracode`**: a setting (v2.1.284+) that plans a workflow for every substantial task,
  at the current effort level; the `ultracode` keyword in a prompt applies to that task only.

> Reference: [Claude Code Workflows](https://code.claude.com/docs/en/workflows) · see also
> the `sub-agents-patterns` skill (`${CLAUDE_PLUGIN_ROOT}/skills/sub-agents-patterns/SKILL.md`) (comparison table of orchestrations).

## Reuse & guardrails (v2.1.166+)

- **Try the built-in workflow first**, `/deep-research` (verified multi-source research), before
  writing one: many "web fan-out + synthesis" needs are already covered by it.
- **Save a proven run**: in `/workflows`, pressing **`s`** saves the script as a reusable
  command — project (`.claude/workflows/`) or personal (`~/.claude/workflows/`). An `args` parameter
  lets you replay it with a different input (research question, target path…).
- **⚠️ Security — permissions**: a workflow's subagents use your permission rules; if the
  session is in `acceptEdits`, `auto` or `bypassPermissions`, they run in that same mode. Add the
  required tools to the allowlist before a long run, and only let agents write in a controlled area
  (isolated worktree, see rule 11 on permission hygiene).
- **Kill switch & cost**: `disableWorkflows` (settings.json) or `CLAUDE_CODE_DISABLE_WORKFLOWS=1`
  disable the feature; `/workflows` shows token consumption live (a workflow
  costs significantly more than a single context — drive it with an explicit budget).

> Reference: [Claude Code Workflows](https://code.claude.com/docs/en/workflows) · see also
> the `sub-agents-patterns` skill (`${CLAUDE_PLUGIN_ROOT}/skills/sub-agents-patterns/SKILL.md`) (comparison table of orchestrations).
