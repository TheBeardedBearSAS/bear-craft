---
description: Initialiser une nouvelle entreprise Paperclip (onboarding + premier agent)
argument-hint: [nom-entreprise]
---

# Initialiser une nouvelle entreprise Paperclip

## Arguments

1. `company-name` (requis) — nom court et descriptif (ex. "Acme Labs")

## MISSION

Guider un opérateur à travers l'onboarding : installer, créer l'instance, initialiser le compte opérateur initial, créer l'entreprise via l'UI, et exécuter le premier agent avec l'adaptateur `claude-local`.

> Le CLI `paperclipai` (vérifié dans son code source à la v2026.1221.0) expose bien `paperclipai company create --payload-json <json>` (payload JSON CreateCompany), en plus de `paperclipai company import` et du tableau de bord. Ne pas inventer d'autres flags — ouvrir `paperclipai company --help` et suivre ce qui y figure.

## Procédure

### 1. Préconditions

- [ ] Node.js 24.11+ et pnpm 9.15+ installés
- [ ] PostgreSQL accessible **OU** accepter le Postgres embarqué pour le dev local
- [ ] Port 3100 disponible (ou définir `PORT`)

### 2. Installer & onboarder

Chemin le plus rapide :

```bash
npx paperclipai onboard --yes
```

Ou depuis un checkout :

```bash
git clone https://github.com/paperclipai/paperclip.git
cd paperclip
pnpm install
pnpm dev
```

Le tableau de bord par défaut est à `http://localhost:3100` (ou quel que soit le `PORT` que vous avez défini).

### 3. Vérification de diagnostic

```bash
paperclipai doctor
# ou, pour tenter des réparations auto :
paperclipai doctor --repair --yes
```

Corriger tout ce qui est rapporté comme échec dur avant de continuer.

### 4. Initialiser le premier opérateur (CEO)

Deux chemins sont possibles selon le contexte de déploiement :

**A — Revendication via navigateur (instance privée / auto-hébergée non revendiquée) :** Si l'instance n'a pas encore été revendiquée, ouvrir `http://localhost:3100` dans un navigateur. Un écran de premier démarrage devrait apparaître, permettant de configurer le compte administrateur initial directement. Utiliser ce chemin si l'instance vient d'être déployée et n'a pas d'opérateur existant.

**B — Bootstrap CLI (mode `authenticated` uniquement) :** générer l'URL d'invitation du premier CEO :

```bash
paperclipai auth bootstrap-ceo
```

> **Quel chemin utiliser ?** Si le tableau de bord redirige vers une page de revendication/configuration au premier chargement, utiliser le chemin A. S'il affiche un formulaire de connexion, utiliser le chemin B (ou l'instance possède déjà un opérateur). Consulter `docs.paperclip.ing` pour le comportement exact de votre version.

La commande affiche une URL d'invitation (72 h par défaut) servant à créer le premier compte CEO ; elle ne crée pas le compte elle-même. Ne la transmettre que par un canal sûr.

### 5. Créer l'entreprise

Outre `paperclipai company create --payload-json <json>`, deux chemins sont supportés :

**A — Tableau de bord (recommandé pour les utilisateurs novices) :**
- Se connecter à `http://localhost:3100` avec l'opérateur bootstrap
- **Entreprises → Nouvelle** → définir le nom "$1" et un slug d'URL

**B — Importer depuis un package préparé :**
```bash
paperclipai company import --target new --new-company-name "$1" chemin/vers/company.pcpkg
```

Dans tous les cas, noter le `companyId` retourné.

### 6. Lister les entreprises pour confirmer

```bash
paperclipai company list
paperclipai company get <companyId>
```

### 7. Vérifier la disponibilité de l'adaptateur

Paperclip est livré avec des types d'adaptateurs intégrés (`BUILTIN_ADAPTER_TYPES` à la v2026.1221.0) :
`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`.

Ils s'enregistrent eux-mêmes dans le registre d'adaptateurs du serveur au démarrage. Utiliser le tableau de bord (ou les routes `/api/companies/:companyId/adapters/:type/...`) pour confirmer que celui que vous voulez est présent et répond.

### 8. Embaucher le premier agent

Paperclip n'embauche **pas** d'agents depuis un fichier YAML via CLI (à la v2026.1221.0, le CLI prend un payload JSON : `paperclipai agent hire --payload-json '<json>'` crée une demande d'embauche, `paperclipai agent create --payload-json '<json>'` crée un agent). Embaucher un agent :

- **Via le tableau de bord** : **Agents → Embaucher** avec l'adaptateur `claude_local`, choisir un modèle, définir un budget, assigner un objectif.
- **Via l'API HTTP** : `POST /api/companies/:companyId/agents` (authentifié). Champs : `adapterType`, config spécifique à l'adaptateur, métadonnées de l'agent. Voir `server/src/routes/agents.ts` pour la forme autoritaire.

Après l'embauche, l'inspecter :

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
```

### 9. Boîte de réception des approbations

Tester les approbations :

```bash
paperclipai approval list -C <companyId>
# quand une requête est en attente :
paperclipai approval approve <approvalId>
# ou rejeter / demander-révision / commenter
paperclipai approval reject <approvalId> --decision-note "<raison courte>"
```

### 10. Optionnel — installer un plugin

```bash
paperclipai plugin list
paperclipai plugin examples     # voir les exemples échafaudés
paperclipai plugin install <package>
paperclipai plugin inspect <pluginKey>
paperclipai plugin enable <pluginKey>
```

### 11. Activité & audit

```bash
paperclipai activity list -C <companyId>
# filtrer par entreprise, plage de dates, etc.
```

### 12. Documenter localement

Créer un répertoire `.paperclip/` local au dépôt avec des notes opérateur non secrètes :

```
.paperclip/
├── README.md           # qui se connecte, comment le premier agent a été embauché
└── runbook.md          # Emergency STOP, désactivation de plugin, procédures d'export
```

Le commiter. **Ne jamais commiter de secrets, `.env`, ou le `BETTER_AUTH_SECRET`.**

## Checklist post-configuration

- [ ] Tableau de bord accessible et l'opérateur CEO peut se connecter
- [ ] `paperclipai doctor` entièrement vert
- [ ] Entreprise visible dans `paperclipai company list`
- [ ] Adaptateur cible (`claude_local` ou similaire) enregistré et répond
- [ ] Premier agent embauché et produisant de l'activité
- [ ] Flux d'approbations testé de bout en bout
- [ ] `.paperclip/` commité sans secrets

## Sortie

Rapport : ID d'entreprise, adaptateur(s) disponible(s), ID du premier agent, URL du tableau de bord, et les commandes CLI exactes qui ont fonctionné. Lien vers https://docs.paperclip.ing/foundation/quickstart pour les suivis.
