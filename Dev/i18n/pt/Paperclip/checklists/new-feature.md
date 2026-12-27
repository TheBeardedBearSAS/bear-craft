# Checklist Nova Feature — Paperclip

Uma feature em Paperclip tipicamente toca um ou mais **módulos** (`server/src/modules/*`) e as vezes um **adapter**. Use esta checklist end-to-end.

## 0. Análise (antes de escrever código)

- [ ] Identifique o(s) dominio(s) afetado(s) (agents / approvals / costs / …)
- [ ] Determine se governança e impactada (orçamentos, aprovações, activity log)
- [ ] Liste a migração de dados, se houver
- [ ] Verifique implicações cross-tenant
- [ ] Escreva uma nota design 5-linhas: o que muda, por que, quais arquivos

## 1. Schema (se aplicável)

- [ ] Migration gerada em `packages/db/src/migrations/` (`pnpm db:generate`)
- [ ] Novas colunas nullable OU backfilled na mesma migração
- [ ] Indexes em qualquer coluna usada em clausulas WHERE
- [ ] Tabela activity log intocada (e append-only)
- [ ] `pnpm db:migrate` sucesso localmente

## 2. Tipos (`packages/shared/src/types`)

- [ ] Novos tipos domínio adicionados em `packages/shared/src/types/<domain>.ts`
- [ ] Sem código runtime em `packages/shared/src/types/`
- [ ] Unions discriminadas usadas para tipos variantes
- [ ] Path re-export atualizado se necessário

## 3. Serviço (`server/src/services/<domain>.ts`)

- [ ] Logica negocio vive aqui
- [ ] Retorna resultados tipados ou lança `HttpError`
- [ ] Emite um evento atividade em cada mutação
- [ ] Forca gates budget / aprovação onde relevante
- [ ] Tenancy: verificar `companyId` com `assertCompanyAccess`, filtrar adequadamente
- [ ] Testes unitários com repositório mockado

## 4. Repositório (`server/src/modules/<domain>/adapters/`)

- [ ] Queries parametrizadas apenas
- [ ] Sem logica negocio
- [ ] Testes integração contra Postgres real

## 5. Rotas (`server/src/routes/<domain>.ts`)

- [ ] Uma rota por operação
- [ ] Input validado via zod (ou equivalente)
- [ ] Respostas tipadas; erros lançados com os helpers de `server/src/errors.ts`
- [ ] Sem acesso DB direto
- [ ] Spec OpenAPI atualizada

## 6. UI Web (se aplicável)

- [ ] Cliente API sincronizado com as rotas do servidor (tipos compartilhados via `@paperclipai/shared`)
- [ ] Nova UI sob `ui/src/` (siga a convenção routing existente)
- [ ] Flags governança vem do server, nao computadas cliente
- [ ] Estados loading e erro tratados
- [ ] Acessibilidade: paths teclado + leitor-tela verificados

## 7. Superfície de extensão (se a feature requer mudanças)

### Adapter integrado (runtime AI)

- [ ] `packages/adapters/<name>/src/index.ts` — `type` / `label` / `models` / `agentConfigurationDoc` ainda precisos
- [ ] Entrada registro server-side atualizada (`registerServerAdapter`)
- [ ] Configs agente existentes ainda validam (sem renomear campo breaking)

### Plugin (feature)

- [ ] Capacidades manifesto permanecem mínimas (adicione apenas o que esta feature requer)
- [ ] Wiring `definePlugin({ setup })` para novos eventos / jobs / data providers
- [ ] Schema config (zod) atualizado com descrições claras
- [ ] Plugin test harness de `@paperclipai/plugin-sdk/testing` ainda passa

## 8. Testes

- [ ] Unit: logica service + paths erro
- [ ] Integration: rotas modulo + DB com Postgres real
- [ ] Isolamento cross-tenant: usuário A de empresa X nao pode tocar dados empresa Y
- [ ] Aplicação do orçamento: no hard stop, novo trabalho é recusado com HTTP 409 e o escopo é pausado
- [ ] Gating aprovação: ação bloqueia ate aprovada ou timeout
- [ ] Testes de adaptador: executar de novo os de cada adaptador alterado
- [ ] Thresholds cobertura ainda verdes (≥ 80 global, ≥ 90 para agents/approvals/costs)

## 9. Documentação

- [ ] Entrada CHANGELOG sob `## Unreleased`
- [ ] Spec OpenAPI commitada
- [ ] README adapter atualizado se as acoes suportadas mudaram
- [ ] Runbook atualizado se a feature impacta incident response (Emergency STOP, revocação, export)

## 10. Revisão

- [ ] Self-review: `git diff main...HEAD`
- [ ] Execute `/bear-paperclip:check all` localmente
- [ ] Descrição PR: o que, por que, plano migração, plano rollback
- [ ] Testes verdes para cada adaptador alterado

## 11. Rollout

- [ ] Plano deploy: migrar forward, deploy código, verificar saúde
- [ ] Emergency STOP continua funcionando após o deploy
- [ ] Activity log captura visivelmente os eventos da nova feature
