# Auditar Segurança Paperclip

## MISSÃO

Revisar isolamento de tenancy, tratamento de segredos, portas de aprovação, aplicação de orçamento, canal de adaptador, cabeçalhos HTTP e cadeia de suprimentos.

## Procedimento

### 1. Isolamento de tenant

- [ ] `companyId` vem do caminho da URL ou do ator autenticado e é verificado com `assertCompanyAccess`, nunca aceito do corpo
- [ ] Toda query de repositório filtra por `companyId`
- [ ] Existe um teste de integração de isolamento cross-tenant por módulo
- [ ] Log de auditoria captura tentativas cross-tenant rejeitadas

Grep para padrões suspeitos: `req.body.companyId`, `req.query.companyId`, `WHERE company_id = $1` sem verificação de proveniência.

### 2. Segredos

- [ ] Coluna da tabela `secrets` usa criptografia autenticada (AES-256-GCM) com chave mestre de KMS ou env
- [ ] Segredos entregues aos adaptadores no momento da invocação, não no startup
- [ ] Nenhum valor secreto aparece em qualquer mensagem de log (scan regex de amostras de log armazenadas)
- [ ] `.env` não está no git; `.env.example` está
- [ ] Procedimento de rotação de chave de criptografia de segredos documentado (específico por ambiente, nunca reutilizado)

### 3. Portas de aprovação

- [ ] Decisões de aprovação vivem na tabela `approvals`, append-only (verifique com um trigger DB ou migration)
- [ ] Nenhum caminho de código permite que um adaptador execute uma ação com `requires_approval` antes que o plano de controle retorne `approved`
- [ ] Sem auto-aprovação (o agente requisitante não pode ser o aprovador)

### 4. Orçamentos (limites rígidos)

- [ ] Um teste verifica que no hard stop o escopo é pausado (`pauseReason: "budget"`) e novo trabalho é recusado com HTTP 409
- [ ] O uso sem tarifa (modelos sem preço) é revisado: desde 2026.1023.0 a configuração `unpricedUsagePolicy` da política de orçamento (uso sem tarifa) vale `block` por padrão, então os orçamentos bloqueiam em vez de continuar silenciosamente; nunca mudá-la para `allow` sem uma decisão orçamentária explícita
- [ ] Nenhum caminho de código ultrapassa silenciosamente `budgetMonthlyCents` (métrica `billed_cents`) nem um teto `attempted_runs`
- [ ] Mudanças de orçamento emitem eventos de atividade

### 5. Sandbox de plugin & fronteiras de adaptador

- [ ] Todo plugin instalado declara apenas as capacidades que realmente precisa (revise o manifesto contra seu código)
- [ ] Chamadas `ctx.http` passam pelo cliente controlado pelo host (sem `fetch` / `axios` bruto contrabandeado)
- [ ] Valores de config de plugin vêm de `ctx.config.get()`; sem leituras de `process.env` em runtime
- [ ] Adaptadores não contêm lógica de governança — apenas spawn + supervisão
- [ ] Endpoints públicos rodam atrás de TLS 1.3 (termine em um proxy reverso se necessário)

### 6. Cabeçalhos HTTP (respostas da UI web)

Verifique cabeçalhos enviados:
- `Content-Security-Policy` (sem `unsafe-inline` para scripts)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`
- `Permissions-Policy` presente

### 7. Autenticação

- [ ] Hash de senhas deixado ao Better Auth (scrypt por padrão) ou substituído por Argon2id, mais forte
- [ ] Cookies de sessão `HttpOnly`, `Secure`, `SameSite=Lax`/`Strict`
- [ ] JWT (se usado) — EdDSA / Ed25519, expiração de 15 minutos, DPoP em endpoints sensíveis

### 8. Cadeia de suprimentos

- [ ] `pnpm audit --audit-level=high` limpo
- [ ] `packageManager` fixado em `package.json`
- [ ] Lista de permissões `pnpm.onlyBuiltDependencies` presente
- [ ] Pacotes e imagens publicados têm proveniência verificável (provenance do npm, assinaturas `cosign`)

### 9. Resposta a incidentes

- [ ] Emergency STOP e retomada de uma company testados
- [ ] As chaves de API de agente podem ser revogadas e a revogação é testada
- [ ] Exportação de auditoria por company disponível (`/api/companies/{companyId}/audit/agent-actions.csv`)

## Saída

Relatório markdown com passa/falha por seção, severidade (Blocker / Major / Minor), referências CVE onde relevante, e uma pontuação /20 para `/bear-paperclip:check all`.
