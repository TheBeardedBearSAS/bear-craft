# Checklist Nova Feature — Paperclip

Uma feature em Paperclip tipicamente toca um ou mais **modulos** (`server/src/modules/*`) e as vezes um **adapter**. Use esta checklist end-to-end.

## 0. Analise (antes de escrever codigo)

- [ ] Identifique o(s) dominio(s) afetado(s) (agents / approvals / costs / …)
- [ ] Determine se governanca e impactada (orcamentos, aprovacoes, activity log)
- [ ] Liste a migracao de dados, se houver
- [ ] Verifique implicacoes cross-tenant
- [ ] Escreva uma nota design 5-linhas: o que muda, por que, quais arquivos

## 1. Schema (se aplicavel)

- [ ] Migration gerada em `packages/db/src/migrations/` (`pnpm db:generate`)
- [ ] Novas colunas nullable OU backfilled na mesma migracao
- [ ] Indexes em qualquer coluna usada em clausulas WHERE
- [ ] Tabela activity log intocada (e append-only)
- [ ] `pnpm db:migrate` sucesso localmente

## 2. Tipos (`packages/shared/src/types`)

- [ ] Novos tipos dominio adicionados em `packages/shared/src/types/<domain>.ts`
- [ ] Sem codigo runtime em `packages/shared/src/types/`
- [ ] Unions discriminadas usadas para tipos variantes
- [ ] Path re-export atualizado se necessario

## 3. Servico (`server/src/services/<domain>.ts`)

- [ ] Logica negocio vive aqui
- [ ] Retorna resultados tipados ou lanca `HttpError`
- [ ] Emite um evento atividade em cada mutacao
- [ ] Forca gates budget / aprovacao onde relevante
- [ ] Tenancy: verificar `companyId` com `assertCompanyAccess`, filtrar adequadamente
- [ ] Testes unitarios com repositorio mockado

## 4. Repositorio (`server/src/modules/<domain>/adapters/`)

- [ ] Queries parametrizadas apenas
- [ ] Sem logica negocio
- [ ] Testes integracao contra Postgres real

## 5. Rotas (`server/src/routes/<domain>.ts`)

- [ ] Uma rota por operacao
- [ ] Input validado via zod (ou equivalente)
- [ ] Respostas tipadas; erros lançados com os helpers de `server/src/errors.ts`
- [ ] Sem acesso DB direto
- [ ] Spec OpenAPI atualizada

## 6. UI Web (se aplicavel)

- [ ] Cliente API sincronizado com as rotas do servidor (tipos compartilhados via `@paperclipai/shared`)
- [ ] Nova UI sob `ui/src/` (siga a convencao routing existente)
- [ ] Flags governanca vem do server, nao computadas cliente
- [ ] Estados loading e erro tratados
- [ ] Acessibilidade: paths teclado + leitor-tela verificados

## 7. Superficie de extensao (se a feature requer mudancas)

### Adapter integrado (runtime AI)

- [ ] `packages/adapters/<name>/src/index.ts` — `type` / `label` / `models` / `agentConfigurationDoc` ainda precisos
- [ ] Entrada registro server-side atualizada (`registerServerAdapter`)
- [ ] Configs agente existentes ainda validam (sem renomear campo breaking)

### Plugin (feature)

- [ ] Capacidades manifesto permanecem minimas (adicione apenas o que esta feature requer)
- [ ] Wiring `definePlugin({ setup })` para novos eventos / jobs / data providers
- [ ] Schema config (zod) atualizado com descricoes claras
- [ ] Plugin test harness de `@paperclipai/plugin-sdk/testing` ainda passa

## 8. Testes

- [ ] Unit: logica service + paths erro
- [ ] Integration: rotas modulo + DB com Postgres real
- [ ] Isolamento cross-tenant: usuario A de empresa X nao pode tocar dados empresa Y
- [ ] Aplicação do orçamento: no hard stop, novo trabalho é recusado com HTTP 409 e o escopo é pausado
- [ ] Gating aprovacao: acao bloqueia ate aprovada ou timeout
- [ ] Testes de adaptador: executar de novo os de cada adaptador alterado
- [ ] Thresholds cobertura ainda verdes (≥ 80 global, ≥ 90 para agents/approvals/costs)

## 9. Documentacao

- [ ] Entrada CHANGELOG sob `## Unreleased`
- [ ] Spec OpenAPI commitada
- [ ] README adapter atualizado se as acoes suportadas mudaram
- [ ] Runbook atualizado se a feature impacta incident response (Emergency STOP, revocacao, export)

## 10. Revisao

- [ ] Self-review: `git diff main...HEAD`
- [ ] Execute `/bear-paperclip:check all` localmente
- [ ] Descricao PR: o que, por que, plano migracao, plano rollback
- [ ] Testes verdes para cada adaptador alterado

## 11. Rollout

- [ ] Plano deploy: migrar forward, deploy codigo, verificar saude
- [ ] Emergency STOP continua funcionando após o deploy
- [ ] Activity log captura visivelmente os eventos da nova feature
