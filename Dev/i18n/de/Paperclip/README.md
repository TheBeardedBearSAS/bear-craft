# Paperclip — Bear-Craft Integration

> **Paperclip**: Open-Source-Orchestrierung für Unternehmen ohne menschliches Personal.
> Docs: https://docs.paperclip.ing/ · Repo: https://github.com/paperclipai/paperclip · License: MIT

Dieses Verzeichnis enthält die Bear-Craft-Regeln, -Befehle, -Skills und -Templates für die Arbeit mit Paperclip — sowohl als **Contributor** zu einer Paperclip-Codebasis als auch als **Operator**, der Paperclip mit Claude Code als Adapter verwendet.

## Stack

| Tool | Version |
|---|---|
| Node.js | 24.11+ LTS |
| TypeScript | 7.0+ (Upstream-Monorepo; generierte Plugins pinnen ^5.7.3) |
| pnpm | 9.15+ |
| React | 19+ (web UI) |
| Vitest | 5.0+ (Upstream; generierte Plugins pinnen ^3.0.5) |
| PostgreSQL | 15+ (oder embedded für dev) |
| Paperclip | 2026.1221.0+ |

## Inhalt

```
Paperclip/
├── CLAUDE.md.template
├── README.md                   (diese Datei)
├── rules/                      # 7 Regeldateien (Architektur, Standards, Tooling, Testing, Qualität, Sicherheit, Adapter-Protokoll)
├── commands/                   # 8 Slash-Befehle (check-*, generate-*, setup-company)
├── templates/                  # Adapter + agent-config Vorlagen
├── checklists/                 # pre-commit, new-feature, new-adapter
├── agents/                     # paperclip-reviewer
└── skills/                     # 6 On-Demand-Skills
```

## Befehle

| Befehl | Zweck |
|---|---|
| `/bear-paperclip:check all` | Vollständiges Audit (Architektur + Qualität + Tests + Sicherheit + Adapter-Protokoll), Score /100 |
| `/bear-paperclip:check architecture` | Two-Layer-Trennung + Modulgrenzen + Activity-Log-Abdeckung |
| `/bear-paperclip:check code-quality` | TypeScript-Strenge, Lint, Komplexität, Logging-Hygiene |
| `/bear-paperclip:check testing` | Abdeckung, Adapter-Tests, mandantenübergreifende Isolation |
| `/bear-paperclip:check security` | Mandantentrennung, Secrets, Genehmigungen, Budgets, Not-Stopp |
| `/bear-paperclip:generate-adapter` | Generiert einen Adapter (local / process / http) |
| `/bear-paperclip:generate-agent-config` | Entwirft ein JSON-Payload zum Einstellen eines Agents (Monatsbudget in Cent) |
| `/bear-paperclip:setup-company` | Bootstrapped eine neue Paperclip-Company End-to-End |

## Installation

### Via Makefile (aus einem bear-craft Checkout)

```bash
make install-paperclip TARGET=/path/to/my/paperclip-project RULES_LANG=en
```

### Via Skript

```bash
./Dev/scripts/install-paperclip-rules.sh --lang=en /path/to/my/paperclip-project
```

### Flags

`--install` · `--update` · `--force` · `--preserve-config` · `--dry-run` · `--backup` · `--interactive` · `--lang=<en|fr|es|de|pt>`

## Governance-Invarianten (nicht verhandelbar)

- Adapter halten niemals Governance-Zustand (Budgets, Approvals, Permissions sind ausschließlich Control-Plane).
- Budgets sind harte Grenzen. Stille Überschreitungen sind niemals akzeptabel.
- Approvals blockieren die Adapter-Ausführung, bis die Control-Plane eine Entscheidung zurückgibt.
- Jede DB-Mutation emittiert ein Activity-Event. Das Activity-Log ist append-only.
- `companyId` kommt aus dem URL-Pfad und wird serverseitig autorisiert (`assertCompanyAccess`), nie aus dem Body übernommen.
- Plugins deklarieren minimale Capabilities; der Host lehnt Out-of-Scope-Aufrufe mit `CapabilityDeniedError` ab.
- Öffentliche Endpoints laufen hinter TLS 1.3; Operator-Auth via Better Auth mit rotiertem `BETTER_AUTH_SECRET`.

## Links

- Paperclip docs: https://docs.paperclip.ing/
- Paperclip repo: https://github.com/paperclipai/paperclip
- Bear-Craft: https://github.com/TheBeardedBearSAS/bear-craft
