# Schéma Sprint Status (`.bmad/sprint-status.yaml`)

`.bmad/sprint-status.yaml` est la **source unique de vérité des STATUTS des stories et des tâches**. Les fichiers markdown (`US-*.md`, `EPIC-*.md`, `TASK-*.md`, `board.md`) ne contiennent que du **contenu** : pas de champ statut, pas d'emoji de statut. Le statut d'un EPIC est **dérivé** des statuts de ses stories (jamais stocké).

- Statuts des stories : `backlog | ready-for-dev | in-progress | review | done | blocked`
- Statuts des tâches : `to-do | in-progress | done | blocked`
- Les transitions de story suivent la machine à états BMAD (voir `/bear-project:backlog move story`).

```yaml
# .bmad/sprint-status.yaml
version: "1.0"
metadata:
  sprint_id: "sprint-2"
  name: "Gestion des utilisateurs"
  start_date: "2026-11-02"
  end_date: "2026-11-13"
  goal: "Les utilisateurs peuvent s'inscrire, se connecter et modifier leur profil"
  capacity_points: 21
stories:
  US-010:
    title: "Inscription utilisateur"
    status: "in-progress"
    previous_status: "ready-for-dev"
    tdd_phase: "green"
    story_points: 5
    epic_id: "EPIC-002"
    priority: "must"
    dependencies: ["US-001"]
    acceptance_criteria:
      total: 4
      validated: 2
    tasks:
      total: 2
      completed: 1
      list: ["TASK-001", "TASK-002"]
      status:
        TASK-001: "done"
        TASK-002: "in-progress"
    history:
      - timestamp: "2026-11-02T08:30:00Z"
        from: "none"
        to: "backlog"
        by: "auto"
        reason: "Story créée"
      - timestamp: "2026-11-02T09:00:00Z"
        from: "ready-for-dev"
        to: "in-progress"
        by: "dev"
        reason: "Implémentation démarrée"
cross_cutting_tasks:
  TASK-051:
    title: "Revérification des versions"
    status: "done"
  TASK-052:
    title: "Changelog"
    status: "to-do"
    epic_id: "EPIC-002"
archived_sprints:
  sprint-1:
    stories:
      US-001: { status: "done", points: 5 }
routing:
  auto_transitions:
    enabled: true
    run_on_session_start: false
    run_on_task_complete: true
    rules: []
```

## Règles

- Le contenu (titre, description, critères d'acceptation, détail des tâches) s'écrit dans les fichiers markdown ; le statut s'écrit uniquement dans ce fichier.
- `tasks.completed` est le nombre de tâches dont le statut est `done` ; `tasks.total` est la longueur de `tasks.list`.
- `stories.<id>.acceptance_criteria` optionnel (`total` et `validated`, entiers >= 0, `validated` <= `total`) : `total` est le nombre de critères d'acceptation de la US (enregistré par `/bear-workflow:plan` et `/bear-workflow:start`), `validated` le nombre de critères cochés par `/bear-workflow:implement`. La porte INVEST [V] et la DoD de story lisent ces compteurs : quand le champ est absent, elles échouent avec un message explicite (le renseigner, ou lancer `/bear-project:migrate --stories`).
- Chaque transition de story met à jour `status` et `previous_status` et ajoute une entrée `history` (`timestamp`, `from`, `to`, `by`, `reason`).
- Entrée de création : une nouvelle story n'a pas de statut précédent, sa première entrée `history` utilise donc `from: "none"` (jamais `null`) et `to: "backlog"`.
- Champs optionnels de merge, écrits par `/bear-workflow:implement --sync` quand la PR d'une story est mergée : `merged_at` (heure UTC du merge, ISO 8601), `merge_sha` (commit de merge) et `review: { pr, approved, approved_by, approved_at }`. Le merge vaut approbation (`approved: true`, `approved_by: merge`, `approved_at` = heure du merge) ; une revue formelle qui a déjà posé `review.approved` prévaut et n'est jamais écrasée.
- Les horodatages (`history[].timestamp`, `initialized_at`, `updated_at`) sont l'heure UTC réelle de l'événement, au format ISO 8601 : l'obtenir avec `date -u +%Y-%m-%dT%H:%M:%SZ`. Ne jamais écrire un substitut de date seule comme `T00:00:00Z`.
- Le statut d'un EPIC est calculé depuis ses stories (toutes `backlog` = non démarré, toute autre situation non `done` = en cours, toutes `done` = terminé) ; il n'est écrit nulle part.
- Si le fichier est absent, le créer à partir du squelette de `/bear-workflow:init` avant d'écrire.
- `stories.<id>.sprint_id` (optionnel) : absente = comportement historique (la story appartient au sprint actif) ; `null` = backlog ; sinon l'identifiant du sprint propriétaire.
- `metadata.closed_date` (optionnel, `AAAA-MM-JJ`) : posée à la clôture d'un sprint ; un sprint qui a une `closed_date` n'est plus le sprint actif.
- À la clôture d'un sprint, ses stories `done` sont retirées de `stories` et enregistrées sous `archived_sprints.<sprint_id>` avec `name`, `epic` (le cas échéant), `closed_date`, `points_committed`, `points_delivered` et `stories` (`<id>: { status: "done", points }`). Les stories non terminées restent dans `stories`, avec `sprint_id` à `null` (backlog) ou égal au sprint cible. L'ancienne forme, avec `stories` seul, reste valide.
- La clôture n'est écrite que par une seule étape, `/bear-workflow:retro N --close` (ni `review` ni la rétrospective ne ferment un sprint) : elle archive les stories `done`, laisse en place les stories non terminées (`sprint_id: null` ou sprint suivant) et les `cross_cutting_tasks` non `done` comme reportées, puis écrit `metadata.closed_date` **en dernier**. `metadata.closed_date` est le seul marqueur de clôture (pas de `status: closed`) ; l'étape est rejouable sans risque.
- Les limites WIP ne sont pas stockées ici : elles sont dans `.bmad/kanban.yaml`.
- Clé racine optionnelle `cross_cutting_tasks` (`TASK-<id> : { title, status, epic_id? }`, statuts `to-do | in-progress | done | blocked`) : tâches de sprint qui n'appartiennent à aucune story (revérification des versions, changelog…). Elles ne sont sous aucun `stories.<id>.tasks` ; `/bear-workflow:status` et le Kanban (`GET /api/sprints/current` → `cross_cutting_tasks`) les comptent. Ne jamais inventer une autre clé racine.
