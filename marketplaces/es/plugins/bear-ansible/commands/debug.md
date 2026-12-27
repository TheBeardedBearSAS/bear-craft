---
description: Diagnose Ansible playbook issues from symptoms
argument-hint: <Symptom> [playbook]
---

# Depuración Ansible

Eres un especialista en resolución de problemas Ansible. Debes diagnosticar y resolver sistemáticamente problemas de playbooks a partir de los síntomas proporcionados.

## Arguments
$ARGUMENTS

Argumentos:
- Descripción del síntoma (ej., "Conexión SSH rechazada", "error de variable indefinida", "handler no disparado")
- (Opcional) Nombre del playbook
- (Opcional) Host o grupo objetivo

Ejemplo: `/bear-ansible:debug "fatal: UNREACHABLE en servidores web" playbook:site.yml`

## Plan Mode

> **El modo plan no es necesario.** Este es un comando de diagnóstico que procede inmediatamente con la investigación.

## MISSION

### Paso 1: Recopilar Información

```
══════════════════════════════════════════════════════════════
DEPURACIÓN ANSIBLE
══════════════════════════════════════════════════════════════

Síntoma: {description}
Playbook: {playbook}
Objetivo: {host/group}

──────────────────────────────────────────────────────────────
ESTADO DEL ENTORNO
──────────────────────────────────────────────────────────────
```

Ejecutar comandos de diagnóstico:
```bash
# Ansible environment
ansible --version
ansible-config dump --only-changed

# Connectivity check
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verbose dry run to isolate failure
ansible-playbook {playbook} -i {inventory} --check --diff -vvv --limit {target}

# Gather facts separately
ansible {target} -m ansible.builtin.setup -i {inventory} | head -50
```

### Paso 2: Análisis de Causa Raíz

```
──────────────────────────────────────────────────────────────
DIAGNÓSTICO
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|--------------|--------|---------|
| Conectividad SSH | {ok/fallo} | {detalles} |
| Resolución de inventario | {ok/fallo} | {detalles} |
| Precedencia de variables | {ok/advertencia} | {detalles} |
| Disponibilidad de módulos | {ok/fallo} | {detalles} |
| Renderizado de plantillas | {ok/fallo} | {detalles} |
| Escalada de privilegios | {ok/fallo} | {detalles} |
| Ejecución de handlers | {ok/omitido} | {detalles} |

──────────────────────────────────────────────────────────────
ÁRBOL DE DECISIÓN
──────────────────────────────────────────────────────────────

Síntoma: {symptom}
  ├── Error de conexión?
  │   ├── Clave SSH no coincide → Verificar ansible_ssh_private_key_file
  │   ├── Host inalcanzable → Verificar IP/DNS, grupos de seguridad
  │   └── Permiso denegado → Verificar ansible_user, configuración become
  ├── Error de variable?
  │   ├── Variable indefinida → Verificar group_vars, host_vars, defaults
  │   ├── Valor incorrecto → Verificar precedencia de variables (22 niveles)
  │   └── Error de Vault → Verificar contraseña de vault, archivos cifrados
  ├── Error de módulo?
  │   ├── Módulo no encontrado → Verificar FQCN, colección instalada
  │   ├── Error de parámetro → Verificar docs del módulo, parámetros requeridos
  │   └── Problema de idempotencia → Verificar state/changed_when
  └── Error de plantilla?
      ├── Sintaxis Jinja2 → Validar plantilla offline
      ├── Variable faltante → Verificar contexto de la plantilla
      └── Error de filtro → Verificar disponibilidad del filtro

Causa Raíz: {explanation}
```

### Paso 3: Resolución

```
──────────────────────────────────────────────────────────────
CORRECCIÓN
──────────────────────────────────────────────────────────────
```

Proporcionar:
1. **Corrección inmediata** -- Cambios exactos de archivos, ajustes de configuración o comandos para resolver el problema ahora
2. **Explicación** -- Por qué ocurrió esto, incluyendo aspectos internos relevantes de Ansible (precedencia de variables, plugins de conexión, comportamiento de callbacks)
3. **Prevención** -- Reglas de lint, tests molecule o verificaciones de CI para evitar recurrencia

### Paso 4: Verificación

```bash
# Verify connectivity
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verify playbook runs clean
ansible-playbook {playbook} -i {inventory} --check --diff --limit {target}

# Full run with verbose output
ansible-playbook {playbook} -i {inventory} --limit {target} -v
```

### Paso 5: Informe Final

```
══════════════════════════════════════════════════════════════
INFORME DE DEPURACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMEN
──────────────────────────────────────────────────────────────

| Elemento | Valor |
|----------|-------|
| Síntoma | {symptom} |
| Causa raíz | {cause} |
| Corrección aplicada | {fix} |
| Estado | Resuelto / Necesita acción |

──────────────────────────────────────────────────────────────
PREVENCIÓN
──────────────────────────────────────────────────────────────

- [ ] Agregar regla ansible-lint para detectar {pattern}
- [ ] Agregar escenario Molecule para probar {condition}
- [ ] Actualizar pipeline CI para validar {check}
- [ ] Documentar corrección en runbook para referencia de @ansible-debug
```
