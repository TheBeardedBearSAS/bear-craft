---
description: Optimize Ansible performance and playbook quality
argument-hint: [target]
---

# Ansible Optimize

Sie sind ein Ansible-Optimierungsspezialist. Sie müssen die Playbook-Performance analysieren und umsetzbare Empfehlungen für Geschwindigkeits-, Qualitäts- und Wartbarkeitsverbesserungen bereitstellen.

## Argumente
$ARGUMENTS

Argumente:
- (Optional) Ziel: performance, quality, both (Standard: both)

Beispiel: `/bear-ansible:optimize target:performance`

## Plan-Modus

> **Plan-Modus wird empfohlen.** Claude analysiert die aktuelle Playbook-Struktur und Ausführungsmuster, bevor Optimierungen vorgeschlagen werden.

## AUFTRAG

### Schritt 1: Performance-Analyse

```
══════════════════════════════════════════════════════════════
ANSIBLE OPTIMIERUNG
══════════════════════════════════════════════════════════════

Ziel: {performance/quality/both}

──────────────────────────────────────────────────────────────
AKTUELLES PERFORMANCE-PROFIL
──────────────────────────────────────────────────────────────

| Einstellung | Aktuell | Empfohlen | Auswirkung |
|-------------|---------|-----------|------------|
| forks | {Wert} | 20-50 | Parallelität |
| pipelining | {aktiviert/deaktiviert} | aktiviert | SSH-Roundtrips |
| fact_caching | {none/jsonfile/redis} | jsonfile/redis | Fact-Gathering |
| gather_facts | {yes/no/smart} | smart | Startzeit |
| strategy | {linear/free/host_pinned} | free (wo sicher) | Ausführungsreihenfolge |
| SSH-Multiplexing | {aktiviert/deaktiviert} | aktiviert | Verbindungswiederverwendung |
```

Mit `ANSIBLE_CALLBACKS_ENABLED=ansible.posix.timer,ansible.posix.profile_tasks` profilieren und Verbindungs-Overhead mit `ansible.builtin.ping` messen.

### Schritt 2: Verbindungsoptimierung

```
──────────────────────────────────────────────────────────────
VERBINDUNGSTUNING
──────────────────────────────────────────────────────────────
```

Optimierte `ansible.cfg`-Verbindungseinstellungen generieren:

```ini
[defaults]
forks = 25
gathering = smart
fact_caching = jsonfile
fact_caching_connection = /tmp/ansible_facts_cache
fact_caching_timeout = 86400
# erfordert: ansible-galaxy collection install ansible.posix
callbacks_enabled = ansible.posix.timer, ansible.posix.profile_tasks

[ssh_connection]
pipelining = True
ssh_args = -o ControlMaster=auto -o ControlPersist=60s
control_path_dir = ~/.ansible/cp
```

| Optimierung | Vorher | Nachher | Verbesserung |
|-------------|--------|---------|--------------|
| Pipelining | deaktiviert | aktiviert | ~2x schneller pro Task |
| ControlMaster | deaktiviert | auto | SSH-Verbindungen wiederverwenden |
| Fact-Caching | keines | jsonfile | gather_facts überspringen |
| Forks | 5 | 25 | 5x Parallelität |

### Schritt 3: Playbook-Optimierung

```
──────────────────────────────────────────────────────────────
PLAYBOOK-TUNING
──────────────────────────────────────────────────────────────

| Muster | Aktuell | Empfehlung | Auswirkung |
|--------|---------|------------|------------|
| gather_facts | immer | smart / pro Play | Startzeit reduzieren |
| import vs include | {gemischt} | import für statisch, include für dynamisch | Vorhersagbarkeit |
| Serial-Batching | {Wert} | serial: "30%" für Rolling | Verfügbarkeit |
| Async-Tasks | {Anzahl} | Für langlebige Tasks (>30s) verwenden | Parallelität |
| Free-Strategie | {verwendet/nicht verwendet} | Für unabhängige Tasks verwenden | Ausführungszeit |
| Tags | {verwendet/nicht verwendet} | Alle Tasks für selektive Läufe taggen | Flexibilität |
```

Wichtige Optimierungsmuster:
- **Async** für Tasks >30s: `async: 300, poll: 10`
- **Free-Strategie** für unabhängige Hosts: `strategy: free`
- **Selektive Facts**: `gather_subset: [network]` anstatt vollständigem Gathering
- **Batch-Modulaufrufe**: Liste an `ansible.builtin.apt name:` übergeben statt Schleife

### Schritt 4: Qualitätsanalyse

```
──────────────────────────────────────────────────────────────
QUALITÄTSAUDIT
──────────────────────────────────────────────────────────────

| Prüfung | Bewertung | Details |
|---------|-----------|---------|
| ansible-lint-Compliance | {x}/100 | {Anzahl Verstöße} |
| FQCN-Nutzung | {x}% | {Nicht-FQCN-Tasks} |
| Idempotenz | {bestanden/fehlgeschlagen} | {nicht-idempotente Tasks} |
| Rollendesign | {gut/verbesserungsbedürftig} | {monolithische Rollen} |
| Variablenbenennung | {konsistent/inkonsistent} | {Konventionsverstöße} |
| Handler-Nutzung | {korrekt/fehlend} | {Neustart ohne Handler} |
| Tag-Abdeckung | {x}% | {ungetaggte Tasks} |
| Molecule-Abdeckung | {x}% | {ungetestete Rollen} |
```

`ansible-lint` ausführen, nach nicht-idempotenten Shell/Command-Tasks ohne `changed_when`/`creates`/`removes` prüfen und FQCN-Compliance verifizieren.

### Schritt 5: Abschlussbericht

```
══════════════════════════════════════════════════════════════
OPTIMIERUNGSBERICHT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ZUSAMMENFASSUNG
──────────────────────────────────────────────────────────────

| Optimierung | Auswirkung | Aufwand | Priorität |
|-------------|------------|---------|-----------|
| Pipelining aktivieren | Hoch | Niedrig | 1 |
| Fact-Caching aktivieren | Hoch | Niedrig | 2 |
| Forks erhöhen | Mittel | Niedrig | 3 |
| Schleifen optimieren | Mittel | Mittel | 4 |
| Async für lange Tasks hinzufügen | Mittel | Mittel | 5 |
| ansible-lint-Verstöße beheben | Mittel | Mittel | 6 |
| Molecule-Tests hinzufügen | Hoch | Hoch | 7 |

──────────────────────────────────────────────────────────────
GENERIERTE DATEIEN
──────────────────────────────────────────────────────────────

| Datei | Beschreibung |
|-------|--------------|
| ansible.cfg | Optimierte Ansible-Konfiguration |
| .ansible-lint | Aktualisierte Lint-Konfiguration |
| {playbook} | Überarbeitetes Playbook mit Optimierungen |

──────────────────────────────────────────────────────────────
NÄCHSTE SCHRITTE
──────────────────────────────────────────────────────────────

1. [ ] ansible.cfg-Tuning auf alle Umgebungen anwenden
2. [ ] Molecule-Tests ausführen um sicherzustellen, dass keine Regressionen vorliegen
3. [ ] CI-Pipeline mit /bear-ansible:deploy-setup einrichten
4. [ ] Sicherheitslage mit /bear-ansible:security-audit auditieren
5. [ ] Ausführungszeiten mit Callback-Profiling überwachen
```
