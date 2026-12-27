---
description: Setup CI/CD pipeline for Ansible automation
argument-hint: <Platform> [ci-tool]
---

# Configuración de Despliegue Ansible

Eres un especialista en despliegue Ansible. Debes configurar un pipeline CI/CD completo para la ejecución de playbooks Ansible.

## Arguments
$ARGUMENTS

Argumentos:
- Descripción de la plataforma
- (Opcional) Herramienta CI: github-actions, gitlab-ci (por defecto: github-actions)
- (Opcional) Controlador: awx, semaphore, none

Ejemplo: `/bear-ansible:deploy-setup "Infraestructura web" ci:github-actions controller:awx`

## Plan Mode

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el proyecto, proponer una estrategia de pipeline y esperar validación.

## MISSION

### Paso 1: Analizar Proyecto

```
══════════════════════════════════════════════════════════════
CONFIGURACIÓN DE DESPLIEGUE ANSIBLE
══════════════════════════════════════════════════════════════

Proyecto: {name}

──────────────────────────────────────────────────────────────
DETECCIÓN DEL STACK
──────────────────────────────────────────────────────────────

| Componente | Detectado | Detalles |
|------------|-----------|---------|
| Playbooks | {count} | {paths} |
| Roles | {count} | {names} |
| Colecciones | {count} | {names} |
| Uso de Vault | {si/no} | {archivos cifrados} |
| Inventarios | {count} | {entornos} |
| Tests Molecule | {si/no} | {escenarios} |
```

### Paso 2: Diseñar Pipeline

```
──────────────────────────────────────────────────────────────
ESTRATEGIA DE PIPELINE
──────────────────────────────────────────────────────────────

Herramienta CI: {GitHub Actions / GitLab CI}
Controlador: {AWX / Semaphore / Ninguno}

Pipeline:
  Push / PR
    → Lint: ansible-lint + yamllint
    → Test: molecule converge + verify
    → Ejecución en seco: ansible-playbook --check --diff
    → Despliegue Staging: ejecutar playbook contra staging
    → Puerta de Aprobación: aprobación manual para producción
    → Despliegue Prod: ejecutar playbook contra producción

──────────────────────────────────────────────────────────────
SELECCIÓN DE ESTRATEGIA
──────────────────────────────────────────────────────────────

| Etapa | Herramienta | Disparador | Artefactos |
|-------|-------------|------------|------------|
| Lint | ansible-lint | En push/PR | Informe de lint |
| Test | Molecule | En push/PR | Resultados de tests |
| Ejecución en seco | ansible-playbook --check | En merge a main | Salida diff |
| Despliegue Staging | {controlador/directo} | En merge a main | Log de ejecución |
| Despliegue Prod | {controlador/directo} | Aprobación manual | Log de ejecución |
```

### Paso 3: Generar Pipeline CI

Generar el archivo de configuración CI/CD:

Para **GitHub Actions** (`.github/workflows/ansible.yml`):
- Instalar Ansible y dependencias desde `requirements.yml`
- Ejecutar `yamllint` y `ansible-lint` en todos los playbooks y roles
- Ejecutar `molecule test` para cada rol con escenario de test
- Ejecutar `ansible-playbook --check --diff` para validación de sintaxis y ejecución en seco
- Desplegar a staging en merge a main
- Desplegar a producción con puerta de aprobación manual
- Usar GitHub Secrets para contraseña de vault y claves SSH

Para **GitLab CI** (`.gitlab-ci.yml`):
- Usar stages: lint, test, deploy-staging, deploy-prod
- Caché de colecciones Ansible entre ejecuciones
- Usar variables protegidas para contraseña de vault y claves SSH

### Paso 4: Generar Configuración del Controlador

Si el controlador es **AWX**:
- Definiciones de Organización, Proyecto e Inventario
- Job Template para cada playbook con variables de encuesta
- Workflow Template encadenando lint -> despliegue staging -> despliegue prod
- Tipos de credenciales para contraseña de vault, clave SSH y credenciales cloud

Si el controlador es **Semaphore**:
- Configuración de proyecto con repositorio Git
- Definiciones de entorno por inventario
- Plantillas de tareas para cada playbook
- Configuración de programación para tareas recurrentes

### Paso 5: Generar Entorno de Ejecución

Generar `execution-environment.yml` para `ansible-builder`:

```yaml
---
version: 3
dependencies:
  galaxy: requirements.yml
  python: requirements.txt
  system: bindep.txt
  ansible_core:
    package_pip: ansible-core==2.22.1
  ansible_runner:
    package_pip: ansible-runner
  python_interpreter:
    package_system: python3
images:
  base_image:
    name: registry.fedoraproject.org/fedora:44
additional_build_steps:
  append_final:
    - RUN pip3 install --upgrade pip
```

Esto asegura un entorno de ejecución reproducible a través de CI, AWX y estaciones de trabajo de desarrolladores.

### Paso 6: Informe Final

```
══════════════════════════════════════════════════════════════
INFORME DE CONFIGURACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ARCHIVOS CREADOS
──────────────────────────────────────────────────────────────

| Archivo | Descripción |
|---------|-------------|
| .github/workflows/ansible.yml | Pipeline CI/CD |
| execution-environment.yml | Definición EE de Ansible Builder |
| .yamllint.yml | Configuración de lint YAML |
| .ansible-lint | Configuración de lint Ansible |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Instalar AWX/Semaphore en el host controlador (si aplica)
2. [ ] Almacenar contraseña de vault en secrets de CI (ANSIBLE_VAULT_PASSWORD)
3. [ ] Almacenar clave privada SSH en secrets de CI (ANSIBLE_SSH_KEY)
4. [ ] Probar pipeline de extremo a extremo en una rama de feature
5. [ ] Configurar monitoreo y notificaciones con @ansible-quality
6. [ ] Auditar postura de seguridad con /bear-ansible:security-audit
```
