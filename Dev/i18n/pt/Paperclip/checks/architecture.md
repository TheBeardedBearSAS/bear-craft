# Auditar Arquitetura Paperclip

## MISSÃO

Validar a arquitetura de duas camadas (plano de controle + adaptadores) e limites de módulos de um projeto Paperclip.

## Procedimento

### 1. Estrutura do Workspace

- [ ] Diretórios `server/`, `ui/`, `cli/`, `packages/` presentes
- [ ] `packages/` contém `shared/`, `db/`, `adapter-utils/`, `mcp-server/`, `adapters/`, `plugins/`
- [ ] `pnpm-workspace.yaml` lista os workspaces
- [ ] `package.json` raiz declara `"packageManager": "pnpm@9.15.x"`
- [ ] `pnpm run preflight:workspace-links` passa
- [ ] Sem config legada de Lerna / npm workspaces remanescente

### 2. Módulos do plano de controle

As rotas HTTP ficam em `server/src/routes/` e os serviços em `server/src/services/`. Os módulos funcionais em `server/src/modules/<name>/` usam três camadas (`adapters → application → domain`, ver o README). Para cada módulo:

- [ ] `domain/` — regras puras: sem `drizzle-orm`, `@paperclipai/db`, serviços, rotas ou I/O do Node
- [ ] `application/` — casos de uso e portas: sem cliente SQL, adaptador concreto ou helper de erro HTTP
- [ ] `adapters/` — implementações das portas (Postgres, transações, processos)
- [ ] Código externo importa apenas o `index.ts` do módulo
- [ ] `pnpm check:module-boundaries` passa

Marcar: qualquer rota que leia o DB diretamente, qualquer serviço que construa strings SQL, qualquer import cross-module contornando a camada de serviço.

### 3. Adaptadores (built-in, `packages/adapters/*`)

- [ ] Cada adaptador vive sob `packages/adapters/<name>/` e é nomeado `@paperclipai/adapter-<name>`
- [ ] `src/index.ts` exporta `type`, `label`, `models`, `agentConfigurationDoc`
- [ ] Subpaths opcionais (`./server`, `./ui`, `./cli`) estão presentes apenas quando implementados
- [ ] **Sem lógica de governança** dentro do adaptador — o servidor possui orçamentos / aprovações / permissões
- [ ] Bootstrap do servidor registra via `registerServerAdapter(...)`

### 3b. Plugins (`@paperclipai/plugin-sdk`)

- [ ] Scaffold via `@paperclipai/create-paperclip-plugin` (ou estruturalmente equivalente)
- [ ] `definePlugin({ setup, onHealth })` na entrada do worker
- [ ] Manifesto declara apenas capacidades necessárias
- [ ] Sem segredos lidos do disco; sempre via `ctx.secrets.resolve(ref)`

### 4. Tipos compartilhados

- [ ] `packages/shared/src/types/` contém apenas declarações de tipo `.ts`
- [ ] Sem código de runtime (sem funções, sem classes)
- [ ] Sem imports de frameworks (React, Express, etc.)

### 5. UI Web

- [ ] Cliente de API `ui/src/` consome tipos do servidor via `@paperclipai/shared` — sem `fetch` artesanal com respostas sem tipo
- [ ] Sem decisões de governança em componentes (sem "if budget > X then hide button" — servidor decide, UI renderiza)

### 6. Cobertura de log de atividades

Grep para cada mutação de DB (`INSERT`, `UPDATE`, `DELETE` não em migrations/seeds). Cada uma deve estar adjacente a uma emissão de evento de atividade. Relate mutações sem um `logActivity(...)` correspondente.

### 7. Spec OpenAPI

- [ ] `server/src/routes/openapi.ts` descreve as rotas (servido em `GET /api/openapi.json`)
- [ ] Toda rota tem uma operação correspondente
- [ ] Cliente API sincronizado com as rotas do servidor (tipos compartilhados via `@paperclipai/shared`)

## Saída

Relatório markdown com:
- Passou/falhou por checkbox acima
- Caminhos de arquivos ofensores (números de linha quando disponíveis)
- Severidade: Blocker / Major / Minor
- Pontuação /25 para uso por `/bear-paperclip:check all`
