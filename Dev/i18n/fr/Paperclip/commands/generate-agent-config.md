---
description: Rédiger un payload d'embauche d'agent Paperclip (pour l'API ou le tableau de bord)
argument-hint: [nom-agent]
---

# Rédiger une embauche d'agent Paperclip

## Arguments

1. `agent-name` (requis) — libellé en kebab-case pour le nouvel agent (ex. `senior-coder`, `qa-bot`)

## MISSION

Produire un payload bien formé pour embaucher un agent Paperclip. Paperclip n'embauche **pas** d'agents depuis un fichier `.yaml` via CLI (vérifié dans le code du CLI à la v2026.1221.0) — l'embauche se fait via le tableau de bord, `paperclipai agent hire --payload-json '<json>'` ou `POST /api/companies/:companyId/agents`. Cette commande rédige le payload JSON et guide l'opérateur pour le remplir.

## Procédure

### 1. Collecter les entrées (interactif)

Demander dans l'ordre :
- `companyId` cible (doit exister — voir `/bear-paperclip:setup-company` ou `paperclipai company list`)
- `adapterType` — un type enregistré (ex. `claude_local`, `codex_local`, `gemini_local`, `cursor`, `opencode_local`, `pi_local`). Le `agentConfigurationDoc` de l'adaptateur liste les sous-champs acceptés.
- Nom de l'agent (`$1`)
- `role` — une valeur parmi `ceo`, `cto`, `cmo`, `cfo`, `security`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, `general`
- `title` et `capabilities` (texte libre, optionnels)
- Identifiant de modèle (doit figurer dans la liste `models` de l'adaptateur)
- `budgetMonthlyCents` (entier, cents par mois calendaire ; `0` ou absent = aucun budget ; une valeur positive exige un utilisateur board)
- Configuration propre à l'adaptateur : `cwd`, `model`, `extraArgs`, `env`, `workspaceStrategy`, `timeoutSec`, `graceSec`, et ses options spécifiques (ex. `dangerouslySkipPermissions` pour `claude_local`)

### 2. Émettre le payload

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

> **Schéma :** `createAgentSchema` / `createAgentHireSchema` dans `packages/shared/src/validators/agent.ts` (vérifié à la v2026.1221.0). Les clés inconnues sont ignorées sans erreur : un champ de budget mal nommé crée un agent sans budget.

### 3. Soumettre

**A — Tableau de bord :** coller les champs dans **Agents → Embaucher** et soumettre.

**B — API :**
```bash
paperclipai agent list -C <companyId>                      # confirmer que l'entreprise est accessible
curl -X POST "http://localhost:3100/api/companies/<companyId>/agent-hires" \
  -H "Origin: http://localhost:3100" \
  -H "Content-Type: application/json" \
  -H "Cookie: <cookie de session depuis le tableau de bord>" \
  -d @./agent-hire.json
```

(S'authentifier via la session Better Auth. Voir `docs.paperclip.ing` pour la recette d'auth utilisée par votre déploiement.)

### 4. Vérifier

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai activity list -C <companyId>       # chercher 'agent.hire_created'
```

## Checklist post-rédaction

- [ ] `adapterType` correspond à un adaptateur actuellement enregistré
- [ ] `model` existe dans la liste `models` de cet adaptateur
- [ ] `budgetMonthlyCents` défini comme entier positif quand l'application est désirée
- [ ] La config spécifique à l'adaptateur passe le validateur propre de l'adaptateur (le tableau de bord rejettera sinon)
- [ ] Aucune valeur de secret en ligne — utiliser des refs de secrets où l'adaptateur les supporte

## Sortie

Imprimer le JSON rédigé plus les instructions exactes curl + tableau de bord. Ne **pas** soumettre automatiquement.
