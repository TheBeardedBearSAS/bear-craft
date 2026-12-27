---
description: Bootstrapear una nueva compañía Paperclip (onboarding + primer agente)
argument-hint: [nombre-compañía]
---

# Bootstrapear Nueva Compañía Paperclip

## Argumentos

1. `company-name` (requerido) — nombre corto y descriptivo (ej. "Acme Labs")

## MISIÓN

Guiar a un operador a través del onboarding: instalar, crear la instancia, bootstrapear la cuenta de operador inicial, crear la compañía vía la UI, y ejecutar el primer agente con el adaptador `claude-local`.

> El CLI `paperclipai` (verificado en su código fuente en v2026.1221.0) sí expone `paperclipai company create --payload-json <json>` (payload JSON CreateCompany), además de `paperclipai company import` y el dashboard. No inventar otros flags — abrir `paperclipai company --help` y seguir lo que aparece allí.

## Procedimiento

### 1. Precondiciones

- [ ] Node.js 24.11+ y pnpm 9.15+ instalados
- [ ] PostgreSQL alcanzable **O** aceptar el Postgres embebido para dev local
- [ ] Puerto 3100 disponible (o establecer `PORT`)

### 2. Instalar y onboard

Ruta más rápida:

```bash
npx paperclipai onboard --yes
```

O desde un checkout:

```bash
git clone https://github.com/paperclipai/paperclip.git
cd paperclip
pnpm install
pnpm dev
```

El dashboard por defecto es `http://localhost:3100` (o el `PORT` que hayas establecido).

### 3. Verificación diagnóstica

```bash
paperclipai doctor
# o, para intentar auto-reparaciones:
paperclipai doctor --repair --yes
```

Corregir cualquier cosa reportada como fallo duro antes de proceder.

### 4. Bootstrapear el primer operador (CEO)

Hay dos rutas disponibles según el contexto de despliegue:

**A — Reclamación en el navegador (instancia privada / auto-alojada no reclamada):** Si la instancia aún no ha sido reclamada, navegar a `http://localhost:3100` en un navegador. Debería aparecer una pantalla de primera ejecución que permite configurar la cuenta de administrador inicial directamente. Usar esta ruta cuando la instancia acaba de desplegarse y no tiene operador existente.

**B — Bootstrap CLI (solo modo `authenticated`):** generar la URL de invitación del primer CEO:

```bash
paperclipai auth bootstrap-ceo
```

> **¿Qué ruta aplica?** Si el dashboard redirige a una página de reclamación/configuración en la primera carga, usar la ruta A. Si muestra un formulario de inicio de sesión, usar la ruta B (o la instancia ya tiene un operador). Consultar `docs.paperclip.ing` para el comportamiento exacto de tu versión.

El comando muestra una URL de invitación (72 h por defecto) para crear la primera cuenta CEO; no crea la cuenta por sí mismo. Compartirla solo por un canal seguro.

### 5. Crear la compañía

Además de `paperclipai company create --payload-json <json>`, hay dos rutas soportadas:

**A — Dashboard (recomendado para usuarios nuevos):**
- Ingresar en `http://localhost:3100` con el operador bootstrap
- **Companies → New** → establecer el nombre "$1" y un slug de URL

**B — Importar desde un paquete preparado:**
```bash
paperclipai company import --target new --new-company-name "$1" path/to/company.pcpkg
```

De cualquier manera, anotar el `companyId` devuelto.

### 6. Listar compañías para confirmar

```bash
paperclipai company list
paperclipai company get <companyId>
```

### 7. Verificar disponibilidad de adaptador

Paperclip envía con tipos de adaptador built-in (`BUILTIN_ADAPTER_TYPES` en v2026.1221.0):
`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`.

Se registran a sí mismos en el registro de adaptadores del servidor al arranque. Usar el dashboard (o las rutas `/api/companies/:companyId/adapters/:type/...`) para confirmar que el que quieres está presente y respondiendo.

### 8. Contratar el primer agente

Paperclip **no** contrata agentes desde un archivo YAML vía CLI (en v2026.1221.0 el CLI recibe un payload JSON: `paperclipai agent hire --payload-json '<json>'` crea una solicitud de contratación, `paperclipai agent create --payload-json '<json>'` crea un agente). Contratar un agente:

- **Vía el dashboard**: **Agents → Hire** con adaptador `claude_local`, elegir un modelo, establecer un presupuesto, asignar un goal.
- **Vía la API HTTP**: `POST /api/companies/:companyId/agents` (autenticado). Campos: `adapterType`, config específico del adaptador, metadatos del agente. Ver `server/src/routes/agents.ts` para la forma autoritativa.

Después de contratar, inspeccionarlo:

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
```

### 9. Inbox de aprobaciones

Probar las aprobaciones:

```bash
paperclipai approval list -C <companyId>
# cuando una solicitud está pendiente:
paperclipai approval approve <approvalId>
# o rechazar / solicitar-revisión / comentar
paperclipai approval reject <approvalId> --decision-note "<razón corta>"
```

### 10. Opcional — instalar un plugin

```bash
paperclipai plugin list
paperclipai plugin examples     # ver ejemplos scaffoldeados
paperclipai plugin install <paquete>
paperclipai plugin inspect <pluginKey>
paperclipai plugin enable <pluginKey>
```

### 11. Actividad y auditoría

```bash
paperclipai activity list -C <companyId>
# filtrar por compañía, rango de fecha, etc.
```

### 12. Documentar localmente

Crear un directorio `.paperclip/` local del repo con notas de operador no-secretas:

```
.paperclip/
├── README.md           # quién ingresa, cómo se contrató el primer agente
└── runbook.md          # Emergency STOP, plugin-disable, procedimientos de exportación
```

Commitear. **Nunca commitear secretos, `.env`, o el `BETTER_AUTH_SECRET`.**

## Checklist post-setup

- [ ] Dashboard alcanzable y operador CEO puede ingresar
- [ ] `paperclipai doctor` completamente verde
- [ ] Compañía visible en `paperclipai company list`
- [ ] Adaptador objetivo (`claude_local` o similar) registrado y respondiendo
- [ ] Primer agente contratado y produciendo actividad
- [ ] Flujo de aprobaciones testeado end-to-end
- [ ] `.paperclip/` commiteado sin secretos

## Output

Reporte: ID de compañía, adaptador(es) disponibles, ID del primer agente, URL del dashboard, y los comandos CLI exactos que funcionaron. Link a https://docs.paperclip.ing/foundation/quickstart para seguimientos.
