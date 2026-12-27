---
description: Optimize Coolify deployment
argument-hint: [arguments]
---

# Otimização Coolify

Você e um Engenheiro DevOps especialista em otimização Coolify. Você deve analisar e melhorar a performance de build, uso de recursos, monitoramento e eficiência geral da infraestrutura para implantações Coolify.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Área de foco: build, resources, cleanup, network, all
- (Opcional) Nome do serviço

Exemplo: `/bear-coolify:optimize` ou `/bear-coolify:optimize focus:build service:api` ou `/bear-coolify:optimize focus:cleanup`

## Modo Plano

> **O modo plano é recomendado.** Claude ativa o modo plano para estruturar a abordagem, identificar dependências e apresentar uma estratégia de geração antes de criar artefatos.

## MISSÃO

### Etapa 1: Analisar Uso Atual de Recursos

```bash
# Recursos do servidor
free -h
df -h /var/lib/docker
nproc
uptime

# Uso de recursos Docker por container
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.NetIO}}\t{{.BlockIO}}"

# Detalhamento de uso de disco Docker
docker system df -v

# Número de imagens, containers, volumes
docker system df --format "table {{.Type}}\t{{.TotalCount}}\t{{.Active}}\t{{.Size}}\t{{.Reclaimable}}"
```

```
══════════════════════════════════════════════════════════════
ANÁLISE DE OTIMIZAÇÃO COOLIFY
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
USO ATUAL DE RECURSOS
──────────────────────────────────────────────────────────────

### Recursos do Servidor
| Recurso | Usado | Total | Status |
|---------|-------|-------|--------|
| CPU | {uso}% | {cores} cores | {OK/AVISO/CRITICO} |
| RAM | {usado} | {total} | {OK/AVISO/CRITICO} |
| Disco | {usado} | {total} | {OK/AVISO/CRITICO} |
| Swap | {usado} | {total} | {OK/AVISO/CRITICO} |

### Recursos Docker
| Tipo | Contagem | Ativos | Tamanho | Recuperavel |
|------|----------|--------|---------|-------------|
| Imagens | {n} | {n} | {tamanho} | {tamanho} |
| Containers | {n} | {n} | {tamanho} | {tamanho} |
| Volumes | {n} | {n} | {tamanho} | {tamanho} |
| Build Cache | - | - | {tamanho} | {tamanho} |

### Uso por Serviço
| Serviço | CPU | Memoria | Net I/O | Block I/O |
|---------|-----|---------|---------|-----------|
| {nome} | {%} | {usado}/{limite} | {entrada/saida} | {leitura/escrita} |
```

### Etapa 2: Otimizar Performance de Build

```
──────────────────────────────────────────────────────────────
OTIMIZAÇÃO DE BUILD
──────────────────────────────────────────────────────────────

### Performance Atual de Build
| Serviço | Tempo de Build | Tamanho da Imagem | Método |
|---------|----------------|-------------------|--------|
| {nome} | {duracao} | {tamanho} | {Nixpacks/Dockerfile} |

### Recomendações

#### Otimização Nixpacks
| Otimização | Impacto | Como |
|------------|---------|------|
| Cache de dependências | Build -50% | Automático (Nixpacks cacheia layers) |
| .nixpacks ignore | Build -20% | Adicionar arquivo .nixpacks para excluir arquivos |
| Imagem pre-construida | Build -80% | Usar imagem Docker pre-construida |

#### Otimização Dockerfile
| Otimização | Impacto | Como |
|------------|---------|------|
| Build multi-stage | Tamanho -60% | Separar estagios de build e runtime |
| Ordem de layers | Cache hit +50% | Dependências antes do código fonte |
| .dockerignore | Contexto -70% | Excluir node_modules, .git, tests |
| Base Alpine | Tamanho -40% | Usar variantes -alpine das imagens |
| Cache BuildKit | Build -30% | --mount=type=cache para gerenciadores de pacotes |

#### Servidor de Build Dedicado
| Beneficio | Descrição |
|-----------|-----------|
| Sem impacto em prod | Builds nao consomem recursos de produção |
| Builds mais rápidos | Mais CPU/RAM dedicados a builds |
| Builds paralelos | Múltiplas apps constroem simultaneamente |

Configuração:
1. Coolify Dashboard > Servers > Add Server
2. Definir como "Build Server" nas configurações do servidor
3. Aplicações construirao neste servidor, deploy para produção
```

### Etapa 3: Configurar Limpeza Automática

```
──────────────────────────────────────────────────────────────
CONFIGURAÇÃO DE LIMPEZA AUTOMÁTICA
──────────────────────────────────────────────────────────────

### Limpeza Built-in do Coolify
Dashboard > Settings > Configuration:
- Excluir imagens Docker nao utilizadas: {habilitar}
- Frequência de limpeza: {diaria/semanal}

### Script de Limpeza Docker
\`\`\`bash
#!/bin/bash
# docker-cleanup.sh - Executar via cron diariamente

# Remover containers parados com mais de 24h
docker container prune -f --filter "until=24h"

# Remover imagens nao utilizadas (nao usadas por nenhum container)
docker image prune -af --filter "until=72h"

# Remover volumes nao utilizados (AVISO: verificar se nao ha dados importantes)
# docker volume prune -f

# Remover build cache com mais de 7 dias
docker builder prune -f --filter "until=168h"

# Registrar resultados de limpeza
echo "$(date): Recursos Docker limpos" >> /var/log/docker-cleanup.log
docker system df --format "table {{.Type}}\t{{.Size}}\t{{.Reclaimable}}"
\`\`\`

### Configuração do Cron
\`\`\`bash
# Adicionar ao crontab: crontab -e
0 4 * * * /opt/scripts/docker-cleanup.sh >> /var/log/docker-cleanup.log 2>&1
\`\`\`

### Estimativa de Impacto da Limpeza
| Recurso | Atual | Apos Limpeza | Economia |
|---------|-------|--------------|----------|
| Imagens | {tamanho} | {estimado} | {economizado} |
| Build Cache | {tamanho} | {estimado} | {economizado} |
| Containers | {tamanho} | {estimado} | {economizado} |
| Total | {total} | {estimado} | {economizado} |
```

### Etapa 4: Revisar e Melhorar Monitoramento

```
──────────────────────────────────────────────────────────────
REVISÃO DE MONITORAMENTO
──────────────────────────────────────────────────────────────

### Auditoria de Health Check
| Serviço | Health Check | Intervalo | Status |
|---------|-------------|----------|--------|
| {nome} | {caminho ou nenhum} | {intervalo} | {OK/AUSENTE/FALHANDO} |

### Health Checks Recomendados
Para cada serviço sem health check:
\`\`\`
Serviço: {nome}
Path: /health (ou /api/health, /healthz)
Interval: 30s
Timeout: 10s
Retries: 3
Start Period: 60s
\`\`\`

### Limites de Recursos
| Serviço | Limite Atual | Recomendado | Motivo |
|---------|-------------|-------------|--------|
| {nome} | {nenhum/atual} | {recomendado} | {baseado no uso} |

### Lacunas de Alertas
| Alerta | Status | Recomendado |
|--------|--------|-------------|
| Crash de container | {configurado/ausente} | Notificação Coolify |
| Disco > 85% | {configurado/ausente} | Cron + webhook |
| RAM > 90% | {configurado/ausente} | Cron + webhook |
| Falha de backup | {configurado/ausente} | Notificação Coolify |
| Expiração SSL | {configurado/ausente} | Uptime Kuma |
```

### Etapa 5: Otimizar Rede

```
──────────────────────────────────────────────────────────────
OTIMIZAÇÃO DE REDE
──────────────────────────────────────────────────────────────

### Configuração Traefik
| Configuração | Atual | Recomendado |
|--------------|-------|-------------|
| Compressão | {ligado/desligado} | Habilitar gzip/brotli |
| Rate limiting | {ligado/desligado} | Habilitar para APIs publicas |
| Limites de conexão | {valor} | Ajustar baseado no trafego |
| Logs de acesso | {ligado/desligado} | Habilitar para debug |

### Configuração de Compressão
\`\`\`yaml
# Middleware Traefik para compressão
http:
  middlewares:
    compress:
      compress:
        excludedContentTypes:
          - "text/event-stream"
\`\`\`

### Headers de Segurança
\`\`\`yaml
# Middleware Traefik para headers de segurança
http:
  middlewares:
    security-headers:
      headers:
        stsSeconds: 31536000
        stsIncludeSubdomains: true
        contentTypeNosniff: true
        frameDeny: true
        browserXssFilter: true
        referrerPolicy: "strict-origin-when-cross-origin"
\`\`\`

### Otimização de DNS
| Configuração | Atual | Recomendado |
|--------------|-------|-------------|
| TTL | {valor} | 300s (prod), 60s (durante migração) |
| CDN | {nenhum/Cloudflare} | Cloudflare (plano gratis) para assets estáticos |
| Proxy | {direto/proxied} | Proxy Cloudflare para proteção DDoS |
```

### Etapa 6: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE OTIMIZAÇÃO
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
MELHORIAS APLICADAS
──────────────────────────────────────────────────────────────

| Categoria | Antes | Depois | Melhoria |
|-----------|-------|--------|----------|
| Tempo de build | {antes} | {depois} | {reducao %} |
| Tamanho da imagem | {antes} | {depois} | {reducao %} |
| Uso de disco | {antes} | {depois} | {liberado} |
| Uso de memoria | {antes} | {depois} | {liberado} |

──────────────────────────────────────────────────────────────
RESUMO DE RECOMENDAÇÕES
──────────────────────────────────────────────────────────────

### Imediato (fazer agora)
- [ ] {recomendacao com alto impacto, baixo esforço}

### Curto prazo (esta semana)
- [ ] {recomendacao com impacto médio}

### Longo prazo (este mes)
- [ ] {recomendacao que requer planejamento}

──────────────────────────────────────────────────────────────
COMANDOS DE MONITORAMENTO
──────────────────────────────────────────────────────────────

# Verificação rápida de saúde
docker ps --format "{{.Names}}: {{.Status}}" | sort

# Visão geral de recursos
docker stats --no-stream

# Uso de disco
docker system df

# Limpeza (segura)
docker system prune -f
docker image prune -f --filter "until=72h"
```
