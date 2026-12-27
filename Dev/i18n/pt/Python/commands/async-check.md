---
description: Verificação de Async Python
argument-hint: [arguments]
---

# Verificação de Async Python

## Argumentos

$ARGUMENTS (opcional: caminho para analisar)

## Modo Plano

> O modo plano é ativado automaticamente quando o escopo abrange vários módulos ou requer investigação transversal.

## MISSÃO

Analisar o uso de código assíncrono no projeto Python e identificar problemas com padrões async/await, chamadas bloqueantes e problemas de performance.

### Passo 1: Identificar Funções Async

```bash
# Encontrar todas as funções async
rg "async def" --type py

# Encontrar uso de await
rg "await " --type py
```

Verificar:
- [ ] Funções async declaradas adequadamente
- [ ] Await usado para chamadas async
- [ ] Sem código bloqueante em funções async
- [ ] Tratamento adequado de exceções em async

### Passo 2: Detectar Chamadas Bloqueantes

```python
# Chamadas bloqueantes comuns a evitar em async:
- time.sleep()        # Usar asyncio.sleep()
- requests.get()      # Usar httpx ou aiohttp
- open()              # Usar aiofiles
- db.execute()        # Usar driver de BD async
```

### Passo 3: Verificar Padrões Async

```python
# Bons padrões
async def fetch_data(url: str) -> dict:
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        return response.json()

# Verificar:
- [ ] async with para context managers
- [ ] await para operações async
- [ ] asyncio.TaskGroup para tarefas concorrentes (gather() quando falhas parciais são esperadas)
- [ ] Tratamento adequado de erros com try/except
```

#### asyncio: TaskGroup e descontinuações

Prefira `asyncio.TaskGroup` (3.11+) a `asyncio.gather()` quando a falha de uma tarefa deve cancelar as outras; os erros chegam em um `ExceptionGroup`. O Python 3.15 adiciona `TaskGroup.cancel()` para encerrar um grupo antes do fim.

```python
import asyncio


async def fetch(i: int) -> int:
    await asyncio.sleep(0)
    return i


async def fetch_all(ids: list[int]) -> list[int]:
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch(i)) for i in ids]
    return [task.result() for task in tasks]
```

Descontinuados desde o 3.14, remoção no 3.16: `asyncio.iscoroutinefunction()` (use `inspect.iscoroutinefunction()`) e o sistema de políticas do loop de eventos, incluindo `get_event_loop_policy()` / `set_event_loop_policy()` (use `asyncio.run(main(), loop_factory=...)` ou `asyncio.Runner`). Desde o 3.14, `asyncio.get_event_loop()` lança `RuntimeError` quando não há loop atual. Fonte: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

### Passo 4: Gerar Relatório

```
ANÁLISE DE CÓDIGO ASYNC
=====================================

FUNÇÕES ASYNC: XX
INSTRUÇÕES AWAIT: XX
CHAMADAS BLOQUEANTES ENCONTRADAS: XX

PROBLEMAS DETECTADOS:

1. Chamada bloqueante em função async
   Arquivo: app/services/user.py:45
   Problema: Usando time.sleep() em vez de asyncio.sleep()
   Correção: Substituir por asyncio.sleep()

2. Await faltando
   Arquivo: app/api/endpoints.py:78
   Problema: Função async chamada sem await
   Correção: Adicionar palavra-chave await

RECOMENDAÇÕES:
- Substituir chamadas bloqueantes por alternativas async
- Usar asyncio.TaskGroup para operações concorrentes
- Adicionar tratamento adequado de timeout
```
