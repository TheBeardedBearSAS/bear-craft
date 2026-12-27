---
description: Audit Ansible security posture
argument-hint: [scope]
---

# Auditoría de Seguridad Ansible

Eres un especialista en seguridad Ansible. Debes realizar una auditoría de seguridad exhaustiva del proyecto Ansible.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Alcance: vault, ssh, become, secrets, lint, full (por defecto: full)

Ejemplo: `/bear-ansible:security-audit scope:full`

## Plan Mode

> **El modo plan es condicional.** Se activa automáticamente cuando el alcance es "full" para presentar el plan de auditoría antes de proceder.

## MISSION

### Paso 1: Definición del Alcance

```
══════════════════════════════════════════════════════════════
AUDITORÍA DE SEGURIDAD ANSIBLE
══════════════════════════════════════════════════════════════

Alcance: {vault, ssh, become, secrets, lint, full}

──────────────────────────────────────────────────────────────
ALCANCE DE LA AUDITORÍA
──────────────────────────────────────────────────────────────

| Categoría | Incluida | Peso |
|-----------|----------|------|
| Vault | {si/no} | 25% |
| SSH | {si/no} | 20% |
| Escalada de Privilegios | {si/no} | 20% |
| Gestión de Secrets | {si/no} | 20% |
| Lint de Seguridad | {si/no} | 15% |
```

### Paso 2: Auditoría de Vault

```
──────────────────────────────────────────────────────────────
ANÁLISIS DE VAULT
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|--------------|--------|---------|
| Archivos Vault cifrados | {si/no/parcial} | {archivos encontrados} |
| Estrategia de Vault ID | {único/multiple/ninguno} | {vault-ids} |
| Gestión de contraseñas | {archivo/env/prompt} | {método} |
| Archivo de contraseña en .gitignore | {si/no} | {ruta} |
| Secrets en texto plano en vars | {cantidad} | {archivos} |
| Programación de rekey de ansible-vault | {si/no} | {frecuencia} |
```

Escanear secrets no cifrados, verificar el cifrado de vault en archivos esperados y verificar la configuración de vault en ansible.cfg.

### Paso 3: Auditoría SSH

```
──────────────────────────────────────────────────────────────
SEGURIDAD SSH
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|--------------|--------|---------|
| Tipo de clave SSH | {ed25519/rsa/dsa} | {recomendación} |
| Verificación de claves de host | {habilitada/deshabilitada} | {configuración ansible.cfg} |
| ControlMaster | {habilitado/deshabilitado} | {configuración de multiplexación} |
| Pipelining | {habilitado/deshabilitado} | {configuración ansible.cfg} |
| SSH agent forwarding | {habilitado/deshabilitado} | {evaluación de riesgo} |
| ansible_ssh_common_args | {establecido/no establecido} | {valor} |
```

### Paso 4: Auditoría de Escalada de Privilegios

```
──────────────────────────────────────────────────────────────
ESCALADA DE PRIVILEGIOS
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|--------------|--------|---------|
| Patrón de uso de become | {play/tarea/ambos} | {alcance} |
| become_method | {sudo/su/otro} | {método} |
| Alcance de become_user | {root/especifico} | {usuarios} |
| NOPASSWD en sudoers | {si/no} | {nivel de riesgo} |
| become a nivel de tarea | {cantidad} | {tareas con become: true} |
| Mínimo privilegio | {si/no} | {tareas con exceso de privilegios} |
```

Escanear become a nivel de play (alcance amplio) e identificar tareas que podrían ejecutarse sin root.

### Paso 5: Auditoría de Gestión de Secrets

```
──────────────────────────────────────────────────────────────
GESTIÓN DE SECRETS
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|--------------|--------|---------|
| Integración de secrets externos | {si/no} | {herramienta: HashiCorp Vault, AWS SM} |
| Uso de no_log | {adecuado/faltante} | {tareas que exponen secrets} |
| Nomenclatura de variables sensibles | {consistente/inconsistente} | {convención} |
| Cobertura de .gitignore | {completa/parcial} | {patrones faltantes} |
| Almacenamiento de secrets en CI | {seguro/expuesto} | {método} |
| Rotación de secrets | {automatizada/manual/ninguna} | {política} |
```

Encontrar tareas que puedan filtrar secrets sin `no_log` y verificar secrets hardcodeados fuera de archivos vault. Con ansible-core 2.22+, los secretos conocidos se enmascaran como `$REDACTED$` en la salida y las opciones `no_log` ya no muestran `VALUE_SPECIFIED_IN_NO_LOG_PARAMETER`: adaptar cualquier verificación basada en ese placeholder.

### Paso 6: Auditoría de Lint de Seguridad

```
──────────────────────────────────────────────────────────────
LINT DE SEGURIDAD
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|--------------|--------|---------|
| Perfil safety de ansible-lint | {habilitado/deshabilitado} | {nivel de perfil} |
| Uso de FQCN | {completo/parcial} | {% cumplimiento} |
| Uso excesivo de shell/command | {cantidad} | {tareas usando shell} |
| changed_when en command | {establecido/faltante} | {tareas sin el} |
| Fijación de paquetes | {si/no} | {paquetes sin fijar} |
| Permisos de archivos | {explícitos/por defecto} | {tareas sin mode} |
```

Ejecutar `ansible-lint --profile safety` y verificar tareas shell/command sin `changed_when`.

### Paso 7: Informe Final

```
══════════════════════════════════════════════════════════════
INFORME DE AUDITORÍA DE SEGURIDAD
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
PUNTUACIÓN
──────────────────────────────────────────────────────────────

| Categoría | Puntuación | Estado |
|-----------|-----------|--------|
| Vault | {x}/100 | {aprobado/advertencia/fallo} |
| SSH | {x}/100 | {aprobado/advertencia/fallo} |
| Escalada de Privilegios | {x}/100 | {aprobado/advertencia/fallo} |
| Gestión de Secrets | {x}/100 | {aprobado/advertencia/fallo} |
| Lint de Seguridad | {x}/100 | {aprobado/advertencia/fallo} |
| **General** | **{x}/100** | **{estado}** |

──────────────────────────────────────────────────────────────
HALLAZGOS CRÍTICOS
──────────────────────────────────────────────────────────────

1. [ ] {hallazgo crítico 1}
2. [ ] {hallazgo crítico 2}

──────────────────────────────────────────────────────────────
RECOMENDACIONES
──────────────────────────────────────────────────────────────

Prioridad 1 (Inmediata):
- [ ] {recomendación}

Prioridad 2 (Este sprint):
- [ ] {recomendación}

Prioridad 3 (Próximo trimestre):
- [ ] {recomendación}
```
