# Guide de démarrage rapide MCP

Le Model Context Protocol (MCP) étend Claude Code avec des outils et des sources de données externes.

## Configuration rapide

### 1. Context7 (recommandé - documentation à jour)

Créez `.mcp.json` à la racine de votre projet :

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

Utilisation : ajoutez « use context7 » à n'importe quel prompt pour obtenir la documentation à jour des bibliothèques.

### 2. Intégration GitHub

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

Définissez votre token : `export GITHUB_TOKEN=ghp_xxx`

### 3. Base de données (PostgreSQL)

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

## Templates disponibles

| Template | Serveurs inclus |
|----------|-----------------|
| `context7.mcp.json` | Documentation Context7 |
| `github.mcp.json` | Intégration GitHub |
| `postgres.mcp.json` | Base de données PostgreSQL |
| `slack.mcp.json` | Messagerie Slack |
| `full-stack.mcp.json` | Tous les serveurs ci-dessus |

## Exemple d'utilisation

```
You: use context7 to help me implement Symfony forms

Claude: [Récupère la documentation actuelle des formulaires Symfony 8.2]
        Voici comment créer des formulaires avec Symfony 8.2...
```

## Sécurité

### Variables d'environnement
- Ne **jamais** commiter de fichiers `.mcp.json` contenant de vrais tokens dans le contrôle de version
- Ajoutez `.mcp.json` à votre `.gitignore`
- Utilisez des références de variables d'environnement (`${VAR_NAME}`) dans les templates
- Stockez les tokens dans votre profil shell (`~/.bashrc`, `~/.zshrc`) ou un gestionnaire de secrets

### Variables d'environnement requises

| Template | Variable | Description |
|----------|----------|-------------|
| GitHub | `GITHUB_TOKEN` | Token d'accès personnel avec le scope repo |
| PostgreSQL | `DATABASE_URL` | Chaîne de connexion (ex : `postgresql://user:pass@host:5432/db`) |
| Slack | `SLACK_BOT_TOKEN` | Token de bot commençant par `xoxb-` |
| Slack | `SLACK_TEAM_ID` | ID d'équipe du workspace |

### Permissions

| Serveur | Permissions requises |
|---------|---------------------|
| GitHub | Scope `repo` (accès en lecture et écriture au dépôt) |
| PostgreSQL | Accès en lecture seule recommandé pour la sécurité |
| Filesystem | Limité au répertoire du projet uniquement |
| Context7 | Aucune authentification requise |

## Pour en savoir plus

Voir la documentation complète : [docs/MCP.md](/docs/MCP.md)
