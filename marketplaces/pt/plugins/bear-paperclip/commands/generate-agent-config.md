---
description: Rascunho de payload hire agente Paperclip (para a API ou o dashboard)
argument-hint: [agent-name]
---

# Rascunhar uma Contratação de Agente Paperclip

## Argumentos

1. `agent-name` (obrigatório) — rotulo kebab-case para o novo agente (ex. `senior-coder`, `qa-bot`)

## MISSÃO

Produzir um payload bem-formado para contratar um agente Paperclip. Paperclip **não** contrata agentes de um arquivo `.yaml` via CLI (verificado no código da CLI em v2026.1221.0) — a contratação acontece através do dashboard, `paperclipai agent hire --payload-json '<json>'` ou `POST /api/companies/:companyId/agents`. Este comando rascunha o payload JSON e guia o operador através do preenchimento.

## Procedimento

### 1. Coletar entradas (interativo)

Pergunte nesta ordem:
- `companyId` de destino (precisa existir — veja `/bear-paperclip:setup-company` ou `paperclipai company list`)
- `adapterType` — um tipo registrado (ex.: `claude_local`, `codex_local`, `gemini_local`, `cursor`, `opencode_local`, `pi_local`). O `agentConfigurationDoc` do adaptador lista os subcampos aceitos.
- Nome do agente (`$1`)
- `role` — um entre `ceo`, `cto`, `cmo`, `cfo`, `security`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, `general`
- `title` e `capabilities` (texto livre, opcionais)
- Id do modelo (precisa estar na lista `models` do adaptador)
- `budgetMonthlyCents` (inteiro, centavos por mês civil; `0` ou omitido = sem orçamento; um valor positivo exige um usuário board)
- Configuração específica do adaptador: `cwd`, `model`, `extraArgs`, `env`, `workspaceStrategy`, `timeoutSec`, `graceSec` e suas opções próprias (ex.: `dangerouslySkipPermissions` para `claude_local`)

### 2. Emitir o payload

```json
{
  "name": "{{AGENT_NAME}}",
  "role": "{{ROLE}}",
  "title": "{{TITLE}}",
  "capabilities": "{{CAPABILITIES}}",
  "adapterType": "{{ADAPTER_TYPE}}",
  "adapterConfig": {
    "model": "{{MODEL_ID}}",
    "cwd": "{{CWD}}",
    "timeoutSec": 900,
    "graceSec": 15,
    "extraArgs": [],
    "env": {},
    "workspaceStrategy": {
      "type": "git_worktree",
      "baseRef": "main"
    }
  },
  "budgetMonthlyCents": {{BUDGET_MONTHLY_CENTS}}
}
```

> **Schema:** `createAgentSchema` / `createAgentHireSchema` em `packages/shared/src/validators/agent.ts` (verificado na v2026.1221.0). Chaves desconhecidas são descartadas sem erro: um campo de orçamento escrito errado cria um agente sem orçamento.

### 3. Enviar

**A — Dashboard:** cole os campos em **Agents → Hire** e envie.

**B — API:**
```bash
paperclipai agent list -C <companyId>                      # confirme que a empresa e acessível
curl -X POST "http://localhost:3100/api/companies/<companyId>/agent-hires" \
  -H "Origin: http://localhost:3100" \
  -H "Content-Type: application/json" \
  -H "Cookie: <session cookie do dashboard>" \
  -d @./agent-hire.json
```

(Autentique via sessão Better Auth. Veja `docs.paperclip.ing` para a receita auth usada por seu deployment.)

### 4. Verificar

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai activity list -C <companyId>       # procure 'agent.hire_created'
```

## Checklist pos-rascunho

- [ ] `adapterType` corresponde a um adapter atualmente registrado
- [ ] `model` existe na lista `models` desse adapter
- [ ] `budgetMonthlyCents` como inteiro positivo quando a aplicação é desejada
- [ ] Config especifico adapter passa o validador próprio do adapter (o dashboard rejeitara se nao)
- [ ] Sem valores secret inline — use refs secret onde o adapter suporta

## Output

Imprima o JSON rascunhado mais as instruções exatas curl + dashboard. **Nao** envie automaticamente.
