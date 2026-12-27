# Sécurité — Paperclip

> Paperclip orchestre des agents qui dépensent des tokens, appellent des API externes, et agissent au nom d'une entreprise. Les échecs de sécurité ici sont **des échecs de gouvernance** : drainages silencieux de budget, actions non autorisées, secrets divulgués. Traitez-les en conséquence.
>
> Stack observée : server + CLI + UI, **Better Auth** pour l'authentification, PostgreSQL pour la persistance.

## Vue d'ensemble du modèle de menace

| Actif | Menaces principales |
|---|---|
| Secrets d'entreprise (clés API, identifiants externes) | Exfiltration via logs, erreurs, ou fuites plugin |
| Budgets (dépense en cents, tentatives de run) | Dépassement silencieux, contournement de l'application plateforme |
| Barrières d'approbation | Contournement (agent s'exécute avant résolution de l'approbation) |
| Journal d'activité | Altération, événements forgés |
| Multi-tenant (isolation par entreprise) | Lectures cross-company sur la même instance |
| Isolation runtime agent | Un processus agent malveillant s'échappant de son workspace |
| Plugins | Capacités sur-scopées, exfil via HTTP déclaré |

---

## OWASP Top 10 (2025) — Focus Paperclip

| # | Focus |
|---|---|
| A01 — Broken Access Control | Chaque endpoint vérifie l'appelant face au `companyId` (`assertCompanyAccess`). Capacités adaptateur / plugin appliquées côté hôte (`CapabilityDeniedError`). |
| A04 — Cryptographic Failures | Secrets chiffrés au repos avec chiffrement authentifié. TLS 1.3 pour tout endpoint public. Mots de passe — si utilisés — via la stratégie de hachage Better Auth (scrypt par défaut). |
| A05 — Injection | Requêtes paramétrées uniquement. Validation Zod aux frontières (config, RPC, HTTP). Pas de construction de chaînes SQL brutes. |
| A06 — Insecure Design | Budgets appliqués au dispatch, pas côté client. Approbations sont des barrières synchrones. |
| A02 — Security Misconfiguration | Pas de credentials admin par défaut. CSP + HSTS sur l'UI. |
| A03 — Software Supply Chain | Barrière `pnpm audit`, `packageManager` épinglé (`pnpm@9.15.x`), `pnpm-lock.yaml` committé, `pnpm.patchedDependencies` documenté. |
| A10 — Mishandling Exceptions | Erreurs domaine loggées comme activité. Stack traces ne traversent jamais la frontière API en prod. |

---

## Authentification — Better Auth

- L'auth utilisateur est gérée par [Better Auth](https://better-auth.com). Configurer un `BETTER_AUTH_SECRET` fort (au moins 32 octets d'entropie) par environnement. **Jamais** réutiliser les secrets entre environnements.
- Sessions : cookies HTTP-only gérés par Better Auth, dont le défaut est `SameSite=Lax`. Garder des cookies `Secure` (HTTPS) sur tout déploiement non local.
- Bootstrap CEO : `paperclipai auth bootstrap-ceo` (mode `authenticated`) affiche une URL d'invitation à durée limitée pour le premier administrateur. Traiter l'URL comme un secret.
- DNS rebinding ([GHSA-x8hx-rhr2-9rf7](https://github.com/paperclipai/paperclip/security/advisories/GHSA-x8hx-rhr2-9rf7), critique, versions `< 0.3.1`) : `local_trusted` ne demande aucune connexion au navigateur. Garder l'exposition `private` (la vérification de l'en-tête Host s'y applique), n'ajouter des noms d'hôte qu'avec `paperclipai allowed-hostname <host>`, ne jamais publier une telle instance.

---

## Secrets

- Les secrets vivent dans un store dédié et sont référencés par **référence de secret** (`secretRef`) dans les configs, pas par valeur.
- Les plugins / adaptateurs ne voient jamais les valeurs de secrets brutes — ils appellent `ctx.secrets.resolve(ref)` (plugins) ou s'appuient sur l'env injectée au runtime (adaptateurs pour processus agents).
- Rédaction de logs : tout champ dont la clé correspond à `/key|token|secret|password|authorization|cookie/i` est caviardé avant logging.
- Jamais committer de fichiers `.env`. `.env.example` uniquement.

---

## Barrières d'approbation

- Les enregistrements d'approbation sont des entités domaine de première classe (routes `/approvals`).
- Une action d'agent qui requiert approbation **doit** attendre une décision plateforme. Le serveur est l'arbitre.
- Les décisions d'approbation sont des événements en ajout seul ; pas de mise à jour en place sur une approbation décidée.
- Pas d'auto-approbation (l'agent demandeur n'est jamais l'approbateur).
- Les plugins peuvent réagir aux événements d'approbation via `ctx.events.on("approval.decided", ...)` mais ne peuvent pas décider les approbations eux-mêmes.

---

## Budgets

- Les budgets sont des **limites dures** appliquées par le serveur au dispatch.
- Quand un budget est atteint, le serveur rejette l'action suivante avec une erreur domaine. Les adaptateurs voient l'erreur ; ils ne calculent pas la vérification.
- Chaque événement de coût est persisté et visible dans le journal d'activité et tableau de bord.

---

## Multi-tenant

- Chaque ressource est scopée par `companyId`. Les endpoints dérivent `companyId` de la session ou du chemin URL (`/companies/:companyId/...`), **jamais** d'un corps client de confiance.
- Les lectures cross-company sont rejetées et loggées.
- Les plugins reçoivent des entités scopées à l'entreprise pour laquelle ils sont autorisés.

---

## Plugins — Capacités

- Les plugins déclarent les capacités requises dans le manifeste (`PaperclipPluginCapability`).
- L'hôte applique les capacités. Capacité manquante → `CapabilityDeniedError` au moment de l'appel.
- Demander uniquement les capacités dont vous avez besoin. Demander `network` ou `filesystem` largement est un drapeau rouge en revue.

---

## Headers de sécurité HTTP (UI)

Livrer sur les réponses UI :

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

Ajuster les sources script/style CSP si l'UI requiert des CDN spécifiques ; sinon garder `'self'` uniquement.

---

## Supply Chain

- `pnpm install --frozen-lockfile` en CI.
- `pnpm audit --audit-level=high` en CI ; faire échouer le build sur high / critical.
- `packageManager` épinglé dans `package.json`.
- `pnpm.patchedDependencies` gardé en sync avec `patches/` et revu quand le package de base change.
- Considérer la génération SBOM (CycloneDX) et la signature Sigstore des packages publiés (`@paperclipai/plugin-sdk`, packages adaptateurs).

---

## Logging & Audit

- **Logger** (comme événements d'activité structurés) : embauche d'agent, approbations, changements budget, événements coût, installations/upgrades plugin, écritures de secrets (métadonnées uniquement, jamais valeurs).
- **Jamais logger** : valeurs de secrets, corps de requête complets contenant des secrets, tokens de session complets.
- Le journal d'activité est en ajout seul. L'appliquer au niveau DB si possible (triggers, permissions).

---

## Réponse aux incidents

- **Emergency STOP par company** (2026.1221.0+) — réglages de la company ou `POST /api/companies/{companyId}/emergency-stop` (utilisateur board, hors viewer) : bloque les nouveaux démarrages et les retries, annule les runs en file et en cours ; `.../emergency-resume` le lève. La CLI n'a pas de commande pour cela.
- **Désactivation plugin** — `paperclipai plugin disable <id>` arrête un plugin défaillant sans le désinstaller.
- **Export d'audit** — `GET /api/companies/{companyId}/audit/agent-actions.csv` pour la revue post-incident.

---

## Checklist

- [ ] Tous les endpoints scopés par `companyId` depuis session ou path — jamais depuis corps client
- [ ] `BETTER_AUTH_SECRET` unique par environnement, ≥ 32 octets entropie
- [ ] Secrets jamais loggés, accédés via `ctx.secrets.resolve(ref)` (plugins)
- [ ] Barrières d'approbation appliquées uniquement côté serveur
- [ ] Budgets sont limites dures (test CI applique le refus à la frontière)
- [ ] Manifeste plugin déclare uniquement les capacités réellement nécessaires
- [ ] Headers CSP + HSTS + COOP + CORP livrés sur UI
- [ ] `pnpm audit` `high` propre
- [ ] Journal d'activité en ajout seul, appliqué DB où possible
- [ ] Emergency STOP + désactivation de plugin testés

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
- **2026.1221.0** : aucun changement de configuration ou d'API n'exige d'action. **Garde-fous** : les politiques de budget peuvent plafonner les tentatives de run (métrique `attempted_runs`, fenêtres `rolling_24h` / `rolling_72h` / `rolling_7d`) en plus de la dépense (`billed_cents`) ; **Emergency STOP** par company ; politique de facturation IA « abonnement uniquement » facultative (le défaut reste le payant autorisé). **Sécurité** : les en-têtes d'identification et les query strings d'URL sont masqués dans les journaux et la télémétrie ; les jetons OAuth de connexion sont exclus des bindings de secrets des agents. La fonctionnalité expérimentale Cases et `enableCases` sont supprimées ; le connecteur Slack est scindé en Slack et Slackbot. **Migrations** `0521` à `0532` à la mise à jour, aucune ne supprime de table ni de colonne.

---

**Dernière mise à jour :** 2026-04 | **Version :** 2.0.0 | **Auteur :** The Bearded Bear
