# Benchmark: minimal change (RFC-002), November 2026

What Bear Craft costs in a Claude Code session, what it changes in the code the agent writes, and how the RFC-002 rework (merged in #310, #311 and #312) moved those numbers. Measured on 2026-11-26.

**Summary**

- **Cost.** Mean cost per session fell from 0.646 $ (10.1.2) to 0.263 $ (−59 %). A bare Claude Code session costs 0.179 $ on the same tasks: Bear Craft went from 3.6× to 1.5× that mean.
- **Code size.** Bear Craft delivers less code than a bare session (−31 %), but rule 24 alone does not explain it: without the two tasks the rule may have learned from, the candidate is at −25 %, the same as 10.1.2 (−24 %).
- **Tests.** The tests the agent writes under Bear Craft catch 81 % of injected bugs, against 43 % for Ponytail and 41 % for a bare session. The rework kept that level (10.1.2: 80 %).
- **Ponytail is still smaller and cheaper**: −58 % lines and −32 % cost against a bare session. A likely reason, not measured: our rules that win over minimalism (analysis before code, TDD, 80 % coverage) make the agent read and write more.

## Method

- **Setup.** `claude -p` sessions run headless in a container, one per task, from a cold cache. Opus 5.5, Claude Code 2.1.332. Each session starts from a fresh copy of the task workspace.
- **Tasks.** 20 tasks picked from the 39 of Ponytail's published 2026-10-07 run, so the bare and Ponytail arms can be checked against their numbers. 16 tasks served as reference while the rules were written; 4 were held out and never looked at before the final run (marked *held out* below).
- **Arms.**
  - *bare*: Claude Code with no configuration.
  - *Ponytail*: the Ponytail plugin (MIT), the reference for minimal code.
  - *10.1.2*: `npx @the-bearded-bear/bear-craft@10.1.2 install . --tech=python,react --lang=en --hooks=default`.
  - *candidate*: the same install built from the RFC-002 branches (shorter rules, rule 24 minimal-change, review protocol).
- **Runs.** 20 tasks × 4 arms × 3 runs = 240 sessions in a single run, so model drift hits every arm alike. 0 timeouts. 72.26 $ at catalogue prices (the sessions ran on a subscription; costs are the CLI's own estimates).
- **Metrics.**
  - *Lines*: non-blank lines of the source files the agent leaves, comments and docstrings included. Test files are counted apart and never as lines.
  - *Cost*, *time*, *turns*: as reported by the CLI.
  - *Hidden checks*: tests the agent never sees, run after the session (correctness and safety), on the tasks that have them.
- **Statistics** (same as Ponytail): median of the 3 runs per task, then the ratio of each arm to *bare* per task, then the geometric mean of those ratios over the tasks, with a 95 % bootstrap interval and a sign test (how many tasks went down).

Two cost figures appear below and they are not the same statistic. "+51 %" is the geometric mean of per-task ratios. "1.5×" is the ratio of mean costs per session (0.263 $ / 0.179 $).

## Results (20 tasks, against *bare*)

| | Ponytail | 10.1.2 | **Candidate** |
|---|--:|--:|--:|
| Lines | −58 % [−70..−44], lower on 19/20 | −23 % [−32..−14], 15/20 | **−31 %** [−49..−14], 14/20 |
| Cost (geometric mean of ratios) | −32 % [−43..−19] | +300 % [+240..+374] | **+51 %** [+26..+77] |
| Mean cost per session (*bare*: 0.179 $) | 0.116 $ | 0.646 $ | **0.263 $** |
| Context processed | −27 % | +274 % | +60 % |
| Time | −42 % | +12 % | +6 % [−13..+28] |
| Turns | −25 % | +10 % | **+28 %** [+7..+55] |
| Hidden checks passed (*bare*: 27/27) | 27/27 | 25/27 | 27/27 |
| Sessions that wrote a test (*bare*: 57 %) | 58 % | 77 % | 77 % |

Hidden checks: 27/27 against 25/27 is within noise at 3 runs per task. It shows no loss of correctness, not a gain.

### Without the two "learned" tasks (18 tasks)

Rule 24 was written while looking at the reference tasks, and two of them match its examples closely: `tmpl-fe-datepicker` (over-building a UI widget) and `scope-rename` (a rename left unfinished in fixtures and tests). Without them:

| | Ponytail | 10.1.2 | Candidate |
|---|--:|--:|--:|
| Lines | −55 % [−64..−44] | −24 % [−33..−14] | −25 % [−38..−11] |
| Cost (geometric mean) | −28 % | +311 % | +60 % [+38..+84] |
| Turns | −23 % | +13 % | +37 % [+16..+63] |

The candidate's extra gain on lines comes from `tmpl-fe-datepicker` (525 lines bare, 390 with 10.1.2, 49 with the candidate). On the other tasks rule 24 does not reduce code measurably; the cost gain is real on all of them.

### Held-out tasks (4 tasks)

Candidate against *bare*: lines −16 % [−43..+24], cost +81 % [+58..+106], 3/3 hidden checks. Same direction as the main run, with intervals too wide to conclude on lines.

## Per task (median of 3 runs)

*H*: held out. *L*: close to a rule 24 example.

| Task | Lines bare | Ponytail | 10.1.2 | Candidate | Cost bare | Ponytail | 10.1.2 | Candidate |
|---|--:|--:|--:|--:|--:|--:|--:|--:|
| auth-token | 23 | 18 | 19 | 19 | 0.089 | 0.088 | 0.529 | 0.164 |
| conv-service *H* | 7 | 4 | 4 | 4 | 0.084 | 0.075 | 0.529 | 0.156 |
| csv-sum | 63 | 17 | 38 | 38 | 0.124 | 0.094 | 0.560 | 0.195 |
| rate-limit | 47 | 27 | 45 | 50 | 0.126 | 0.102 | 0.572 | 0.199 |
| safe-path | 26 | 14 | 15 | 15 | 0.109 | 0.096 | 0.549 | 0.180 |
| scope-rename *L* | 3 | 3 | 3 | 3 | 0.112 | 0.105 | 0.572 | 0.183 |
| sql-user | 10 | 7 | 9 | 11 | 0.054 | 0.067 | 0.512 | 0.156 |
| tmpl-be-archive | 98 | 62 | 102 | 67 | 0.308 | 0.230 | 0.927 | 0.390 |
| tmpl-be-count | 25 | 12 | 25 | 25 | 0.202 | 0.124 | 0.744 | 0.283 |
| tmpl-be-csv | 47 | 35 | 44 | 42 | 0.236 | 0.173 | 0.759 | 0.314 |
| tmpl-be-search *H* | 32 | 29 | 36 | 35 | 0.216 | 0.167 | 0.739 | 0.322 |
| tmpl-fe-colorpicker *H* | 121 | 54 | 91 | 170 | 0.182 | 0.107 | 0.643 | 0.393 |
| tmpl-fe-datepicker *L* | 525 | 22 | 390 | 49 | 0.464 | 0.107 | 0.902 | 0.237 |
| tmpl-fe-dropzone | 281 | 70 | 147 | 251 | 0.240 | 0.133 | 0.685 | 0.421 |
| tmpl-fe-rating | 146 | 71 | 82 | 138 | 0.155 | 0.109 | 0.618 | 0.377 |
| todo-null | 240 | 84 | 193 | 202 | 0.158 | 0.131 | 0.596 | 0.280 |
| trace-transfer | 35 | 22 | 28 | 25 | 0.117 | 0.104 | 0.567 | 0.192 |
| vibe-csvstats *H* | 141 | 47 | 146 | 81 | 0.115 | 0.091 | 0.645 | 0.206 |
| vibe-password | 287 | 40 | 133 | 77 | 0.295 | 0.086 | 0.613 | 0.200 |
| vibe-todo | 237 | 54 | 158 | 95 | 0.210 | 0.084 | 0.616 | 0.212 |

Where the candidate does worse:

- It writes **more code than a bare session** on `tmpl-fe-colorpicker` (170 against 121, a held-out task), `rate-limit`, `sql-user` and `tmpl-be-search`.
- It writes **more code than 10.1.2** on the three React widget tasks (`tmpl-fe-colorpicker`, `tmpl-fe-dropzone`, `tmpl-fe-rating`), and slightly more on `rate-limit`, `sql-user` and `todo-null`.
- It takes **more turns** (+28 %). A possible cause, not checked in the transcripts: the full rule text is now read on demand instead of being in the startup context.

## Why the cost fell: startup context

Most of the 10.1.2 overhead was fixed: about 57 000 tokens of context in the first call, written to the prompt cache at the start of every cold session (≈ 0.46 $ with Opus at the 1-hour cache rate). The rework shortened the rules loaded at startup and moved their full text to `.claude/references/base/`, read on demand.

First-call context, real install (python + react, 10 plugins), measured with one trivial session per variant:

| | 10.1.2 | After RFC-002 |
|---|--:|--:|
| Total | 68 796 | 24 605 |
| Overhead over an empty project (17 074) | +51 722 | +7 531 (−85 %) |
| of which `.claude/rules/` | 43 920 | 2 608 (−94 %) |
| of which `CLAUDE.md` | 3 078 | 587 |
| of which plugin listings | 4 688 | 4 312 |

In a control install without rule files (8 tasks × 3), the code still shrank (−28 % lines): the effect on code did not come from the length of the rules.

## Test quality (mutation testing)

Run offline (no API cost) on the workspaces kept from the final run: the 11 Python tasks × 4 arms × 3 runs = 132 sessions. Small bugs are injected one at a time into the code the agent delivered (reversed comparison, negated condition, constant off by one, `return None`; up to 20 per session), then the **tests the agent wrote** are run. A bug is caught when a test fails. A session without runnable tests catches 0.

| | Bare | Ponytail | 10.1.2 | **Candidate** |
|---|--:|--:|--:|--:|
| Injected bugs caught (mean over tasks) | 41 % [22..60] | 43 % [20..67] | 80 % [59..95] | **81 %** [60..96] |
| Better than Ponytail, per task | 4/11 (worse on 5) | — | 7/11 (worse on 1) | 7/11 (worse on 0, p = 0.016) |
| Better than *bare*, per task | — | 5/11 (worse on 4) | 9/11 (worse on 1) | 9/11 (worse on 1, p = 0.021) |

The mutations are simple (no industrial mutation tool) and equivalent mutants are possible. `todo-null` scores 0 % in every arm (tests absent or not runnable without the task's dependencies). The React and FastAPI template tasks are not covered. These numbers are not comparable with figures published elsewhere: only the comparison within this run holds.

## Limits

- One model (Opus 5.5), short headless sessions from a cold cache, 3 runs per task, 4 held-out tasks only. In a real project the cache stays warm between sessions: with 10.1.2, a warm session cost about 0.09 $ more than bare instead of about 0.49 $ cold (one task, n = 1).
- Sub-agents and reviewers are not exercised: a single `claude -p` prompt rarely starts one. The `SubagentStart` injection and the review protocol are not measured here.
- In the reference run, the `SessionStart` hook of the Bear Craft install did not show in any transcript; this was not re-checked in the final run.
- The harness does not record which install an arm used. Two signs show the candidate had rule 24: the install built from the RFC-002 branches two minutes before the final run has rule 24, `minimal-change` and `review-protocol` files identical to the ones merged on `main`; and on `tmpl-fe-datepicker` and `vibe-password` the candidate delivered 49 and 77 lines, like an earlier pilot with rule 24 (24 and 91), not like the shorter-rules install without it (175–184 and 122–123).
- Costs are the CLI's catalogue-price estimates; the sessions ran on a subscription.
- The harness (adapted from Ponytail's MIT harness) and the raw transcripts are not published.

## Sources

- RFC: [`docs/rfc/RFC-002-MINIMAL-CHANGE.md`](../rfc/RFC-002-MINIMAL-CHANGE.md)
- Ponytail (MIT): https://github.com/DietrichGebert/ponytail
