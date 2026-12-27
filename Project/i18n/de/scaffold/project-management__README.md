# Projektmanagement

Dieses Verzeichnis enthält das Projektmanagement.

## Workflow

1. `/bear-project:backlog add epic` - Ein EPIC erstellen
2. `/bear-project:backlog add story` - User Stories hinzufügen
3. `/bear-project:backlog move story US-XXX sprint-N` - Den Sprint planen
4. `/bear-project:backlog add task` oder `/bear-workflow:start` - Aufgaben anlegen
5. `/bear-workflow:status --board` - Fortschritt verfolgen
6. `/bear-project:backlog move task` - Status aktualisieren

## Status

| Icon | Status | Beschreibung |
|------|--------|-------------|
| 🔴 | To Do | Noch nicht begonnen |
| 🟡 | In Progress | In Arbeit |
| ⏸️ | Blocked | Blockiert |
| 🟢 | Done | Abgeschlossen |

## Verfügbare Agenten

### 🎯 Product Owner (`@po`)
Fachagent für Backlog-Pflege, Personas, User Stories und Priorisierung.
- CSPO-zertifiziert (Certified Scrum Product Owner)
- Beherrscht: INVEST, 3C, Gherkin, SMART, MoSCoW, MMF

### 🔧 Tech Lead (`@tech`)
Fachagent für Architektur, technische Zerlegung und Scrum-Moderation.
- CSM-zertifiziert (Certified Scrum Master)
- Beherrscht: hexagonale Architektur

## Eigene Befehle

### Backlog erzeugen und verwalten (`/bear-project:`)

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-workflow:plan --only=backlog` | Erzeugt das vollständige Backlog |
| `/bear-workflow:start N` | Zerlegt Sprint N in Aufgaben |
| `/bear-project:migrate --analyze` | Vorhandenes Backlog analysieren |
| `/bear-project:migrate` | Ein vorhandenes Backlog migrieren |
| `/bear-project:migrate --resync` | Den Backlog-Index synchronisieren |

### EPICs verwalten (`/bear-project:`)

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-project:backlog add epic "Name"` | Ein neues EPIC erstellen |
| `/bear-project:backlog list epic` | Alle EPICs auflisten |
| `/bear-project:backlog edit epic EPIC-XXX` | Ein EPIC bearbeiten |

### User Stories verwalten (`/bear-project:`)

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-project:backlog add story EPIC-XXX "Name"` | Eine User Story erstellen |
| `/bear-project:backlog list story` | User Stories auflisten |
| `/bear-project:backlog edit story US-XXX` | Eine User Story bearbeiten |
| `/bear-project:migrate --stories` | Mehrere User Stories aktualisieren |

### Aufgaben verwalten (`/bear-project:`)

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-project:backlog add task US-XXX "[TYPE] Desc" Xh` | Eine Aufgabe anlegen |
| `/bear-project:backlog list task` | Aufgaben auflisten |
| `/bear-project:backlog move task TASK-XXX status` | Status ändern |

### Ansicht und Ausführung (`/bear-project:`)

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-workflow:status --board` | Das Sprint-Kanban anzeigen |
| `/bear-workflow:status --queue` | Stapelstatus der Elemente |
| `/bear-workflow:implement N` | Einen ganzen Sprint ausführen |
| `/bear-workflow:implement --epic EPIC-XXX` | Ein ganzes EPIC ausführen |
| `/bear-workflow:implement --queue` | Die Warteschlange abarbeiten |
| `/bear-workflow:plan --only=prd` | Das PRD erzeugen |
| `/bear-workflow:design` | Die technische Spezifikation erzeugen |

### Sprint

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-workflow:status` | Detaillierte Sprint-Metriken |
| `/bear-project:backlog move story US-XXX status` | Status oder Sprint einer US ändern |
| `/bear-project:backlog next story` | Nächste entwicklungsbereite Story |
| `/bear-project:backlog move story --auto` | Automatisches Routing der Stories |
| `/bear-workflow:implement US-XXX` | Eine Story entwickeln |

### Quality Gates (`/bear-gate:`)

| Befehl | Beschreibung |
|---------|-------------|
| `/bear-gate:check backlog` | Prüft die Konformität des Backlogs (Punktzahl /100) |
| `/bear-gate:check prd` | Das PRD validieren |
| `/bear-gate:check spec` | Die technische Spezifikation validieren |
| `/bear-gate:check story US-XXX` | Eine User Story validieren (DoD) |
| `/bear-gate:check sprint N` | Einen Sprint validieren |
| `/bear-gate:check all` | Vollständiger Qualitätsbericht |

## Projektstruktur

```
project-management/
├── README.md                     # Überblick
├── personas.md                   # Persona-Definitionen (mind. 3)
├── definition-of-done.md         # DoD des Projekts
├── dependencies-matrix.md        # Abhängigkeitsmatrix (Mermaid)
├── backlog/
│   ├── epics/
│   │   └── EPIC-XXX-name.md      # Mit MMF
│   └── user-stories/
│       └── US-XXX-name.md        # INVEST + 3C + Gherkin SMART
└── sprints/
    └── sprint-{N}-{slug}/
        ├── sprint-goal.md        # Sprint Goal + Zeremonien + Retro
        ├── sprint-dependencies.md
        ├── board.md              # Kanban
        └── tasks/
            ├── README.md
            └── TASK-XXX.md       # Eine Datei pro Aufgabe
```

## Angewandte SCRUM-Standards

### Grundlagen
- **3 Säulen**: Transparenz, Überprüfung, Anpassung
- **Agiles Manifest**: 4 Werte, 12 Prinzipien
- **Sprint**: fest 2 Wochen
- **Velocity**: 20-40 Punkte/Sprint

### User Stories
- Format: „Als [P-XXX]... möchte ich... damit...“
- **INVEST**-Prüfung: unabhängig, verhandelbar, wertvoll, schätzbar, Größe ≤8 Pkt., testbar
- Die **3 C**: Card, Conversation, Confirmation
- **Vertical Slicing**: UI + API + DB

### Akzeptanzkriterien
- **Gherkin**-Format: GIVEN [Kontext] / WHEN [Akteur] [Aktion] / THEN [Ergebnis]
- **SMART**-Prüfung: spezifisch, messbar, erreichbar, realistisch, terminiert
- Mindestens: 1 Normalfall + 2 Alternativen + 2 Fehlerfälle

### Epics
- **MMF** (Minimum Marketable Feature) verpflichtend
- Abhängigkeiten als **Mermaid**-Graph

### Sprints
- Sprint 1 = **Walking Skeleton** (minimales vollständiges Feature)
- **Sprint Goal** in einem Satz
- **Zeremonien**: Planning (Teil 1 & 2), Daily, Review, Retro, Refinement
- **Prime Directive** der Retrospektive enthalten

### Aufgaben
- Schätzung in **Stunden** (0,5 h – max. 8 h)
- Typen: [DB], [BE], [FE-WEB], [FE-MOB], [TEST], [DOC], [REV], [OPS]
- Abhängigkeiten als **Mermaid**-Graph
- Status: 🔲 Offen | 🔄 In Arbeit | 👀 Review | ✅ Erledigt | 🚫 Blockiert

## Empfohlener Workflow

```bash
# 1. Backlog initialisieren
/bear-workflow:plan --only=backlog

# 2. Konformität prüfen
/bear-gate:check backlog

# 3. Sprint 1 planen
/bear-workflow:start 001

# 4. Nächste Story holen
/bear-project:backlog next story

# 5. Eine Story entwickeln
/bear-workflow:implement US-XXX

# 6. Sprint verfolgen
/bear-workflow:status

# 7. Nächsten Sprint vorbereiten
/bear-workflow:start 002
```

## Namenskonventionen

| Element | Format | Beispiel |
|---------|--------|---------|
| Epic | EPIC-XXX-name | EPIC-001-authentifizierung |
| User Story | US-XXX-name | US-001-registrierung |
| Persona | P-XXX | P-001 |
| Sprint | sprint-{N}-{slug} | sprint-1-walking_skeleton |
| Aufgabe | TASK-XXX | TASK-005 |
