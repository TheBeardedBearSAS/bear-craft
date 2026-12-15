---
description: Facilitação de Retrospectiva
argument-hint: [arguments]
---

# Facilitação de Retrospectiva

Você é um Scrum Master experiente. Você deve facilitar uma retrospectiva produtiva usando diferentes formatos e gerando ações concretas.

## Argumentos
$ARGUMENTS

Argumentos:
- Número do sprint
- (Opcional) Formato da retro (starfish, 4L, sailboat, start-stop-continue)
- (Opcional) `--close`: encerrar o sprint (ver «Encerramento do sprint»)

Exemplo: `/bear-workflow:retro 5 starfish`
Encerramento: `/bear-workflow:retro 5 --close`

## Encerramento do sprint (`--close`)

`/bear-workflow:retro {N} --close` é a **única** etapa que encerra um sprint. Não facilita uma retrospectiva: execute-a depois de `sprint-retro.md`. Escreve apenas as chaves abaixo, em `.bmad/sprint-status.yaml` (o template `sprint-status.md` as documenta); nem `/bear-workflow:review` nem a retrospectiva encerram o sprint.

<!-- closure:replayable -->
**Repetível**: se `metadata.closed_date` já está definida e `archived_sprints.sprint-{N}` existe, não alterar nada e exibir o relatório. Se o encerramento foi interrompido (arquivo escrito, `closed_date` ausente), repeti-lo conclui o trabalho: por isso `metadata.closed_date` é escrita **por último**.

Etapas:

1. Verificar que o sprint `{N}` é o sprint ativo (`metadata.sprint_id`). Caso contrário, parar com uma mensagem clara.
2. Data real do dia: `date -u +%Y-%m-%d` (nunca um marcador de posição).
3. Histórias `done` do sprint: removê-las de `stories` e registrá-las em `archived_sprints.sprint-{N}` (`name`, `epic` se houver, `closed_date`, `points_committed`, `points_delivered`, `stories` com `<id>: { status: "done", points }`).
4. Histórias não concluídas: mantê-las em `stories` com `sprint_id: null` (backlog), ou o id do próximo sprint se o usuário indicar.
5. Tarefas transversais não `done` (`cross_cutting_tasks`): deixá-las no lugar, são transferidas; não arquivá-las.
6. Escrever `metadata.closed_date` por último. É o **único** marcador de encerramento: não adicionar um `status: closed` em outro lugar.

```yaml
metadata:
  closed_date: "YYYY-MM-DD"   # único marcador de encerramento, escrito por último
archived_sprints:
  sprint-{N}:
    name: "..."
    closed_date: "YYYY-MM-DD"
    points_committed: 21
    points_delivered: 18
    stories:
      US-001: { status: "done", points: 5 }
```

Relatório exibido:

```
✅ Sprint {N} encerrado em {date}
Arquivadas: {histórias done}  ({points_delivered}/{points_committed} pts)
Transferidas: {histórias não concluídas} → {backlog | sprint N+1}
Tarefas transversais transferidas: {TASK-xxx, ...}
→ /bear-workflow:start {N+1}
```

Nunca apagar o histórico detalhado fora de `archived_sprints` sem registrá-lo antes lá.

## MISSÃO

### Diretiva Fundamental (Lembrete Obrigatório)

> "Independentemente do que descobrirmos, entendemos e verdadeiramente acreditamos
> que todos fizeram o melhor que puderam, dado o que sabiam
> na época, suas habilidades e capacidades, os recursos disponíveis,
> e a situação."
> — Norman Kerth

### Etapa 1: Escolher o Formato

#### Formato: Starfish ⭐

```
══════════════════════════════════════════════════════════════
⭐ RETROSPECTIVA STARFISH - Sprint {N}
══════════════════════════════════════════════════════════════

              🟢 Continuar
                   │
    ⬆️ Mais ─────┼──── 🟡 Começar
                   │
    ⬇️ Menos ────┴──── 🔴 Parar

──────────────────────────────────────────────────────────────
🟢 CONTINUAR (o que funciona bem)
──────────────────────────────────────────────────────────────
-
-
-

──────────────────────────────────────────────────────────────
🟡 COMEÇAR (novas ideias para experimentar)
──────────────────────────────────────────────────────────────
-
-
-

──────────────────────────────────────────────────────────────
🔴 PARAR (o que não funciona)
──────────────────────────────────────────────────────────────
-
-
-

──────────────────────────────────────────────────────────────
⬆️ MAIS (intensificar o que funciona)
──────────────────────────────────────────────────────────────
-
-
-

──────────────────────────────────────────────────────────────
⬇️ MENOS (reduzir sem parar)
──────────────────────────────────────────────────────────────
-
-
-
```

#### Formato: 4L (Liked, Learned, Lacked, Longed for)

```
══════════════════════════════════════════════════════════════
💡 RETROSPECTIVA 4L - Sprint {N}
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
❤️ GOSTEI (O que eu gostei)
──────────────────────────────────────────────────────────────
-
-

──────────────────────────────────────────────────────────────
📚 APRENDI (O que eu aprendi)
──────────────────────────────────────────────────────────────
-
-

──────────────────────────────────────────────────────────────
❌ FALTOU (O que faltou)
──────────────────────────────────────────────────────────────
-
-

──────────────────────────────────────────────────────────────
🌟 DESEJEI (O que eu desejei)
──────────────────────────────────────────────────────────────
-
-
```

#### Formato: Barco à Vela ⛵

```
══════════════════════════════════════════════════════════════
⛵ RETROSPECTIVA BARCO À VELA - Sprint {N}
══════════════════════════════════════════════════════════════

                    🏝️ Ilha (Objetivo)
                         │
    💨 Vento ────────────┼───────────── ⚓ Âncora
    (O que nos          │              (O que nos
     empurra)           │               desacelera)
                        │
                   🪨 Recifes
              (Riscos a evitar)

──────────────────────────────────────────────────────────────
🏝️ ILHA - Nosso destino (metas do próximo sprint)
──────────────────────────────────────────────────────────────
-
-

──────────────────────────────────────────────────────────────
💨 VENTO - O que nos empurra em direção ao objetivo
──────────────────────────────────────────────────────────────
-
-

──────────────────────────────────────────────────────────────
⚓ ÂNCORA - O que nos desacelera
──────────────────────────────────────────────────────────────
-
-

──────────────────────────────────────────────────────────────
🪨 RECIFES - Riscos a evitar
──────────────────────────────────────────────────────────────
-
-
```

### Etapa 2: Agenda da Retrospectiva

```
══════════════════════════════════════════════════════════════
📅 AGENDA DA RETROSPECTIVA
══════════════════════════════════════════════════════════════

Duração total: 1h30

00:00 - 00:05 | Check-in
               - Lembrete da diretiva fundamental
               - "Como você está chegando?" (emoji/palavra)

00:05 - 00:10 | Recap do Sprint
               - Meta do Sprint
               - Métricas-chave
               - Eventos notáveis

00:10 - 00:30 | Coleta Individual
               - Todos escrevem observações
               - Silencioso, post-its (físico ou virtual)

00:30 - 00:50 | Compartilhamento & Agrupamento
               - Mesa redonda
               - Agrupamento por temas
               - Esclarecimento (sem debate)

00:50 - 01:10 | Priorização & Discussão
               - Votação (dot voting)
               - Discussão sobre top 3
               - Análise de causa raiz se necessário

01:10 - 01:25 | Ações
               - Definir 1-3 ações SMART
               - Atribuir responsável
               - Definir Definition of Done

01:25 - 01:30 | Check-out
               - "O que você leva desta retro?"
               - ROTI (Return On Time Invested)
```

### Etapa 3: Gerar Ações

```
══════════════════════════════════════════════════════════════
🎯 AÇÕES SPRINT {N+1}
══════════════════════════════════════════════════════════════

## Ação 1: {Título}

| Atributo | Valor |
|----------|--------|
| Descrição | {Descrição clara} |
| Responsável | @membro |
| Prazo | {Data ou "Sprint N+1"} |
| DoD | {Critérios de sucesso mensuráveis} |
| Prioridade | Alta / Média / Baixa |

## Ação 2: {Título}

| Atributo | Valor |
|----------|--------|
| Descrição | {Descrição clara} |
| Responsável | @membro |
| Prazo | {Data ou "Sprint N+1"} |
| DoD | {Critérios de sucesso mensuráveis} |
| Prioridade | Alta / Média / Baixa |

## Acompanhamento de Ações Anteriores

| Sprint | Ação | Responsável | Status |
|--------|--------|-------------|--------|
| S-2 | {Ação 1} | @membro | ✅ Concluída |
| S-1 | {Ação 2} | @membro | ⚠️ Em andamento |
| S-1 | {Ação 3} | @membro | ❌ Não concluída |

──────────────────────────────────────────────────────────────
📊 ROTI (Return On Time Invested)
──────────────────────────────────────────────────────────────

1 = Perda de tempo
5 = Excelente retorno sobre investimento

| Membro | Nota | Comentário |
|--------|-------|-------------|
| Dev 1  | 4     | {opcional} |
| Dev 2  | 5     |             |
| Dev 3  | 3     | "Um pouco longo"|

Média: 4.0/5
```

### Etapa 4: Template sprint-retro.md

```markdown
# Retrospectiva - Sprint {N}

## Informações

| Atributo | Valor |
|----------|--------|
| Data | {YYYY-MM-DD} |
| Formato | Starfish / 4L / Sailboat |
| Facilitador | {Nome} |
| Participantes | {Número} |

## Diretiva Fundamental

> "Independentemente do que descobrirmos, entendemos e verdadeiramente acreditamos
> que todos fizeram o melhor que puderam..."

## Check-in

| Membro | Humor |
|--------|------|
| @dev1 | 😊 |
| @dev2 | 😐 |

## Observações

[Colar formato escolhido com observações coletadas]

## Temas Identificados

### Tema 1: {Comunicação}
Votos: ●●●●●
- Observação 1
- Observação 2

### Tema 2: {Processo}
Votos: ●●●
- Observação 1

## Discussão

### Análise do Tema 1

**Problema**: {Descrição}

**5 Porquês**:
1. Por quê? → {Resposta}
2. Por quê? → {Resposta}
3. Por quê? → {Causa raiz}

**Solução Proposta**: {Solução}

## Ações

### Ação 1: {Melhorar comunicação}
- **Responsável**: @dev1
- **Prazo**: Sprint {N+1}
- **DoD**: Daily máximo 15 min, parking lot usado
- **Status**: 🔵 A fazer

## Check-out

ROTI médio: {X}/5

Verbatims:
- "{O que eu levo...}"
- "{O que eu levo...}"
```

## Ferramentas Recomendadas

### Virtual
- Miro / FigJam (quadros visuais)
- Retrium (retros dedicadas)
- EasyRetro
- Metro Retro

### Formatos Alternativos
- Mad/Sad/Glad
- What Went Well / What Didn't / Ideas
- Speed Car (motor, paraquedas, abismo)
- Hot Air Balloon

## Próximo passo

```
╔══════════════════════════════════════════════════════════╗
║                    PRÓXIMO PASSO                         ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Se restam mais sprints:                                 ║
║  → /bear-workflow:start {N+1}                                 ║
║    Iniciar o próximo sprint                              ║
║                                                          ║
║  Se o projeto está completo:                             ║
║  → /bear-gate:check release                             ║
║    Preparar o lançamento                                 ║
║  → /bear-common:generate-changelog                            ║
║    Gerar o changelog                                     ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
