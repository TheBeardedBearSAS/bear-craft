# Guía de inicio rápido de MCP

El Model Context Protocol (MCP) amplía Claude Code con herramientas y fuentes de datos externas.

## Configuración rápida

### 1. Context7 (recomendado: documentación actualizada)

Cree `.mcp.json` en la raíz de su proyecto:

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

Uso: añada «use context7» a cualquier prompt para obtener documentación actualizada de las bibliotecas.

### 2. Integración con GitHub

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

Defina su token: `export GITHUB_TOKEN=ghp_xxx`

### 3. Base de datos (PostgreSQL)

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

## Plantillas disponibles

| Plantilla | Servidores incluidos |
|-----------|----------------------|
| `context7.mcp.json` | Documentación de Context7 |
| `github.mcp.json` | Integración con GitHub |
| `postgres.mcp.json` | Base de datos PostgreSQL |
| `slack.mcp.json` | Mensajería de Slack |
| `full-stack.mcp.json` | Todos los anteriores |

## Ejemplo de uso

```
You: use context7 to help me implement Symfony forms

Claude: [Obtiene la documentación actual de formularios de Symfony 8.2]
        Así se crean formularios en Symfony 8.2...
```

## Seguridad

### Variables de entorno
- **Nunca** incluya en el control de versiones archivos `.mcp.json` que contengan tokens reales
- Añada `.mcp.json` a su `.gitignore`
- Use referencias a variables de entorno (`${VAR_NAME}`) en las plantillas
- Guarde los tokens en su perfil de shell (`~/.bashrc`, `~/.zshrc`) o en un gestor de secretos

### Variables de entorno requeridas

| Plantilla | Variable | Descripción |
|-----------|----------|-------------|
| GitHub | `GITHUB_TOKEN` | Token de acceso personal con alcance repo |
| PostgreSQL | `DATABASE_URL` | Cadena de conexión (p. ej. `postgresql://user:pass@host:5432/db`) |
| Slack | `SLACK_BOT_TOKEN` | Token de bot que comienza con `xoxb-` |
| Slack | `SLACK_TEAM_ID` | ID de equipo del workspace |

### Permisos

| Servidor | Permisos requeridos |
|----------|---------------------|
| GitHub | Alcance `repo` (acceso de lectura y escritura al repositorio) |
| PostgreSQL | Se recomienda acceso de solo lectura por seguridad |
| Filesystem | Limitado únicamente al directorio del proyecto |
| Context7 | No requiere autenticación |

## Más información

Consulte la documentación completa: [docs/MCP.md](/docs/MCP.md)
