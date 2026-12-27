---
description: Diagnose Hetzner Cloud infrastructure issues from symptoms
argument-hint: <Symptom> [resource]
---

# Hcloud Debug

> ⚠️ **`datacenter` removido (2026-07-01)**: substituído por `location`; os endpoints `datacenter` retornam HTTP 410 desde 2026-10-01. Usar `location = "fsn1"` em vez de `datacenter`. Provider Terraform da Hetzner Cloud >= 1.70.2. Fonte: https://docs.hetzner.cloud/changelog e https://github.com/hetznercloud/terraform-provider-hcloud/releases

Você e um especialista em troubleshooting Hetzner Cloud. Você deve diagnosticar e resolver sistematicamente problemas de infraestrutura a partir dos sintomas fornecidos.

## Arguments
$ARGUMENTS

Argumentos:
- Descrição do sintoma (ex: "servidor inacessível", "health check do load balancer falhando", "volume nao montando")
- (Opcional) Nome ou tipo do recurso
- (Opcional) Location ou localização

Exemplo: `/bear-hcloud:debug "Conexao SSH recusada no web-01" resource:server`

## Plan Mode

> **O modo plan nao e necessário.** Este e um comando diagnostico que prossegue imediatamente com a investigação.

## MISSION

### Passo 1: Coletar Informações

```
══════════════════════════════════════════════════════════════
HCLOUD DEBUG
══════════════════════════════════════════════════════════════

Symptom: {description}
Resource: {resource}
Location: {location}

──────────────────────────────────────────────────────────────
ENVIRONMENT STATUS
──────────────────────────────────────────────────────────────
```

Executar comandos diagnósticos:
```bash
# Server status
hcloud server describe {resource}
hcloud api "/servers/$(hcloud server describe {resource} -o json | jq -r '.id')/actions"

# Network status
hcloud server describe {resource} -o json | jq '.private_net'
hcloud network list

# Firewall status
hcloud firewall list
hcloud server describe {resource} -o json | jq '.public_net.firewalls'

# Volume status
hcloud volume list -o columns=name,size,server,location | grep -w {resource}

# Load balancer status (if applicable)
hcloud load-balancer list
```

### Passo 2: Análise de Causa Raiz

```
──────────────────────────────────────────────────────────────
DIAGNOSIS
──────────────────────────────────────────────────────────────

| Check | Status | Details |
|-------|--------|---------|
| Server status | {running/off/rebuilding} | {details} |
| Public IP | {assigned/missing} | {ip address} |
| Firewall rules | {ok/blocking} | {details} |
| Private network | {attached/detached} | {details} |
| Volume mount | {ok/fail} | {details} |
| Cloud-init | {complete/running/failed} | {details} |
| SSH key | {deployed/missing} | {details} |

──────────────────────────────────────────────────────────────
DECISION TREE
──────────────────────────────────────────────────────────────

Symptom: {symptom}
  ├── Problema no servidor?
  │   ├── Nao esta executando → Verificar hcloud server describe, ligar
  │   ├── Travado em rebuilding → Aguardar ou contatar suporte
  │   └── Cloud-init falhou → Habilitar rescue, verificar logs
  ├── Problema de rede?
  │   ├── Sem IP público → Verificar atribuição de primary IP
  │   ├── Firewall bloqueando → Revisar regras com hcloud firewall describe
  │   └── Rede privada → Verificar anexacao e sub-rede
  ├── Problema de volume?
  │   ├── Nao anexado → hcloud volume attach
  │   ├── Falha de montagem → Verificar filesystem, /dev/disk/by-id/
  │   └── Localização errada → Volume deve estar no mesmo location
  └── Problema de load balancer?
      ├── Health check falhando → Verificar porta, caminho, códigos de status
      ├── Sem targets → Verificar label selector
      └── Erro TLS → Verificar certificado

Root Cause: {explanation}
```

### Passo 3: Resolução

```
──────────────────────────────────────────────────────────────
FIX
──────────────────────────────────────────────────────────────
```

Fornecer:
1. **Correção imediata** -- Comandos hcloud exatos ou alterações de configuração para resolver o problema agora
2. **Explicação** -- Por que isso aconteceu, incluindo especificidades do Hetzner Cloud
3. **Prevenção** -- Regras de firewall, scripts cloud-init ou monitoramento para evitar recorrência

### Passo 4: Verificação

```bash
# Verify server is running
hcloud server describe {resource}

# Verify connectivity
ssh root@{server-ip} echo "OK"

# Verify health checks (if LB)
hcloud load-balancer describe {lb-name} -o json | jq '.targets[].health_status'
```

### Passo 5: Relatório Final

```
══════════════════════════════════════════════════════════════
DEBUG REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
SUMMARY
──────────────────────────────────────────────────────────────

| Item | Value |
|------|-------|
| Symptom | {symptom} |
| Root cause | {cause} |
| Fix applied | {fix} |
| Status | Resolvido / Requer ação |

──────────────────────────────────────────────────────────────
PREVENTION
──────────────────────────────────────────────────────────────

- [ ] Adicionar monitoramento para {condicao}
- [ ] Atualizar cloud-init para prevenir {problema}
- [ ] Adicionar verificação CI para {validacao}
- [ ] Documentar correção no runbook para referencia @hcloud-debug
```
