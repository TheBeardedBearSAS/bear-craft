# Migration Guide v10 → v11

> **v11.0.0** has two changes that can break a setup: the rules that every session loads are shorter (RFC-002), and the
> claude-craft aliases kept during 10.x are gone. Commands, agents and skills keep their names.

---

## 1. Shorter rules, full text on demand

The 8 Common rules in `.claude/rules/` are now short imperative versions (about 6 KB in total instead of about 109 KB) that keep
every threshold. The full text moved to `.claude/references/base/<topic>.md` and each rule points to it. Rule 24
(minimal change) and the reviewers' shared protocol (`references/base/review-protocol.md`) are new.

Why: the rules loaded at startup made every fresh session cost about 3.6 times a bare Claude Code session. After the change it is about 1.5 times, with the same test quality. Method and figures:
[`docs/benchmarks/2026-12-minimal-change.md`](benchmarks/2026-12-minimal-change.md).

**What to do:** run `bear-craft update` in each project. It replaces the rule files and installs the references.
Things to check:

- **You edited a file in `.claude/rules/`.** `update` replaces it. Commit `.claude/` first, then use `git diff` to
  find your additions and move them to `CLAUDE.local.md` or to a rule file of your own.
- **Your scripts, prompts or docs quote a rule's long text or link to a section of it.** Point them to
  `.claude/references/base/<topic>.md`.
- **The root `CLAUDE.md` of your project is never touched by `update`**, so it still carries the long 10.x scaffold
  (about 6 KB of Scrum/BMAD guide, loaded in every session). You can trim it to the stack, the quality gates and a
  pointer: the guide now lives in `project-management/README.md`.

## 2. claude-craft aliases removed

These were deprecated in 10.0.0 ([MIGRATION-v10.md](MIGRATION-v10.md)):

| Removed | Use instead |
|---------|-------------|
| Command `claude-craft` (and its shell completions) | `bear-craft` |
| `CLAUDE_CRAFT_USER` (Kanban author) | `BEAR_CRAFT_USER` (or `--user`) |
| Community skill packages `claude-craft-skill-*` | Republish as `bear-craft-skill-*` |
| `ClaudeCraftCLI` export | `BearCraftCLI` |
| Shell lib `~/.local/lib/claude-craft/` (read by `install-rtk.sh`) | `~/.local/lib/bear-craft/` |
| Site language key `claude_craft_lang` (localStorage) | `bear_craft_lang` (pick the language again once) |

**What to do:**

- Replace `claude-craft` with `bear-craft` in scripts, CI jobs and aliases. A global install of the old package
  `@the-bearded-bear/claude-craft` still provides a 9.4.0 `claude-craft`; remove it with
  `npm uninstall -g @the-bearded-bear/claude-craft`.
- Rename `CLAUDE_CRAFT_USER` to `BEAR_CRAFT_USER` in your environment. Otherwise the Kanban falls back to `git user.name`.
