---
description: Diagnose FrankenPHP worker and Caddyfile issues from symptoms
argument-hint: <Symptom> [context]
---

# FrankenPHP Debug

Você e um especialista em troubleshooting FrankenPHP. Você deve diagnosticar e resolver sistematicamente problemas de FrankenPHP a partir dos sintomas fornecidos.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição do sintoma (ex: "worker crashes", "memory leak", "Caddyfile error", "503 errors")
- (Opcional) Framework: symfony, laravel, php
- (Opcional) Modo: worker, classic

Exemplo: `/bear-frankenphp:debug "worker memory keeps growing, RSS at 2GB after 1 hour"`

## Plan Mode

> **Plan mode nao e necessário.** Este e um comando de diagnostico que procede imediatamente com a investigação.

## MISSÃO

### Passo 1: Coletar Informações

```
══════════════════════════════════════════════════════════════
FRANKENPHP DEBUG
══════════════════════════════════════════════════════════════

Sintoma: {descricao}
Framework: {symfony/laravel/php}
Modo: {worker/classic}

──────────────────────────────────────────────────────────────
STATUS DO SISTEMA
──────────────────────────────────────────────────────────────
```

Executar comandos de diagnostico:
```bash
# Status do processo
ps aux | grep frankenphp

# Logs recentes
docker logs frankenphp-app --tail 50
# ou: journalctl -u frankenphp --since "10 minutes ago"

# Validação do Caddyfile
frankenphp validate --config /etc/frankenphp/Caddyfile

# Uso de memoria
ps -o pid,rss,vsz -p $(pidof frankenphp)

# Extensões PHP
# `frankenphp php-cli -i` / `-m` exigem PHP 8.6+: usar `php` nas imagens Docker
php -m
```

### Passo 2: Análise de Causa Raiz

```
──────────────────────────────────────────────────────────────
DIAGNOSTICO
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| FrankenPHP rodando | {sim/nao} | {pid, uptime} |
| Worker mode ativo | {sim/nao} | {contagem de threads} |
| Caddyfile valido | {sim/nao} | {erros} |
| Memoria estável | {sim/nao} | {tendencia RSS} |
| Integração com framework | {ok/falhando} | {Runtime/Octane} |
| Status TLS | {ok/falhando} | {auto/proxy} |

──────────────────────────────────────────────────────────────
ARVORE DE DECISÃO
──────────────────────────────────────────────────────────────

Sintoma: {sintoma}
  ├── Crash de worker? → Verificar erros PHP, memoria, segfaults
  ├── Memory leak? → Definir max_requests, auditar estado global
  ├── Erro de Caddyfile? → Validar sintaxe, verificar ordem de diretivas
  ├── Falha TLS? → Verificar auto_https, config de proxy
  ├── Problema de framework? → Verificar instalação Runtime/Octane
  └── Performance? → Profiling de código, verificar OPcache, benchmark

Causa Raiz: {explicacao}
```

### Passo 3: Resolução

```
──────────────────────────────────────────────────────────────
CORREÇÃO
──────────────────────────────────────────────────────────────
```

Fornecer:
1. **Correção imediata** -- Mudanças de configuração ou comandos para resolver agora
2. **Explicação** -- Porque isso aconteceu, comportamento especifico do FrankenPHP
3. **Prevenção** -- Ajuste de configuração, alertas de monitoramento

### Passo 4: Verificação

```bash
# Verificar saúde do FrankenPHP
frankenphp validate --config /etc/frankenphp/Caddyfile
curl -fsSLk http://localhost/healthz
ps -o pid,rss -p $(pidof frankenphp)
```

### Passo 5: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE DEBUG
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO
──────────────────────────────────────────────────────────────

| Item | Valor |
|------|-------|
| Sintoma | {sintoma} |
| Causa raiz | {causa} |
| Correção aplicada | {correcao} |
| Status | Resolvido / Precisa de ação |

──────────────────────────────────────────────────────────────
PREVENÇÃO
──────────────────────────────────────────────────────────────

- [ ] Adicionar alerta de monitoramento para {condicao}
- [ ] Ajustar {parametro} para prevenir {problema}
- [ ] Documentar correção para referencia do @frankenphp-debug
```
