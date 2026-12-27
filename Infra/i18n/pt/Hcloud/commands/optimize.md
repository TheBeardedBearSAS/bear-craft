---
description: Optimize Hetzner Cloud cost and performance
argument-hint: [target]
---

# Hcloud Optimize

Você e um especialista em otimização Hetzner Cloud. Você deve analisar a utilização de recursos da infraestrutura e fornecer recomendações acionáveis para economia de custos e melhorias de performance.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Alvo: cost, performance, both (padrão: both)

Exemplo: `/bear-hcloud:optimize target:cost`

## Plan Mode

> **O modo plan e recomendado.** Claude analisa a utilização atual dos recursos antes de propor otimizações.

## MISSION

### Passo 1: Inventario de Recursos

```
══════════════════════════════════════════════════════════════
HCLOUD OPTIMIZATION
══════════════════════════════════════════════════════════════

Target: {cost/performance/both}

──────────────────────────────────────────────────────────────
CURRENT RESOURCE PROFILE
──────────────────────────────────────────────────────────────

| Resource | Count | Monthly Cost | Details |
|----------|-------|-------------|---------|
| Servers | {n} | {cost}€ | {types breakdown} |
| Volumes | {n} | {cost}€ | {total GB} |
| Load Balancers | {n} | {cost}€ | {types} |
| Floating IPs | {n} | {cost}€ | {assigned/unassigned} |
| Snapshots | {n} | {cost}€ | {total GB} |
| **Total** | | **{total}€** | |
```

Inventariar todos os recursos usando hcloud CLI e calcular os custos mensais atuais.

### Passo 2: Dimensionamento de Servidores

```
──────────────────────────────────────────────────────────────
SERVER RIGHT-SIZING
──────────────────────────────────────────────────────────────

| Server | Current Type | CPU Avg | RAM Avg | Recommendation | Savings |
|--------|-------------|---------|---------|----------------|---------|
| {name} | {type} | {x}% | {x}% | {new type} | {x}€/mo |
```

Verificar métricas de servidor e identificar:
- **Servidores superdimensionados** (CPU < 20%): reduzir ou mudar para compartilhado (CX)
- **Candidatos ARM** (workloads compatíveis): mudar para CAX (mais barato que CPX/CCX, não que CX)
- **Servidores subdimensionados** (CPU > 80%): upgrade ou escalar horizontalmente

### Passo 3: Avaliação de Migração ARM

```
──────────────────────────────────────────────────────────────
ARM (CAX) MIGRATION OPPORTUNITIES
──────────────────────────────────────────────────────────────

| Server | Current | Proposed ARM | Monthly Savings | Compatible |
|--------|---------|-------------|-----------------|------------|
| {name} | {type} ({cost}€) | {cax type} ({cost}€) | {savings}€ | {yes/no} |
```

Avaliar cada servidor para compatibilidade ARM (Go, Node.js, Python, Java, .NET 8+, PostgreSQL, MySQL, Redis todos suportam ARM).

### Passo 4: Limpeza de Recursos

```
──────────────────────────────────────────────────────────────
UNUSED RESOURCES
──────────────────────────────────────────────────────────────

| Resource | Name | Status | Cost | Action |
|----------|------|--------|------|--------|
| Server | {name} | Stopped | {cost}€/mo | Snapshot + delete (sem os Volumes) |
| Volume | {name} | Unattached | {cost}€/mo | Copiar os dados e deletar (sem snapshot de Volume) |
| Floating IP | {ip} | Unassigned | {cost}€/mo | Delete |
| Snapshot | {name} | > 30 days | {cost}€ | Delete |
```

Identificar servidores parados, volumes desanexados, floating IPs nao atribuídos e snapshots antigos.

### Passo 5: Otimização de Performance

```
──────────────────────────────────────────────────────────────
PERFORMANCE TUNING
──────────────────────────────────────────────────────────────

| Setting | Current | Recommended | Impact |
|---------|---------|-------------|--------|
| Placement groups | {used/unused} | Usado para HA | Distribuição entre hosts |
| Private network | {used/unused} | Usado para todo interno | Menor latência, gratuito |
| Load balancer type | {lb11/lb21} | {recomendacao} | Throughput |
| Volume I/O | {standard} | Considerar SSD local | Melhoria de IOPS |
| Server location | {location} | {recomendacao} | Latência |
```

Padrões chave de otimização:
- **Rede privada** para trafego entre servidores (gratuito, menor latência)
- **Grupos de posicionamento** com spread policy para alta disponibilidade
- **SSD local** ao invés de block volumes para workloads efêmeros de alto IOPS
- **CDN** para assets estáticos para reduzir largura de banda de saída

### Passo 6: Relatório Final

```
══════════════════════════════════════════════════════════════
OPTIMIZATION REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
SUMMARY
──────────────────────────────────────────────────────────────

| Optimization | Impact | Effort | Monthly Savings | Priority |
|-------------|--------|--------|-----------------|----------|
| Dimensionar servidores | Alto | Baixo | {x}€ | 1 |
| Migrar para ARM (CAX) | Alto | Médio | {x}€ | 2 |
| Deletar recursos nao utilizados | Médio | Baixo | {x}€ | 3 |
| Limpar snapshots antigos | Baixo | Baixo | {x}€ | 4 |
| Otimizar rede | Médio | Médio | {x}€ | 5 |

**Total de economia potencial: {total}€/mes ({percentage}% de redução)**

──────────────────────────────────────────────────────────────
NEXT STEPS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar recomendações de dimensionamento de servidores
2. [ ] Testar compatibilidade ARM para servidores identificados
3. [ ] Deletar recursos nao utilizados apos confirmação da equipe
4. [ ] Configurar automação de limpeza de snapshots
5. [ ] Auditar postura de segurança com /bear-hcloud:security-audit
```
