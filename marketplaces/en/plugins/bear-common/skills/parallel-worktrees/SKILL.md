---
name: parallel-worktrees
description: Parallel git worktrees for concurrent Claude Code sessions. Use for multi-feature or writer/reviewer
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash
---

# Parallel Worktrees

This skill provides guidance for running multiple Claude Code sessions concurrently using git worktrees.

See ${CLAUDE_PLUGIN_ROOT}/rules/12-context-management.md for detailed documentation.

## Quick Reference

### Setup

```bash
git worktree add ../feature-name feature/branch-name
cd ../feature-name && claude

# Or let Claude Code create it: .claude/worktrees/<name>/, branch worktree-<name>
claude --worktree feature-name
```

### Writer/Reviewer Pattern

| Terminal | Role | Command |
|----------|------|---------|
| Terminal 1 | Writer | `cd ../feature-auth && claude "Implement feature"` |
| Terminal 2 | Reviewer | `cd ../review-auth && claude "Review the code"` |

### Best Practices

- 3-5 worktrees maximum
- One worktree = one task
- Remove completed worktrees
- Never share sessions between worktrees

### Cleanup

```bash
# List all worktrees
git worktree list

# Remove a worktree
git worktree remove ../feature-name

# Prune stale worktree entries
git worktree prune
```
