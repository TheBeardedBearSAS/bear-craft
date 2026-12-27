# Paperclip 2026.1221.0 — Quick Reference

> **Paperclip** is a self-hosted AI agent orchestration platform (MIT). You **run** it — you do not build a control plane or write adapter integrations. The server, dashboard, CLI, and built-in adapters are all part of the Paperclip product.
> Docs: https://docs.paperclip.ing/ | Repo: https://github.com/paperclipai/paperclip

## Versions requises (2026)

| Composant | Version | Notes |
|-----------|---------|-------|
| Paperclip | 2026.1221.0+ | Self-hosted orchestration platform (MIT) |
| Node.js | 24.11+ LTS | Required by Paperclip server and CLI (`paperclipai` `engines`: `>=24.11.0`) |
| TypeScript | 7.0+ | Strict mode — upstream monorepo; scaffolded plugins pin ^5.7.3 |
| Vitest | 5.0+ | Upstream monorepo; scaffolded plugins pin ^3.0.5 |
| PostgreSQL | 15+ | Paperclip server persistence |
| pnpm | 9.15+ | Package manager (Paperclip monorepo) |

## Installation (self-hosted)

```bash
# Via npm (recommended for most operators)
npx paperclipai onboard --yes

# Via Docker
docker compose up -d          # see docker/ in the Paperclip repo
```

After onboarding, the server runs on `http://localhost:3100` and the dashboard is accessible at the configured port.

## Monorepo structure (Paperclip source, for contributors)

```
paperclip/
├── server/                    # @paperclipai/server — Node.js + TS HTTP API
│   └── src/
│       ├── routes/            # companies, agents, approvals, activity, ...
│       └── adapters/          # server-side adapter registry
├── ui/                        # @paperclipai/ui — React dashboard
├── cli/                       # paperclipai CLI (commander.js)
│   └── src/commands/          # onboard, doctor, company, agent, approval, ...
├── packages/
│   ├── shared/                # @paperclipai/shared — types + schémas
│   ├── db/                    # @paperclipai/db — schema, migrations
│   ├── mcp-server/            # @paperclipai/mcp-server
│   ├── adapter-utils/         # @paperclipai/adapter-utils
│   ├── adapters/              # Built-in adapters (see table below)
│   └── plugins/
│       ├── sdk/               # @paperclipai/plugin-sdk — public extension API
│       └── create-paperclip-plugin/  # Plugin scaffolder
└── tests/
    ├── e2e/                   # Playwright
    └── release-smoke/
```

## Adapter types (`adapterType`)

The `adapterType` field on an agent hire payload selects which AI runtime powers the agent.

| adapterType | Runtime | Minimal adapterConfig fields |
|---|---|---|
| `claude_local` | Claude Code (local) | `cwd`, `model`, `timeoutSec`, `graceSec`, `extraArgs`, `env` |
| `codex_local` | OpenAI Codex CLI (local) | `cwd`, `model`, `timeoutSec`, `graceSec`, `extraArgs`, `env` |
| `cursor` | Cursor (local) | `cwd`, `model`, `timeoutSec`, `graceSec`, `extraArgs`, `env` |
| `gemini_local` | Gemini CLI (local) | `cwd`, `model`, `timeoutSec`, `graceSec`, `extraArgs`, `env` |
| `opencode_local` | OpenCode (local) | `cwd`, `model`, `timeoutSec`, `graceSec`, `extraArgs`, `env` |
| `openclaw_gateway` | OpenClaw gateway | `url`, `authToken`, `headers`, `timeoutSec` |
| `pi_local` | Pi (local) | `cwd`, `model`, `timeoutSec`, `graceSec`, `extraArgs`, `env` |
| `acpx_local`, `grok_local`, `kimi_local`, `hermes_local`, `hermes_gateway`, `cursor_cloud`, `paperclip_runner`, `process`, `http` | Other built-ins (`BUILTIN_ADAPTER_TYPES`) | See each adapter's `agentConfigurationDoc` |

> The `agentConfigurationDoc` of each adapter (returned by the server) lists every accepted field and its constraints. Always consult it before hiring.

## Company and agent management

```bash
# Operator CLI — run after onboarding
paperclipai company list
paperclipai company get <companyId>

paperclipai agent list -C <companyId>
paperclipai agent get <agentId>

paperclipai approval list -C <companyId>
paperclipai activity list -C <companyId>
```

Hiring an agent is done via the dashboard (**Agents → Hire**) or `POST /api/companies/:companyId/agents`. See `/bear-paperclip:generate-agent-config` for a guided payload builder.

## Governance model (server-enforced)

Paperclip enforces governance as server-side invariants — they cannot be bypassed by adapters or plugins:

| Invariant | Enforcement |
|---|---|
| Budget limits | Spend (`billed_cents`) and attempted-run (`attempted_runs`) caps; at the hard stop the scope is paused and new work is refused (HTTP 409) |
| Approval gates | Human-in-the-loop; execution blocked until approved |
| Activity log | Append-only; emitted for every mutation by the server |
| Tenant isolation | `companyId` from the URL path, authorized server-side (`assertCompanyAccess`), never trusted from the body |
| Adapter sandboxing | Adapters select the AI runtime; they cannot modify governance state |

**DNS rebinding** ([GHSA-x8hx-rhr2-9rf7](https://github.com/paperclipai/paperclip/security/advisories/GHSA-x8hx-rhr2-9rf7), critique, versions `< 0.3.1`) : `local_trusted` ne demande aucune connexion au navigateur. Garder l'exposition `private` (la vérification de l'en-tête Host s'y applique), n'ajouter des noms d'hôte qu'avec `paperclipai allowed-hostname <host>`, ne jamais publier une telle instance.

## Extension via `@paperclipai/plugin-sdk`

Plugins are the extension mechanism for Paperclip. They add features, UI slots, background jobs, or custom adapter logic.

```bash
# Scaffold a new plugin
pnpm paperclipai plugin init my-plugin --output /path/to/plugins   # from a Paperclip checkout; the npm scaffolders are broken at 2026.1221.0

# Manage plugins on a running instance
paperclipai plugin list
paperclipai plugin install ./my-plugin
```

A minimal plugin entry point:

```typescript
import { definePlugin, runWorker } from '@paperclipai/plugin-sdk';

const plugin = definePlugin({
  async setup(ctx) {
    // register events, jobs, data, actions, tools, ...
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
```

## Checklist rapide

- [ ] Instance onboardée (`paperclipai onboard --yes` ou Docker)
- [ ] Company créée (`paperclipai company list`)
- [ ] `adapterType` vérifié contre les adapters enregistrés sur l'instance
- [ ] Budget défini (`budgetMonthlyCents`, entier positif en cents) si enforcement souhaité
- [ ] `workMode` choisi parmi les valeurs listées dans `agentConfigurationDoc` de l'adapter
- [ ] Activity log consulté après chaque mutation (`paperclipai activity list -C <companyId>`)
- [ ] Plugins audités avant installation (licence, version pinée)
- [ ] OpenTelemetry activé si observabilité requise

## Documentation complémentaire

- `project-context.md` — Contexte projet, conventions équipe
- `Dev/i18n/en/Paperclip/rules/02-architecture-paperclip.md` — Architecture monorepo détaillée
- `Dev/i18n/en/Paperclip/rules/12-adapter-protocol.md` — Protocole adapter (wire contract)
- `Dev/i18n/en/Paperclip/commands/generate-agent-config.md` — Builder de payload hire
- https://docs.paperclip.ing/ — Documentation officielle

## Notes de mise à jour : changements cassants (2026.916.0 à 2026.1221.0)

Vérifié sur les notes de version GitHub officielles (paperclipai/paperclip).

- **2026.916.0** : les API d'agent ne renvoient plus les identifiants en clair (les bindings `plain` sont masqués : utiliser `secretRef`, ne jamais relire un secret) ; les « cheap model profiles » sont supprimés (la migration `0236` retire les `modelProfiles` stockés) ; `X-Forwarded-Host` n'est pris en compte que si le pair direct passe `TRUST_PROXY` (à définir derrière un reverse proxy, sinon l'en-tête `Host` brut est utilisé) ; l'option de connexion REST legacy Anthropic est retirée (les connexions d'outils REST sont validées comme REST).
- **2026.1001.0** : le broker Composio legacy est retiré (pas de migration automatique ; remplacement : Composio Connect derrière le flag `enableMcpAggregators`). Les harnesses d'exécution passent **en full auto par défaut** : ACPX/Claude `approve-all`, OpenCode `allow`, Codex `never` (aucune pause d'approbation). Pour conserver les garde-fous d'approbation côté fournisseur, définir explicitement un mode restrictif par agent : `acpxPermissionMode` (`approve-paperclip`, `approve-reads` ou `deny-all`) ou `opencodePermissionMode` (`ask` ou `deny`). Les approbations gouvernées de Paperclip restent appliquées.
- **2026.1005.0** : `PAPERCLIP_CLOUD_UI_SNIPPET` / `PAPERCLIP_CLOUD_UI_SNIPPET_B64` n'injectent plus de HTML (migrer l'intégration vers une contribution UI de plugin) ; une @-mention dans un commentaire de tâche ne sert que de contexte et ne lance plus de run (seules l'assignation explicite ou les demandes de revue le font).
- **2026.1012.0** : les verrous de restauration de workspace sont désormais des verrous de fichier SQLite sous `<instance root>/locks/directory-merge/` : arrêter tous les anciens processus serveur et worker avant de mettre à jour ou de revenir en arrière ; les tool grants à sélecteurs inconnus ou à restrictions mal formées refusent désormais l'accès (revoir les grants personnalisés).
- **2026.1023.0** : le préréglage du rôle Operator passe d'un seul droit (`tasks:assign`) à quatorze (les Operators existants les reçoivent au démarrage : revoir qui détient ce rôle) ; inviter un Admin exige désormais une approbation d'adhésion et inviter un Owner exige aussi la gestion des permissions des membres ; les bots de revue GitHub passent derrière le réglage expérimental `enableGitHubReviewBots` (retiré en 2026.1207.0) (désactivé par défaut) ; les budgets bloquent désormais par défaut l'usage non tarifé (le réglage `unpricedUsagePolicy` de la politique de budget (usage non tarifé) vaut `block` par défaut ; `allow` laisse les runs continuer) ; les propriétaires et admins ne voient plus les tâches privées par défaut (lecture « break-glass » auditée via `?breakGlass=true`) et la lecture directe d'une tâche privée par un non-membre renvoie `404`; tâches et projets privés (partagés avec des personnes et agents nommés ; invisibles dans les listes, la recherche, les transcriptions et les plugins pour les autres) ; chaque agent reçoit une paire de clés Ed25519 persistante chiffrée au repos (`PAPERCLIP_AGENT_KEY_ID`, `PAPERCLIP_AGENT_PUBLIC_KEY`, `PAPERCLIP_AGENT_PRIVATE_KEY` pour les processus gérés : ne jamais journaliser la clé privée) ; passerelles de modèles BYO via Connectors (OpenRouter, Amazon Bedrock, Google Gemini, endpoints Responses/Messages/Chat Completions).
- **2026.1106.0** : l'expérimentation Pipelines est retirée (commandes CLI `pipelines`, permission `pipelines:write` ; une valeur `enablePipelines` stockée est ignorée) ; les échecs de run n'atteignent plus Sentry par défaut (définir `PAPERCLIP_SENTRY_RUN_FAILURES` à `unexpected` ou `all` pour continuer à les remonter) ; le point d'accès de l'historique des runs renvoie 200 lignes par défaut et 1 000 au maximum (passer un `limit` explicite) ; `paperclipai agent instructions-file:delete` exige `--yes` ; les nouveaux agents utilisent par défaut le Paperclip Runner sur les hôtes qualifiés, qui exige GNU libc 2.39 ou supérieure sous Linux (sinon utiliser l'option « Legacy runner » dans Advanced); GitHub Copilot devient un harness natif (CLI 1.0.88, jeton GitHub enregistré) ; l'observabilité des agents peut être exportée vers Braintrust ou un endpoint OTLP HTTP personnalisé (Company Settings → General → Agent observability, désactivée par défaut).
- **2026.1117.0** : le connecteur Google Workspace intégré est désactivé par défaut, y compris pour les connexions enregistrées en 2026.1106.0 (le réactiver via `enableGoogleWorkspaceConnector`, Settings → Experimental) ; chaque sous-tâche reçoit désormais son propre workspace d'exécution (plus de checkout parent partagé : fusionner ou pousser via Git ; `inheritExecutionWorkspaceFromIssueId` ne copie que le projet et la stratégie de workspace) ; les arbres de tâches créés par un agent s'arrêtent à parent → enfant (une demande de petit-enfant est créée à côté du demandeur et renvoie `parentAdjusted: true`) ; les agents natifs rapportent leur statut via `paperclip_finish` / `paperclip_block` (un changement de statut par `PATCH /api/issues/{id}` de l'agent lui-même renvoie `409 native_run_status_reported_by_finish`) ; les agents Runner locaux Codex et OpenCode restent chauds 5 minutes par défaut (migration `0443` ; régler le Runner lifecycle sur « Turn by turn » pour s'y soustraire) ; les skill packages quittent PostgreSQL pour le stockage fichier/objet (migration `0415` ; cette version devient le plancher de retour arrière ; définir `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` sur chaque processus pendant une mise à jour progressive en versions mixtes ; garder ce stockage durable et sauvegardé) ; Entrée envoie désormais les réponses de tâche (`enableLegacyComposerSubmit` rétablit Cmd/Ctrl+Entrée) ; les processus `pi_local` n'héritent plus de l'environnement `PAPERCLIP_*` du serveur (définir les variables nécessaires dans l'env d'adapter de l'agent).
- **2026.1202.0** : **sécurité** : les connexions d'assistant (MCP) sont toujours actives : `enablePublicMcp` est retiré (une valeur `false` stockée est ignorée) et toute instance authentifiée disposant d'une URL publique valide sert `/mcp/paperclip` (découverte, OAuth, outils) ; une connexion n'existe qu'après le consentement OAuth d'une personne pour une entreprise et peut être révoquée, mais il n'existe aucun interrupteur à l'échelle de l'instance : restreindre `/mcp/paperclip` au niveau du reverse proxy s'il doit rester fermé ; en mode `local_trusted`, les processus d'agent n'ont plus d'accès board implicite (une requête issue de l'arbre de processus d'un run d'agent est traitée comme non authentifiée et doit utiliser les identifiants propres du run ; Windows, les plateformes sans inspection de processus et Linux lorsque `/proc/net/tcp` est illisible conservent l'ancien comportement avec un avertissement) ; le serveur refuse de démarrer les agents ACPX si une variable `ACPX_AUTH_*` est définie sur l'hôte (les retirer de l'environnement du serveur) ; les agents ne peuvent plus créer de webhooks de routine avec `signingMode: "none"` (403 ; utiliser `bearer` ou `hmac_sha256`) ; les agents ne reçoivent plus la valeur des tokens de passerelle d'outils (`pendingReveal: true` ; la personne responsable la révèle une fois via `POST /api/tool-gateway/gateway-tokens/:tokenId/reveal`) ; les changements de budget via `PATCH /api/agents/:id`, le rollback de configuration, la création d'agent ou l'embauche immédiate sont réservés au board ; les agents n'atteignent les outils de plugin que par une connexion installée (migration `0491` ; sinon `deny_connection_not_installed`) ; les agents natifs ne reçoivent plus `PAPERCLIP_NATIVE_MCP_NAME` / `_URL` / `_TOKEN` ; les agents Claude lancés via ACPX perdent `CronCreate`, `CronDelete`, `CronList` et `ScheduleWakeup` (utiliser les routines et moniteurs Paperclip). **Comportement** : une tâche native livrant une pull request reste ouverte jusqu'à ce que la fusion de la PR soit vérifiée sur GitHub ; le stockage de workspace d'un projet est fixé à sa création (`409 project_storage_locked`) et `Project.environmentId` est retiré du contrat d'API (définir l'environnement sur l'agent) ; les runs en sandbox distant (Daytona, CreateOS, boxd) utilisent par défaut un sandbox chaud pendant la fenêtre d'inactivité (5 minutes par défaut).
- **2026.1207.0** : **rupture** : les clients OAuth communs au déploiement (`PAPERCLIP_TOOL_OAUTH_CLIENT_ID`/`_SECRET` et les `PAPERCLIP_TOOL_OAUTH_<PROVIDER>_CLIENT_ID`/`_SECRET` par fournisseur) ne s'appliquent plus qu'aux apps de la galerie, et le secret n'est envoyé qu'au endpoint de jeton épinglé de l'app ou à un endpoint de jeton du même hôte que ses URL fixes ; un serveur MCP personnalisé collé ne reçoit plus le client du déploiement et échoue avec `oauth_instance_client_endpoint_mismatch` (ajouter un client OAuth sur cette connexion). **Sécurité** : hors mode `local_trusted`, la politique d'identité `strict_agent_keys` par défaut rejette les profils `--as <name>` avec `403 agent_key_required` (utiliser la clé propre de l'agent) ; les agents reçoivent `403` s'ils définissent `scope: "board"`, sauf dans les passations chat vers board ; les liens cliqués depuis le chat, les artefacts, les apps MCP et l'UI de plugin ne s'ouvrent que pour des URL http(s) ou de même origine ; les corps de requêtes d'appel d'outil sont masqués dans les journaux d'échec ; l'approbation d'une revue d'outil dans un chat d'agent est limitée au propriétaire du chat et aux résolveurs habituels ; les installations de connexion par agent sont appliquées sur tous les transports ; les noms de variables d'environnement et alias de secrets qui ressemblent à des jetons sont rejetés, et un secret servant à la connexion ne peut être ni supprimé ni désactivé (`409 secret_used_by_connection`). **Réglages retirés** : `enableAwsConnector` et `enableGitHubReviewBots` sont retirés et toujours actifs (un `false` stocké est ignoré ; les bots de revue ne dépendent plus de `enableChatConnectors`) ; nouveau `enableAntigravitySwarm` (désactivé par défaut). **Comportement** : la connexion Google propre à Paperclip (« Connect with Paperclip ») n'est proposée que sur Paperclip Cloud et renvoie `422 google_sign_in_cloud_only` ailleurs (les instances auto-hébergées utilisent leur propre client OAuth Google) ; les listes et décomptes de tâches par défaut excluent les tâches de portée `channel` ; Google Antigravity devient un harness ordinaire (CLI `agy` 1.5.19, via le Paperclip Runner). **Migrations** `0500` à `0513` à la mise à jour, aucune ne supprime de table : `0500` attribue un propriétaire à chaque domaine de responsabilité et rend privées pour la personne les tâches issues d'un tableau de responsabilités ou d'une conversation d'automatisation ; `0511` ajoute un `scope` à chaque tâche ; les migrations d'index sont construites en `CONCURRENTLY` (`0508` et `0511` peuvent être longues sur de gros historiques).
- **2026.1214.0** : aucune rupture. **Sécurité** : les valeurs d'identifiants des champs de configuration de connecteur aplatis et des chemins `headers.*` sont masquées dans les journaux d'échec HTTP ; les routes de la passerelle d'outils ne renvoient plus le texte brut des erreurs internes ; les imports zip d'entreprise vérifient les sommes CRC-32 ; les commentaires et documents écrits par les agents Paperclip Runner portent la confiance de leur source sur tous les chemins d'écriture, si bien que la quarantaine de faible confiance couvre aussi les réponses de run. **Migrations** `0514` à `0520` à la mise à jour, aucune ne supprime de table ni de colonne : `0515` ajoute `user_recent_tasks` (Récents côté serveur, importés depuis chaque navigateur au premier chargement) ; les migrations d'index `0516`, `0517`, `0519` et `0520` sont construites en `CONCURRENTLY`. Nouvelle variable facultative `PAPERCLIP_ONBOARDING_MODELS`.
- **2026.1221.0** : aucun changement de configuration ou d'API n'exige d'action. **Garde-fous** : les politiques de budget peuvent plafonner les tentatives de run (`attempted_runs`, fenêtres `rolling_24h` / `rolling_72h` / `rolling_7d`) en plus de la dépense (`billed_cents`) ; **Emergency STOP** par company (`POST /api/companies/{companyId}/emergency-stop` et `.../emergency-resume`) ; politique de facturation IA « abonnement uniquement » facultative. **Sécurité** : en-têtes d'identification et query strings masqués dans les journaux ; jetons OAuth de connexion exclus des bindings de secrets des agents. Cases et `enableCases` supprimés ; connecteur Slack scindé en Slack et Slackbot. **Migrations** `0521` à `0532`, aucune ne supprime de table ni de colonne.

