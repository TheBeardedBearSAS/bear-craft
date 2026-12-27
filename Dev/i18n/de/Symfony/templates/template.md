# ADR-NNNN: [Kurzer Titel der Entscheidung]

**Status**: Proposed | Accepted | Deprecated | Superseded by [ADR-YYYY](YYYY-titel.md)

**Datum**: YYYY-MM-DD

**Entscheider**: [Liste der Personen, die die Entscheidung getroffen haben]

**Tags**: `tag1`, `tag2`, `tag3`

---

## Kontext und Problem

[Beschreiben Sie den Kontext und das Problem, das eine Architekturentscheidung erfordert. Erläutern Sie in 2-3 Absätzen:]
- Wie ist die aktuelle Situation?
- Auf welches Problem stoßen wir?
- Welche Einschränkungen gibt es (technisch, geschäftlich, regulatorisch)?
- Warum jetzt? (Dringlichkeit, Gelegenheit)

## Betrachtete Optionen

**Wichtig**: Mindestens 2 Optionen müssen dokumentiert werden, um zu zeigen, dass eine vergleichende Analyse stattgefunden hat.

### Option 1: [Name der Option]

**Beschreibung**: [Kurze Beschreibung der Option]

**Vorteile**:
- ✅ [Vorteil 1]
- ✅ [Vorteil 2]
- ✅ [Vorteil 3]

**Nachteile**:
- ❌ [Nachteil 1]
- ❌ [Nachteil 2]
- ❌ [Nachteil 3]

**Aufwand**: [Schätzung: Niedrig / Mittel / Hoch]

---

### Option 2: [Name der Option]

**Beschreibung**: [Kurze Beschreibung der Option]

**Vorteile**:
- ✅ [Vorteil 1]
- ✅ [Vorteil 2]

**Nachteile**:
- ❌ [Nachteil 1]
- ❌ [Nachteil 2]

**Aufwand**: [Schätzung: Niedrig / Mittel / Hoch]

---

### Option 3: [Name der Option] (Optional)

**Beschreibung**: [Kurze Beschreibung der Option]

**Vorteile**:
- ✅ [Vorteil 1]

**Nachteile**:
- ❌ [Nachteil 1]

**Aufwand**: [Schätzung]

---

## Entscheidung

**Gewählte Option**: [Name der gewählten Option]

**Begründung**:

[Erklären Sie, WARUM diese Option gewählt wurde. Behandeln Sie in 2-4 Absätzen:]
- Warum ist diese Option den anderen überlegen?
- Welche Kriterien waren ausschlaggebend? (Performance, Wartbarkeit, Kosten, Konformität)
- Welche Annahmen liegen dieser Entscheidung zugrunde?
- Wie fügt sich diese Entscheidung in die übergreifende Vision/Strategie ein?

**Entscheidungskriterien**:
1. [Kriterium 1 und seine Bedeutung]
2. [Kriterium 2 und seine Bedeutung]
3. [Kriterium 3 und seine Bedeutung]

---

## Konsequenzen

### Positive ✅

- **[Positive Konsequenz 1]**: [Erläuterung]
- **[Positive Konsequenz 2]**: [Erläuterung]
- **[Positive Konsequenz 3]**: [Erläuterung]

### Negative ⚠️

**Seien Sie ehrlich**: Jede Entscheidung bringt Kompromisse mit sich. Dokumentieren Sie sie klar.

- **[Negative Konsequenz 1]**: [Erläuterung + Gegenmaßnahme, falls möglich]
- **[Negative Konsequenz 2]**: [Erläuterung + Gegenmaßnahme, falls möglich]
- **[Negative Konsequenz 3]**: [Erläuterung + Gegenmaßnahme, falls möglich]

### Identifizierte Risiken 🔴

| Risiko | Auswirkung | Wahrscheinlichkeit | Gegenmaßnahme |
|--------|--------|-------------|------------|
| [Beschreibung Risiko 1] | Hoch/Mittel/Niedrig | Hoch/Mittel/Niedrig | [Gegenmaßnahmen] |
| [Beschreibung Risiko 2] | Hoch/Mittel/Niedrig | Hoch/Mittel/Niedrig | [Gegenmaßnahmen] |

---

## Implementierung

### Betroffene Dateien

**Zu erstellen**:
- `pfad/zu/datei1.php` - [Beschreibung]
- `pfad/zu/datei2.yaml` - [Beschreibung]

**Zu ändern**:
- `pfad/zu/datei3.php` - [Was sich ändert]
- `pfad/zu/datei4.yaml` - [Was sich ändert]

**Zu löschen**:
- `pfad/zu/alte-datei.php` - [Grund]

### Abhängigkeiten

**Composer** :
```bash
composer require vendor/package:^version
```

**NPM** :
```bash
npm install package@version
```

**Configuration** :
- Umgebungsvariable: `VARIABLE_NAME` (.env)
- Zu konfigurierender Symfony-Service
- Zu erstellende Doctrine-Migration

### Codebeispiel

```php
<?php
// Konkretes Beispiel aus dem Projekt (NICHT generisch)
namespace App\Infrastructure\...;

class ExampleImplementation
{
    public function methodeExemple(): void
    {
        // Konkreter Code, der die Verwendung zeigt
    }
}
```

**Verwendung**:
```php
// In einer Entität, einem Service usw.
$example = new ExampleImplementation();
$example->methodeExemple();
```

---

## Validierung und Tests

### Akzeptanzkriterien

- [ ] [Testbares Kriterium 1]
- [ ] [Testbares Kriterium 2]
- [ ] [Testbares Kriterium 3]

### Erforderliche Tests

**Unit-Tests**:
- `tests/Unit/...Test.php` - [Was getestet wird]

**Integrationstests**:
- `tests/Integration/...Test.php` - [Was getestet wird]

**Funktionale Tests**:
- `tests/Functional/...Test.php` - [Was getestet wird]

### Erfolgsmetriken

| Metrik | Vorher | Ziel | Wie messen |
|----------|-------|-------|-----------------|
| [Metrik 1] | [Wert] | [Wert] | [Tool/Command] |
| [Metrik 2] | [Wert] | [Wert] | [Tool/Command] |

---

## Referenzen

### Interne Regeln
- [Regel `.claude/rules/XX-name.md`](./../rules/XX-name.md) - [Beschreibung]
- [Template `.claude/templates/name.md`](./../templates/name.md) - [Beschreibung]

### Externe Dokumentation
- [Titel der Dokumentation](https://url.com) - [Beschreibung]
- [Relevanter Artikel/Blog](https://url.com) - [Beschreibung]

### Verwandte ADRs
- [ADR-XXXX: Titel](XXXX-titel.md) - [Beziehung: hängt ab von / ersetzt / ergänzt]

### Quellcode
- Implementierung: `src/pfad/zu/datei.php:zeile`
- Tests: `tests/pfad/zu/test.php:zeile`
- Configuration : `config/packages/package.yaml`

---

## Änderungshistorie

| Datum | Autor | Änderung |
|------|--------|--------------|
| YYYY-MM-DD | [Name] | Ersterstellung |
| YYYY-MM-DD | [Name] | [Beschreibung der Änderung] |

---

## Ergänzende Hinweise

[Optionaler Abschnitt für zusätzliche Informationen, die nicht in die vorherigen Abschnitte passen:]
- Wichtige Diskussionen, die zur Entscheidung geführt haben
- Zusätzlicher historischer Kontext
- Verweise auf POCs oder Experimente
- Feedback nach der Implementierung (nach dem Produktivgang zu ergänzen)
