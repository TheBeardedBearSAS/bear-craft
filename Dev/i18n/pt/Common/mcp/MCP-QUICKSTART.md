# Guia de início rápido do MCP

O Model Context Protocol (MCP) estende o Claude Code com ferramentas e fontes de dados externas.

## Configuração rápida

### 1. Context7 (recomendado - documentação atualizada)

Crie o `.mcp.json` na raiz do seu projeto:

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

Uso: adicione “use context7” a qualquer prompt para obter a documentação atualizada das bibliotecas.

### 2. Integração com o GitHub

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

Defina o seu token: `export GITHUB_TOKEN=ghp_xxx`

### 3. Banco de dados (PostgreSQL)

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

## Templates disponíveis

| Template | Servidores incluídos |
|----------|----------------------|
| `context7.mcp.json` | Documentação do Context7 |
| `github.mcp.json` | Integração com o GitHub |
| `postgres.mcp.json` | Banco de dados PostgreSQL |
| `slack.mcp.json` | Mensagens do Slack |
| `full-stack.mcp.json` | Todos os anteriores |

## Exemplo de uso

```
You: use context7 to help me implement Symfony forms

Claude: [Busca a documentação atual de formulários do Symfony 8.2]
        Veja como criar formulários no Symfony 8.2...
```

## Segurança

### Variáveis de ambiente
- **Nunca** faça commit de arquivos `.mcp.json` com tokens reais no controle de versão
- Adicione `.mcp.json` ao seu `.gitignore`
- Use referências a variáveis de ambiente (`${VAR_NAME}`) nos templates
- Guarde os tokens no seu perfil de shell (`~/.bashrc`, `~/.zshrc`) ou em um gerenciador de segredos

### Variáveis de ambiente necessárias

| Template | Variável | Descrição |
|----------|----------|-----------|
| GitHub | `GITHUB_TOKEN` | Token de acesso pessoal com o escopo repo |
| PostgreSQL | `DATABASE_URL` | String de conexão (ex.: `postgresql://user:pass@host:5432/db`) |
| Slack | `SLACK_BOT_TOKEN` | Token de bot que começa com `xoxb-` |
| Slack | `SLACK_TEAM_ID` | ID da equipe do workspace |

### Permissões

| Servidor | Permissões necessárias |
|----------|------------------------|
| GitHub | Escopo `repo` (acesso de leitura e escrita ao repositório) |
| PostgreSQL | Acesso somente leitura recomendado por segurança |
| Filesystem | Restrito apenas ao diretório do projeto |
| Context7 | Nenhuma autenticação necessária |

## Mais informações

Consulte a documentação completa: [docs/MCP.md](/docs/MCP.md)
