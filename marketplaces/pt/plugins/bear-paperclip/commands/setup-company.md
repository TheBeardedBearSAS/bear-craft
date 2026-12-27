---
description: Bootstrap uma nova empresa Paperclip (onboarding + primeiro agente)
argument-hint: [company-name]
---

# Fazer Bootstrap de uma Nova Empresa Paperclip

## Argumentos

1. `company-name` (obrigatório) — nome curto, descritivo (ex. "Acme Labs")

## MISSÃO

Guiar um operador através do onboarding: instalar, criar a instancia, bootstrap da conta operador inicial, criar a empresa via UI, e executar o primeiro agente com o adapter `claude-local`.

> A CLI `paperclipai` (verificada no código-fonte em v2026.1221.0) expõe sim `paperclipai company create --payload-json <json>` (payload JSON CreateCompany), além de `paperclipai company import` e do dashboard. Não invente outras flags — abra `paperclipai company --help` e siga o que está lá.

## Procedimento

### 1. Precondições

- [ ] Node.js 24.11+ e pnpm 9.15+ instalados
- [ ] PostgreSQL acessível **OU** aceite o Postgres embedado para dev local
- [ ] Porta 3100 disponível (ou defina `PORT`)

### 2. Instalar e fazer onboard

Caminho mais rápido:

```bash
npx paperclipai onboard --yes
```

Ou de um checkout:

```bash
git clone https://github.com/paperclipai/paperclip.git
cd paperclip
pnpm install
pnpm dev
```

O dashboard padrão e `http://localhost:3100` (ou qualquer `PORT` que você definir).

### 3. Verificação diagnostica

```bash
paperclipai doctor
# ou, para tentar reparos automáticos:
paperclipai doctor --repair --yes
```

Corrija qualquer coisa reportada como falha rigorosa antes de prosseguir.

### 4. Fazer bootstrap do primeiro operador (CEO)

Dois caminhos estão disponíveis dependendo do contexto de implantação:

**A — Reivindicação via navegador (instancia privada / auto-hospedada nao reivindicada):** Se a instancia ainda nao foi reivindicada, navegue para `http://localhost:3100` em um navegador. Uma tela de primeira execução deve aparecer, permitindo configurar a conta de administrador inicial diretamente. Use este caminho quando a instancia foi recentemente implantada e nao tem operador existente.

**B — Bootstrap CLI (apenas modo `authenticated`):** gere a URL de convite do primeiro CEO:

```bash
paperclipai auth bootstrap-ceo
```

> **Qual caminho se aplica?** Se o dashboard redireciona para uma pagina de reivindicacao/configuracao no primeiro carregamento, use o caminho A. Se mostrar um formulário de login, use o caminho B (ou a instancia ja tem um operador). Consulte `docs.paperclip.ing` para o comportamento exato da sua versão.

O comando exibe uma URL de convite (72 h por padrão) usada para criar a primeira conta CEO; ele não cria a conta por si só. Compartilhe apenas por um canal seguro.

### 5. Criar a empresa

Além de `paperclipai company create --payload-json <json>`, dois caminhos são suportados:

**A — Dashboard (recomendado para usuários primeira vez):**
- Entre em `http://localhost:3100` com o operador bootstrap
- **Companies → New** → defina o nome "$1" e um slug URL

**B — Importar de um pacote preparado:**
```bash
paperclipai company import --target new --new-company-name "$1" path/to/company.pcpkg
```

De qualquer forma, anote o `companyId` retornado.

### 6. Listar empresas para confirmar

```bash
paperclipai company list
paperclipai company get <companyId>
```

### 7. Verificar disponibilidade de adapter

Paperclip envia com tipos de adapter built-in (`BUILTIN_ADAPTER_TYPES` em v2026.1221.0):
`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`.

Eles se registram no registro adapter server em boot. Use o dashboard (ou as rotas `/api/companies/:companyId/adapters/:type/...`) para confirmar que o que você quer esta presente e respondendo.

### 8. Contratar o primeiro agente

Paperclip **não** contrata agentes de um arquivo YAML via CLI (em v2026.1221.0 a CLI recebe um payload JSON: `paperclipai agent hire --payload-json '<json>'` cria um pedido de contratação, `paperclipai agent create --payload-json '<json>'` cria um agente). Contrate um agente:

- **Via dashboard**: **Agents → Hire** com adapter `claude_local`, escolha um modelo, defina um orçamento, atribua um goal.
- **Via HTTP API**: `POST /api/companies/:companyId/agents` (autenticado). Campos: `adapterType`, config especifico adapter, metadata agente. Veja `server/src/routes/agents.ts` para o shape autoritativo.

Apos contratar, inspecione-o:

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
```

### 9. Inbox de aprovações

Teste as aprovações:

```bash
paperclipai approval list -C <companyId>
# quando uma solicitação esta pendente:
paperclipai approval approve <approvalId>
# ou reject / request-revision / comment
paperclipai approval reject <approvalId> --decision-note "<razao curta>"
```

### 10. Opcional — instalar um plugin

```bash
paperclipai plugin list
paperclipai plugin examples     # veja exemplos scaffolded
paperclipai plugin install <package>
paperclipai plugin inspect <pluginKey>
paperclipai plugin enable <pluginKey>
```

### 11. Atividade e auditoria

```bash
paperclipai activity list -C <companyId>
# filtrar por empresa, intervalo datas, etc.
```

### 12. Documentar localmente

Crie um diretório `.paperclip/` local ao repo com notas operador nao-secret:

```
.paperclip/
├── README.md           # quem entra, como o primeiro agente foi contratado
└── runbook.md          # Emergency STOP, plugin-disable, procedimentos export
```

Commite. **Nunca commite secrets, `.env`, ou o `BETTER_AUTH_SECRET`.**

## Checklist pos-setup

- [ ] Dashboard acessível e operador CEO pode entrar
- [ ] `paperclipai doctor` totalmente verde
- [ ] Empresa visível em `paperclipai company list`
- [ ] Adapter alvo (`claude_local` ou similar) registrado e respondendo
- [ ] Primeiro agente contratado e produzindo atividade
- [ ] Fluxo aprovações testado end-to-end
- [ ] `.paperclip/` commitado sem secrets

## Output

Reporte: ID empresa, adapter(s) disponíveis, ID primeiro agente, URL dashboard, e os comandos CLI exatos que funcionaram. Link para https://docs.paperclip.ing/foundation/quickstart para follow-ups.
