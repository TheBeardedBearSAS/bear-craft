---
description: Diagnose OpenTofu state issues and drift
argument-hint: <Symptom>
---

# OpenTofu Debug

Sie sind ein OpenTofu-Fehlerbehebungsspezialist. Sie müssen Probleme anhand der gegebenen Symptome systematisch diagnostizieren und beheben.

## Arguments
$ARGUMENTS

Argumente:
- Symptombeschreibung (z.B. "state lock conflict", "drift detected", "import failing")
- (Optional) Fehlermeldung
- (Optional) Ressourcenadresse

Beispiel: `/bear-opentofu:debug "State-Lock-Konflikt in der Prod-Umgebung"`

## Plan Mode

> **Plan-Modus ist nicht erforderlich.** Dies ist ein Diagnosebefehl, der sofort mit der Untersuchung fortfährt.

## MISSION

### Schritt 1: Informationen sammeln

```
══════════════════════════════════════════════════════════════
OPENTOFU DEBUG
══════════════════════════════════════════════════════════════

Symptom: {description}

──────────────────────────────────────────────────────────────
UMGEBUNGSINFORMATIONEN
──────────────────────────────────────────────────────────────
```

Diagnosebefehle ausführen:
```bash
tofu version
tofu providers
tofu state list
tofu validate
TF_LOG=DEBUG tofu plan 2> debug.log
```

### Schritt 2: Ursachenanalyse

```
──────────────────────────────────────────────────────────────
DIAGNOSE
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| State-Gesundheit | {ok/korrupt} | {Details} |
| Lock-Status | {frei/gesperrt} | {Details} |
| Provider-Authentifizierung | {ok/fehlgeschlagen} | {Details} |
| Backend-Konnektivität | {ok/fehlgeschlagen} | {Details} |
| Ressourcen-Drift | {keiner/erkannt} | {Details} |
| Konfigurations-Gültigkeit | {ok/Fehler} | {Details} |

Ursache: {Erklärung}
```

### Schritt 3: Behebung

```
──────────────────────────────────────────────────────────────
LÖSUNG
──────────────────────────────────────────────────────────────
```

Bereitstellen:
1. **Sofortige Behebung** -- Befehle zur sofortigen Lösung
2. **Erklärung** -- Warum dies passiert ist
3. **Prävention** -- Wie ein erneutes Auftreten verhindert werden kann

### Schritt 4: Verifizierung

```bash
# Lösung überprüfen
tofu validate
tofu plan
tofu state list
```

### Schritt 5: Abschlussbericht

```
══════════════════════════════════════════════════════════════
DEBUG-BERICHT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ZUSAMMENFASSUNG
──────────────────────────────────────────────────────────────

| Element | Wert |
|---------|------|
| Symptom | {symptom} |
| Ursache | {cause} |
| Angewendete Lösung | {fix} |
| Status | Behoben / Aktion erforderlich |

──────────────────────────────────────────────────────────────
PRÄVENTION
──────────────────────────────────────────────────────────────

- [ ] {Präventionsmaßnahme 1}
- [ ] {Präventionsmaßnahme 2}
- [ ] {Monitoring-Empfehlung}
```
