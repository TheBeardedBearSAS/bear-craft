---
description: Redactar un payload de contratación de agente Paperclip (para la API o el dashboard)
argument-hint: [nombre-agente]
---

# Redactar Contratación de Agente Paperclip

## Argumentos

1. `agent-name` (requerido) — etiqueta en kebab-case para el nuevo agente (ej. `senior-coder`, `qa-bot`)

## MISIÓN

Producir un payload bien formado para contratar un agente Paperclip. Paperclip **no** contrata agentes desde un archivo `.yaml` vía CLI (verificado en el código del CLI en v2026.1221.0) — la contratación ocurre a través del dashboard, `paperclipai agent hire --payload-json '<json>'` o `POST /api/companies/:companyId/agents`. Este comando redacta el payload JSON y guía al operador a llenarlo.

## Procedimiento

### 1. Recolectar inputs (interactivo)

Preguntar en orden:
- `companyId` de destino (debe existir — ver `/bear-paperclip:setup-company` o `paperclipai company list`)
- `adapterType` — un tipo registrado (p. ej. `claude_local`, `codex_local`, `gemini_local`, `cursor`, `opencode_local`, `pi_local`). El `agentConfigurationDoc` del adaptador enumera los subcampos aceptados.
- Nombre del agente (`$1`)
- `role` — uno de `ceo`, `cto`, `cmo`, `cfo`, `security`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, `general`
- `title` y `capabilities` (texto libre, opcionales)
- Id de modelo (debe estar en la lista `models` del adaptador)
- `budgetMonthlyCents` (entero, céntimos por mes natural; `0` u omitido = sin presupuesto; un valor positivo requiere un usuario board)
- Configuración propia del adaptador: `cwd`, `model`, `extraArgs`, `env`, `workspaceStrategy`, `timeoutSec`, `graceSec` y sus opciones específicas (p. ej. `dangerouslySkipPermissions` para `claude_local`)

### 2. Emitir el payload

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

> **Esquema:** `createAgentSchema` / `createAgentHireSchema` en `packages/shared/src/validators/agent.ts` (comprobado en v2026.1221.0). Las claves desconocidas se descartan sin error: un campo de presupuesto mal escrito crea un agente sin presupuesto.

### 3. Enviar

**A — Dashboard:** pegar los campos en **Agents → Hire** y enviar.

**B — API:**
```bash
paperclipai agent list -C <companyId>                      # confirmar que la compañía es alcanzable
curl -X POST "http://localhost:3100/api/companies/<companyId>/agent-hires" \
  -H "Origin: http://localhost:3100" \
  -H "Content-Type: application/json" \
  -H "Cookie: <cookie de sesión desde el dashboard>" \
  -d @./agent-hire.json
```

(Autenticar vía sesión Better Auth. Ver `docs.paperclip.ing` para la receta auth usada por tu despliegue.)

### 4. Verificar

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai activity list -C <companyId>       # buscar 'agent.hire_created'
```

## Checklist post-redacción

- [ ] `adapterType` coincide con un adaptador actualmente registrado
- [ ] `model` existe en la lista `models` de ese adaptador
- [ ] `budgetMonthlyCents` como entero positivo cuando se desea aplicación
- [ ] Config específico del adaptador pasa el validador propio del adaptador (el dashboard rechazará si no)
- [ ] Sin valores de secreto inline — usar refs de secreto donde el adaptador los soporta

## Output

Imprimir el JSON redactado más las instrucciones exactas de curl + dashboard. **No** enviar automáticamente.
