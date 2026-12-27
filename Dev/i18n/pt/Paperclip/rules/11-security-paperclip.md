# Segurança — Paperclip

> Paperclip orquestra agentes que gastam tokens, chamam APIs externas, e agem em nome de uma empresa. Falhas de segurança aqui sao **falhas de governança**: drenos silenciosos de orçamento, acoes nao autorizadas, secrets vazados. Trate-os adequadamente.
>
> Stack observado: server + CLI + UI, **Better Auth** para autenticação, PostgreSQL para persistência.

## Visão Geral do Modelo de Ameaças

| Ativo | Ameaças primarias |
|---|---|
| Company secrets (API keys, credenciais externas) | Exfiltracao através de logs, erros, ou vazamentos de plugin |
| Orçamentos (gasto em centavos, tentativas de run) | Estouro silencioso, contorno da aplicação pela plataforma |
| Approval gates | Bypass (agente executa antes da aprovação resolver) |
| Activity log | Adulteração, eventos forjados |
| Tenancy (isolamento por empresa) | Leituras cross-company na mesma instancia |
| Agent runtime isolation | Um processo de agente desonesto escapando seu workspace |
| Plugins | Capacidades over-scoped, exfil através de HTTP declarado |

---

## OWASP Top 10 (2025) — Foco Paperclip

| # | Foco |
|---|---|
| A01 — Broken Access Control | Todo endpoint verifica o chamador contra o `companyId` (`assertCompanyAccess`). Capacidades de adapter / plugin aplicadas no host (`CapabilityDeniedError`). |
| A04 — Cryptographic Failures | Secrets criptografados em repouso com criptografia autenticada. TLS 1.3 para qualquer endpoint público. Senhas — se usadas — via estrategia de hashing Better Auth (scrypt por padrão). |
| A05 — Injection | Queries parametrizadas apenas. Validação Zod nos limites (config, RPC, HTTP). Sem construção raw SQL string. |
| A06 — Insecure Design | Orçamentos forcados em dispatch, nao client-side. Aprovações sao gates sincronos. |
| A02 — Security Misconfiguration | Sem credenciais admin default. CSP + HSTS na UI. |
| A03 — Software Supply Chain | Gate `pnpm audit`, `packageManager` fixo (`pnpm@9.15.x`), `pnpm-lock.yaml` commitado, `pnpm.patchedDependencies` documentado. |
| A10 — Mishandling Exceptions | Erros de domínio logados como atividade. Stack traces nunca cruzam limite API em prod. |

---

## Autenticação — Better Auth

- Autenticação user-facing e tratada por [Better Auth](https://better-auth.com). Configure um `BETTER_AUTH_SECRET` forte (pelo menos 32 bytes de entropia) por ambiente. **Nunca** reutilize secrets entre ambientes.
- Sessões: cookies HTTP-only geridos pelo Better Auth, cujo padrão é `SameSite=Lax`. Manter cookies `Secure` (HTTPS) em qualquer implantação não local.
- Bootstrap CEO: `paperclipai auth bootstrap-ceo` (modo `authenticated`) exibe uma URL de convite temporária para o primeiro administrador. Trate a URL como um segredo.
- DNS rebinding ([GHSA-x8hx-rhr2-9rf7](https://github.com/paperclipai/paperclip/security/advisories/GHSA-x8hx-rhr2-9rf7), crítico, versões `< 0.3.1`): `local_trusted` não exige login do navegador. Mantenha a exposição `private` (a verificação do cabeçalho Host se aplica nela), adicione nomes de host apenas com `paperclipai allowed-hostname <host>`, nunca publique uma instância assim.

---

## Secrets

- Secrets vivem em um store dedicado e sao referenciados por **secret reference** (`secretRef`) em configs, nao por valor.
- Plugins / adapters nunca veem valores secret raw — eles chamam `ctx.secrets.resolve(ref)` (plugins) ou dependem de env runtime-injected (adapters para processos de agente).
- Redação de log: qualquer campo cuja chave corresponda `/key|token|secret|password|authorization|cookie/i` e redactado antes de logar.
- Nunca commite arquivos `.env`. `.env.example` apenas.

---

## Gates de Aprovação

- Registros de aprovação sao entidades de domínio first-class (rotas `/approvals`).
- Uma ação de agente que requer aprovação **deve** esperar por uma decisão de plataforma. O server e o arbitro.
- Decisões de aprovação sao eventos append-only; sem update-in-place em uma aprovação decidida.
- Sem auto-aprovação (o agente solicitante nunca e o aprovador).
- Plugins podem reagir a eventos de aprovação via `ctx.events.on("approval.decided", ...)` mas nao podem decidir aprovações eles mesmos.

---

## Orçamentos

- Orçamentos sao **limites rígidos** forcados pelo server em dispatch.
- Quando um orçamento e atingido, o server rejeita a próxima ação com um erro de domínio. Adapters veem o erro; eles nao computam a verificação.
- Todo evento de custo e persistido e visível no activity log e dashboard.

---

## Tenancy

- Todo recurso e escopado por `companyId`. Endpoints derivam `companyId` da sessão ou path URL (`/companies/:companyId/...`), **nunca** de um corpo cliente confiável.
- Leituras cross-company sao rejeitadas e logadas.
- Plugins recebem entidades escopadas para a empresa para qual estão autorizados.

---

## Plugins — Capacidades

- Plugins declaram capacidades requeridas no manifesto (`PaperclipPluginCapability`).
- O host forca capacidades. Faltando uma capacidade → `CapabilityDeniedError` em tempo de chamada.
- Solicite apenas as capacidades que você precisa. Solicitar `network` ou `filesystem` amplamente e uma bandeira vermelha em revisão.

---

## Headers de Segurança HTTP (UI)

Envie nas respostas UI:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy: geolocation=(), camera=(), microphone=()
```

Ajuste fontes script/style CSP se a UI requer CDNs específicos; caso contrario mantenha `'self'` apenas.

---

## Cadeia de Suprimentos

- `pnpm install --frozen-lockfile` em CI.
- `pnpm audit --audit-level=high` em CI; falhar o build em high / critical.
- `packageManager` fixo em `package.json`.
- `pnpm.patchedDependencies` mantido em sincronia com `patches/` e revisado quando o pacote base muda.
- Considere geração SBOM (CycloneDX) e assinatura Sigstore de pacotes publicados (`@paperclipai/plugin-sdk`, pacotes adapter).

---

## Logging e Auditoria

- **Logue** (como eventos de atividade estruturados): contratação de agentes, aprovações, mudanças de orçamento, eventos de custo, instalacoes/upgrades de plugin, escritas secret (apenas metadata, nunca valores).
- **Nunca logue**: valores secret, corpos de request completos que contem secrets, tokens de sessão completos.
- Activity log e append-only. Force no layer DB se possível (triggers, permissões).

---

## Resposta a Incidentes

- **Emergency STOP por company** (2026.1221.0+) — configurações da company ou `POST /api/companies/{companyId}/emergency-stop` (usuário board, não viewer): bloqueia novos inícios e retries, cancela runs na fila e em execução; `.../emergency-resume` o suspende. A CLI não tem comando para isso.
- **Plugin disable** — `paperclipai plugin disable <id>` para um plugin com mau comportamento sem desinstala-lo.
- **Exportação de auditoria** — `GET /api/companies/{companyId}/audit/agent-actions.csv` para a revisão pós-incidente.

---

## Checklist

- [ ] Todos endpoints escopados por `companyId` de sessão ou path — nunca de corpo cliente
- [ ] `BETTER_AUTH_SECRET` único por ambiente, ≥ 32 bytes entropia
- [ ] Secrets nunca logados, acessados através `ctx.secrets.resolve(ref)` (plugins)
- [ ] Approval gates forcados server-side apenas
- [ ] Orçamentos sao limites rígidos (teste CI forca negação no limite)
- [ ] Manifesto plugin declara apenas as capacidades que realmente precisa
- [ ] Headers CSP + HSTS + COOP + CORP enviados na UI
- [ ] `pnpm audit` `high` limpo
- [ ] Activity log append-only, forcado DB onde possível
- [ ] Emergency STOP + desativação de plugin testados

## Notas de atualização: mudanças incompatíveis (2026.916.0 a 2026.1221.0)

Verificado nas notas de versão oficiais do GitHub (paperclipai/paperclip).

- **2026.916.0**: as APIs de agente não retornam mais credenciais em texto claro (os bindings `plain` são ocultados: usar `secretRef`, nunca reler segredos); os "cheap model profiles" foram removidos (a migração `0236` apaga os `modelProfiles` armazenados); `X-Forwarded-Host` só é considerado quando o peer imediato passa `TRUST_PROXY` (defini-lo atrás de um reverse proxy; caso contrário, usa-se o cabeçalho `Host` bruto); a opção de conexão REST legacy da Anthropic foi removida (conexões de ferramentas REST são validadas como REST).
- **2026.1001.0**: o broker Composio legacy foi aposentado (sem migração automática; substituto: Composio Connect atrás do flag `enableMcpAggregators`). Os harnesses de execução passam a **full auto por padrão**: ACPX/Claude `approve-all`, OpenCode `allow`, Codex `never` (sem pausas de aprovação). Para manter os portões de aprovação do provedor, definir explicitamente um modo restritivo por agente: `acpxPermissionMode` (`approve-paperclip`, `approve-reads` ou `deny-all`) ou `opencodePermissionMode` (`ask` ou `deny`). As aprovações governadas do Paperclip continuam valendo.
- **2026.1005.0**: `PAPERCLIP_CLOUD_UI_SNIPPET` / `PAPERCLIP_CLOUD_UI_SNIPPET_B64` não injetam mais HTML (migrar a integração para uma contribuição de UI de plugin); uma @-menção em um comentário de tarefa é apenas contexto e não inicia mais um run (somente atribuição explícita ou pedidos de revisão iniciam).
- **2026.1012.0**: os locks de restauração de workspace agora são locks de arquivo SQLite em `<instance root>/locks/directory-merge/`: parar todos os processos antigos de servidor e worker antes de atualizar ou reverter; tool grants com seletores desconhecidos ou restrições malformadas agora negam o acesso (revisar os grants personalizados).
- **2026.1023.0**: o preset do papel Operator passa de uma única permissão (`tasks:assign`) para catorze (os Operators existentes as recebem na inicialização: revisar quem possui o papel); convidar um Admin agora exige aprovação de entrada e convidar um Owner exige também o gerenciamento de permissões de membros; os bots de revisão do GitHub passam para trás da configuração experimental `enableGitHubReviewBots` (removido em 2026.1207.0) (desativada por padrão); os orçamentos agora bloqueiam por padrão o uso sem tarifa (a configuração `unpricedUsagePolicy` da política de orçamento (uso sem tarifa) vale `block` por padrão; `allow` mantém os runs em andamento); proprietários e admins não veem mais as tarefas privadas por padrão (leitura «break-glass» auditada com `?breakGlass=true`) e a leitura direta de uma tarefa privada por um não membro retorna `404`; tarefas e projetos privados (compartilhados com pessoas e agentes nomeados; invisíveis em listas, busca, transcrições e plugins para os demais); cada agente recebe um par de chaves Ed25519 persistente, cifrado em repouso (`PAPERCLIP_AGENT_KEY_ID`, `PAPERCLIP_AGENT_PUBLIC_KEY`, `PAPERCLIP_AGENT_PRIVATE_KEY` para processos gerenciados: nunca registrar a chave privada); gateways de modelo BYO via Connectors (OpenRouter, Amazon Bedrock, Google Gemini, endpoints Responses/Messages/Chat Completions).
- **2026.1106.0**: o experimento Pipelines foi removido (comandos CLI `pipelines`, permissão `pipelines:write`; um valor `enablePipelines` armazenado é ignorado); falhas de run não chegam mais ao Sentry por padrão (definir `PAPERCLIP_SENTRY_RUN_FAILURES` como `unexpected` ou `all` para continuar reportando); o endpoint do histórico de runs retorna 200 linhas por padrão e no máximo 1.000 (passar um `limit` explícito); `paperclipai agent instructions-file:delete` exige `--yes`; os novos agentes usam por padrão o Paperclip Runner em hosts qualificados, que exige GNU libc 2.39 ou superior no Linux (caso contrário, usar a opção «Legacy runner» em Advanced); GitHub Copilot passa a ser um harness nativo (CLI 1.0.88, token do GitHub salvo); a observabilidade dos agentes pode ser exportada para Braintrust ou um endpoint OTLP HTTP personalizado (Company Settings → General → Agent observability, desativada por padrão).
- **2026.1117.0**: o conector Google Workspace integrado fica desativado por padrão, inclusive para conexões salvas na 2026.1106.0 (reativá-lo com `enableGoogleWorkspaceConnector`, Settings → Experimental); cada subtarefa passa a ter seu próprio workspace de execução (sem checkout compartilhado com o pai: fazer merge ou push via Git; `inheritExecutionWorkspaceFromIssueId` copia apenas o projeto e a estratégia de workspace); as árvores de tarefas criadas por um agente terminam em pai → filho (um pedido de neto é criado ao lado do solicitante e retorna `parentAdjusted: true`); os agentes nativos informam seu status por `paperclip_finish` / `paperclip_block` (uma mudança de status feita pelo próprio agente com `PATCH /api/issues/{id}` retorna `409 native_run_status_reported_by_finish`); os agentes Runner locais de Codex e OpenCode permanecem aquecidos por 5 minutos por padrão (migração `0443`; definir o Runner lifecycle como «Turn by turn» para evitar); os skill packages saem do PostgreSQL para armazenamento de arquivos/objetos (migração `0415`; esta versão passa a ser o piso de rollback; definir `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` em cada processo durante uma atualização gradual com versões mistas; manter esse armazenamento durável e com backup); Enter agora envia as respostas de tarefa (`enableLegacyComposerSubmit` restaura Cmd/Ctrl+Enter); os processos `pi_local` não herdam mais o ambiente `PAPERCLIP_*` do servidor (definir as variáveis necessárias no env do adapter do agente).
- **2026.1202.0**: **segurança**: as conexões de assistente (MCP) estão sempre ativas: `enablePublicMcp` é removido (um valor `false` armazenado é ignorado) e qualquer instância autenticada com URL pública válida serve `/mcp/paperclip` (descoberta, OAuth, ferramentas); uma conexão só existe após o consentimento OAuth de uma pessoa para uma empresa e pode ser revogada, mas não há chave geral da instância: restringir `/mcp/paperclip` no reverse proxy se ele deve permanecer fechado; no modo `local_trusted`, os processos de agente não têm mais acesso board implícito (uma requisição vinda da árvore de processos de um run de agente é tratada como não autenticada e deve usar as credenciais próprias do run; Windows, plataformas sem inspeção de processos e Linux quando `/proc/net/tcp` não pode ser lido mantêm o comportamento anterior com um aviso); o servidor se recusa a iniciar agentes ACPX quando uma variável `ACPX_AUTH_*` está definida no host (removê-las do ambiente do servidor); os agentes não podem mais criar webhooks de rotina com `signingMode: "none"` (403; usar `bearer` ou `hmac_sha256`); os agentes não recebem mais o valor dos tokens do gateway de ferramentas (`pendingReveal: true`; a pessoa responsável o revela uma vez por `POST /api/tool-gateway/gateway-tokens/:tokenId/reveal`); mudanças de orçamento via `PATCH /api/agents/:id`, rollback de configuração, criação de agente ou contratação imediata são exclusivas do board; os agentes só alcançam ferramentas de plugin por meio de uma conexão instalada (migração `0491`; caso contrário `deny_connection_not_installed`); os agentes nativos não recebem mais `PAPERCLIP_NATIVE_MCP_NAME` / `_URL` / `_TOKEN`; os agentes Claude iniciados via ACPX perdem `CronCreate`, `CronDelete`, `CronList` e `ScheduleWakeup` (usar as rotinas e monitores do Paperclip). **Comportamento**: uma tarefa nativa com pull request como entregável permanece aberta até que o merge da PR seja verificado no GitHub; o armazenamento de workspace de um projeto é fixado na criação (`409 project_storage_locked`) e `Project.environmentId` é removido do contrato da API (definir o ambiente no agente); as execuções em sandbox remoto (Daytona, CreateOS, boxd) usam por padrão um sandbox aquecido durante a janela de inatividade (5 minutos por padrão).
- **2026.1207.0**: **incompatível**: os clientes OAuth comuns do deployment (`PAPERCLIP_TOOL_OAUTH_CLIENT_ID`/`_SECRET` e os `PAPERCLIP_TOOL_OAUTH_<PROVIDER>_CLIENT_ID`/`_SECRET` por provedor) agora só se aplicam a apps da galeria, e o segredo só é enviado ao endpoint de token fixado do app ou a um endpoint de token no mesmo host das suas URLs fixas; um servidor MCP personalizado colado deixa de receber o cliente do deployment e falha com `oauth_instance_client_endpoint_mismatch` (adicionar um cliente OAuth nessa conexão). **Segurança**: fora do modo `local_trusted`, a política de identidade `strict_agent_keys` por padrão rejeita perfis `--as <name>` com `403 agent_key_required` (usar a chave própria do agente); agentes recebem `403` ao definir `scope: "board"`, exceto nas passagens de chat para board; links clicados no chat, em artefatos, em apps MCP e na UI de plugins só abrem para URLs http(s) ou de mesma origem; os corpos das requisições de chamada de ferramenta são ocultados nos logs de falha; aprovar uma revisão de ferramenta em um chat de agente fica limitado ao dono do chat e aos resolvedores habituais; as instalações de conexão por agente são aplicadas em todos os transportes; nomes de variáveis de ambiente e aliases de segredo com formato de token são rejeitados, e um segredo usado por uma conexão para autenticar não pode ser excluído nem desativado (`409 secret_used_by_connection`). **Configurações removidas**: `enableAwsConnector` e `enableGitHubReviewBots` foram removidas e ficam sempre ativas (um `false` armazenado é ignorado; os bots de revisão não dependem mais de `enableChatConnectors`); nova `enableAntigravitySwarm` (desativada por padrão). **Comportamento**: o login Google próprio do Paperclip ("Connect with Paperclip") só é oferecido no Paperclip Cloud e retorna `422 google_sign_in_cloud_only` nos demais casos (instâncias auto-hospedadas usam o seu próprio cliente OAuth do Google); listas e contagens de tarefas por padrão excluem tarefas de escopo `channel`; o Google Antigravity passa a ser um harness comum (CLI `agy` 1.5.19, pelo Paperclip Runner). **Migrações** `0500` a `0513` na atualização, nenhuma remove tabela: `0500` atribui um dono a cada área de responsabilidade e marca como privadas para essa pessoa as tarefas vindas de um painel de responsabilidades ou de uma conversa de automação; `0511` adiciona um `scope` a cada tarefa; as migrações de índice são criadas com `CONCURRENTLY` (`0508` e `0511` podem demorar em históricos grandes).
- **2026.1214.0**: sem mudanças incompatíveis. **Segurança**: valores de credenciais em campos de configuração de conector achatados e em caminhos `headers.*` são ocultados nos logs de falha HTTP; as rotas do gateway de ferramentas não retornam mais o texto bruto de erros internos; importações zip de empresa verificam somas CRC-32; comentários e documentos escritos por agentes do Paperclip Runner levam a confiança da sua origem em todos os caminhos de escrita, de modo que a quarentena de baixa confiança também cobre as respostas de execução. **Migrações** `0514` a `0520` na atualização, nenhuma remove tabela ou coluna: `0515` adiciona `user_recent_tasks` (Recentes no servidor, importados de cada navegador no primeiro carregamento); as migrações de índice `0516`, `0517`, `0519` e `0520` são criadas com `CONCURRENTLY`. Nova variável opcional `PAPERCLIP_ONBOARDING_MODELS`.
- **2026.1221.0**: nenhuma mudança de configuração ou de API exige ação. **Proteções**: as políticas de orçamento podem limitar tentativas de run (métrica `attempted_runs`, janelas `rolling_24h` / `rolling_72h` / `rolling_7d`) além do gasto (`billed_cents`); **Emergency STOP** por company; política de cobrança de IA “somente assinatura” opcional (o padrão continua permitindo pagamento). **Segurança**: cabeçalhos de credenciais e query strings de URL são ocultados em logs e telemetria; tokens OAuth de conexão ficam fora dos bindings de segredos dos agentes. O recurso experimental Cases e `enableCases` foram removidos; o conector Slack foi dividido em Slack e Slackbot. **Migrações** `0521`–`0532` na atualização, nenhuma remove tabela ou coluna.

---

**Ultima atualização:** 2026-04 | **Versão:** 2.0.0 | **Autor:** The Bearded Bear
