# MCP-Schnellstartanleitung

Das Model Context Protocol (MCP) erweitert Claude Code um externe Werkzeuge und Datenquellen.

## Schnelle Einrichtung

### 1. Context7 (empfohlen – aktuelle Dokumentation)

Erstelle `.mcp.json` im Wurzelverzeichnis deines Projekts:

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

Verwendung: Füge einem beliebigen Prompt „use context7“ hinzu, um aktuelle Bibliotheksdokumentation zu erhalten.

### 2. GitHub-Integration

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```

Setze dein Token: `export GITHUB_TOKEN=ghp_xxx`

### 3. Datenbank (PostgreSQL)

```json
{
  "mcpServers": {
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "POSTGRES_CONNECTION_STRING": "${DATABASE_URL}"
      }
    }
  }
}
```

## Verfügbare Vorlagen

| Vorlage | Enthaltene Server |
|---------|-------------------|
| `context7.mcp.json` | Context7-Dokumentation |
| `github.mcp.json` | GitHub-Integration |
| `postgres.mcp.json` | PostgreSQL-Datenbank |
| `slack.mcp.json` | Slack-Nachrichten |
| `full-stack.mcp.json` | Alle oben genannten |

## Anwendungsbeispiel

```
You: use context7 to help me implement Symfony forms

Claude: [Ruft die aktuelle Formulardokumentation von Symfony 8.2 ab]
        So erstellst du Formulare in Symfony 8.2...
```

## Sicherheit

### Umgebungsvariablen
- Committe **niemals** `.mcp.json`-Dateien mit echten Tokens in die Versionsverwaltung
- Füge `.mcp.json` zu deiner `.gitignore` hinzu
- Verwende in Vorlagen Verweise auf Umgebungsvariablen (`${VAR_NAME}`)
- Speichere Tokens in deinem Shell-Profil (`~/.bashrc`, `~/.zshrc`) oder in einem Secrets-Manager

### Benötigte Umgebungsvariablen

| Vorlage | Variable | Beschreibung |
|---------|----------|--------------|
| GitHub | `GITHUB_TOKEN` | Persönliches Zugriffstoken mit dem Scope repo |
| PostgreSQL | `DATABASE_URL` | Verbindungsstring (z. B. `postgresql://user:pass@host:5432/db`) |
| Slack | `SLACK_BOT_TOKEN` | Bot-Token, das mit `xoxb-` beginnt |
| Slack | `SLACK_TEAM_ID` | Team-ID des Workspace |

### Berechtigungen

| Server | Erforderliche Berechtigungen |
|--------|------------------------------|
| GitHub | Scope `repo` (Lese- und Schreibzugriff auf das Repository) |
| PostgreSQL | Aus Sicherheitsgründen wird reiner Lesezugriff empfohlen |
| Filesystem | Nur auf das Projektverzeichnis beschränkt |
| Context7 | Keine Authentifizierung erforderlich |

## Weitere Informationen

Siehe die vollständige Dokumentation: [docs/MCP.md](/docs/MCP.md)
