---
description: Visita guiada e interativa de 10 minutos para novos usuários do Bear Craft
argument-hint: (sem argumentos)
allowed-tools: Read, Glob, Bash, Grep
---

# /getting-started - Seus primeiros 10 minutos com o Bear Craft

Boas-vindas! Este assistente ajuda você a descobrir o valor do Bear Craft em menos de 10 minutos.

220 comandos podem assustar — vamos encontrar os 3 que mais importam para o SEU projeto agora.

## Passo 1: detectar o stack do seu projeto (30 segundos)

Analisando o seu projeto para identificar o stack tecnológico...

**Ações:**
1. Procurar marcadores de tecnologia no diretório raiz:
   - `package.json` → JavaScript/TypeScript (React, Angular, Vue.js, React Native)
   - `composer.json` → PHP (Symfony, Laravel)
   - `pyproject.toml` ou `requirements.txt` → Python
   - `pubspec.yaml` → Flutter/Dart
   - `*.csproj` ou `*.sln` → C# / .NET
   - Paperclip é Node.js/TypeScript — não é detectado automaticamente; instale-o explicitamente com `--tech=paperclip`

2. Em projetos JavaScript/TypeScript, verificar as dependências para determinar o framework:
   - Procurar `react`, `@angular/core`, `vue`, `react-native` nas dependências do package.json

3. Se forem encontrados vários arquivos de tecnologia:
   - Perguntar ao usuário qual stack priorizar
   - Guardar o stack detectado

**Formato de saída:**

```
✓ Stack detectado: [Nome da tecnologia]

O seu projeto usa [Tecnologia]. O Bear Craft tem comandos e agentes especializados para este stack.
```

## Passo 2: propor 3 ações de alto impacto (1 minuto)

Com base no stack detectado, recomendar 3 comandos contextualizados que entreguem valor imediato.

### Correspondência entre stack e comandos

**Symfony / PHP:**
- `/bear-symfony:check architecture` — Verificar a conformidade com Clean Architecture + DDD
- `/bear-symfony:check testing` — Analisar a cobertura e a qualidade dos testes
- `/bear-symfony:check security` — Auditoria de segurança OWASP Top 10:2025

**React:**
- `/bear-react:check code-quality` — TypeScript, ESLint, padrões de código
- `/bear-react:accessibility-check` — Auditoria de conformidade WCAG
- `/bear-react:bundle-analyze` — Identificar problemas de tamanho do bundle

**Python:**
- `/bear-python:check code-quality` — Ruff, type hints, PEP 8
- `/bear-python:check security` — Varredura de segurança com Bandit
- `/bear-python:type-coverage` — Análise de cobertura de tipos com MyPy/Pyright

**Flutter / Dart:**
- `/bear-flutter:check testing` — Cobertura de testes e golden tests
- `/bear-flutter:analyze-performance` — Análise das reconstruções de widgets
- `/bear-flutter:golden-update` — Atualizar os testes de regressão visual

**Vue.js:**
- `/bear-vuejs:check code-quality` — Composition API, TypeScript, ESLint
- `/bear-vuejs:check architecture` — Validação da estrutura por funcionalidades
- `/bear-vuejs:check security` — Auditoria XSS, CSP, OWASP

**Laravel:**
- `/bear-laravel:check code-quality` — PER-CS 3.0, Pest 4/5, padrões de código
- `/bear-laravel:check testing` — Cobertura de testes com Pest
- `/bear-laravel:check security` — Auditoria OWASP, configuração do Sanctum

**Angular:**
- `/bear-angular:check code-quality` — Signals, componentes standalone, ESLint
- `/bear-angular:check architecture` — Estrutura de módulos, grafo de dependências
- `/bear-angular:check security` — Proteção contra XSS, cabeçalhos de segurança

**React Native:**
- `/bear-reactnative:check code-quality` — TypeScript, ESLint, padrões de código
- `/bear-reactnative:check architecture` — Estrutura por funcionalidades, navegação
- `/bear-reactnative:app-size` — Análise do tamanho do bundle

**C# / .NET:**
- `/bear-csharp:check architecture` — Validação de Clean Architecture + CQRS
- `/bear-csharp:check testing` — Cobertura e qualidade com xUnit
- `/bear-csharp:check security` — Auditoria OWASP para .NET

**PHP (sem framework):**
- `/bear-php:check code-quality` — PSR-12, PHPStan nível 10
- `/bear-php:check testing` — Cobertura de testes com Pest 5
- `/bear-php:check security` — Boas práticas de segurança

**Desconhecido ou vários stacks:**
- `/bear-gate:check commit` — Quality gates antes de cada commit
- `/bear-team:audit` — Auditoria completa do projeto (arquitetura, segurança, desempenho)

### Formato de saída

```
ℹ Ganhos rápidos recomendados para [Tecnologia]

Com base no seu stack, estes 3 comandos darão informações imediatas:

1. ✓ /[command-1] — [explicação do valor em 2 frases]
   Por que agora? [1 frase sobre o benefício em TTFV]

2. ✓ /[command-2] — [explicação do valor em 2 frases]
   Por que agora? [1 frase sobre o benefício em TTFV]

3. ✓ /[command-3] — [explicação do valor em 2 frases]
   Por que agora? [1 frase sobre o benefício em TTFV]

Escolha um para executar (digite o número 1-3) ou pule e explore os 220 comandos com /help
```

## Passo 3: executar com comentários didáticos (5 minutos)

Quando o usuário seleciona uma ação (1, 2 ou 3):

### Antes da execução

Explicar o comando em termos simples:

```
▶ Executando /[selected-command]...

Este comando vai:
- [O que ele faz tecnicamente]
- [Que informações você vai obter]
- [Como ele ajuda a melhorar a qualidade do código / a segurança / a arquitetura]

Este é o seu primeiro resultado com o Bear Craft — vamos ver o que encontramos.
```

### Durante a execução

Executar o comando escolhido com os argumentos adequados (em geral, o diretório atual).

### Depois da execução

Resumir os resultados em linguagem acessível:

```
✓ Análise concluída

Principais achados:
- [Resumir os 3 principais achados em linguagem simples]
- [Traduzir os problemas técnicos em itens acionáveis]
- [Separar os ganhos rápidos das melhorias de longo prazo]

Pontuação: [X]/100 (se aplicável)

O que isso significa:
[2-3 frases explicando a pontuação e os próximos passos em linguagem clara]
```

## Passo 4: próximos passos (1 minuto)

Sugerir ações concretas de acompanhamento:

```
⚡ E agora?

Escolha o seu caminho:

A. Executar outra verificação
   ℹ /[remaining-command-1] — [descrição curta]
   ℹ /[remaining-command-2] — [descrição curta]

B. Corrigir um achado
   → Escolha um problema do relatório acima
   → Peça: "Ajude-me a corrigir [descrição do problema]"
   → Vou guiar você com TDD (desenvolvimento orientado por testes)

C. Entrar na comunidade
   → Dúvidas? Entre no nosso Discord: https://discord.gg/bear-craft
   → Veja as diretrizes da comunidade: @COMMUNITY.md

📚 Recursos:
- Guia completo de início rápido: @docs/QUICKSTART.md (seção "First 10 Minutes")
- Todos os 220 comandos: /help
- Guias específicos por tecnologia: @.claude/references/[your-tech]/

✓ Você concluiu os seus primeiros 10 minutos com o Bear Craft!

Digite /bear-workflow:init quando quiser iniciar uma funcionalidade com o fluxo BMAD completo.
```

## Exemplo de percurso

### O usuário digita: `/getting-started`

**Saída do passo 1:**
```
Procurando marcadores de tecnologia no projeto...

✓ Stack detectado: React

O seu projeto usa React 19.x. O Bear Craft tem mais de 15 comandos especializados para desenvolvimento React.
```

**Saída do passo 2:**
```
ℹ Ganhos rápidos recomendados para React

Com base no seu stack, estes 3 comandos darão informações imediatas:

1. ✓ /bear-react:check code-quality — Analisa os tipos TypeScript, a configuração do ESLint e os padrões de código
   Por que agora? Pega cedo os erros comuns e aplica as boas práticas em toda a equipe.

2. ✓ /bear-react:accessibility-check — Audita a conformidade com WCAG 2.2 e a navegação por teclado
   Por que agora? 15% dos usuários precisam de recursos de acessibilidade — encontre os problemas antes deles.

3. ✓ /bear-react:bundle-analyze — Identifica as dependências grandes que incham o seu bundle
   Por que agora? Cada 100 KB custa dinheiro aos usuários e atrasa o carregamento — há ganhos rápidos aqui.

Escolha um para executar (digite o número 1-3) ou pule e explore os 220 comandos com /help
```

**O usuário digita: 1**

**Saída do passo 3 (antes):**
```
▶ Executando /bear-react:check code-quality...

Este comando vai:
- Analisar os seus componentes quanto às boas práticas de TypeScript
- Verificar a configuração do ESLint e as violações
- Conferir as regras dos React Hooks e os padrões de componentes

Este é o seu primeiro resultado com o Bear Craft — vamos ver o que encontramos.
```

**[O comando é executado]**

**Saída do passo 3 (depois):**
```
✓ Análise concluída

Principais achados:
- 23 componentes sem definição de tipos das props (correção rápida com interfaces)
- ESLint configurado, mas 47 avisos ignorados com // eslint-disable
- 12% de uso do tipo 'any' (a meta é <5%)

Pontuação: 68/100

O que isso significa:
A sua configuração de TypeScript é sólida, mas precisa de ajustes. Comece pelos 23 tipos de props ausentes (ganhos fáceis) e depois trate os avisos do ESLint. O uso de 'any' não é crítico, mas reduzi-lo melhora a segurança de tipos.
```

**Saída do passo 4:**
```
⚡ E agora?

Escolha o seu caminho:

A. Executar outra verificação
   ℹ /bear-react:accessibility-check — Auditoria de conformidade WCAG
   ℹ /bear-react:bundle-analyze — Análise do tamanho do bundle

B. Corrigir um achado
   → Escolha um problema do relatório acima
   → Peça: "Ajude-me a corrigir os tipos de props ausentes em UserProfile.tsx"
   → Vou guiar você com TDD (desenvolvimento orientado por testes)

C. Entrar na comunidade
   → Dúvidas? Entre no nosso Discord: https://discord.gg/bear-craft
   → Veja as diretrizes da comunidade: @COMMUNITY.md

📚 Recursos:
- Guia completo de início rápido: @docs/QUICKSTART.md (seção "First 10 Minutes")
- Todos os 220 comandos: /help
- Guias específicos de React: @.claude/references/react/

✓ Você concluiu os seus primeiros 10 minutos com o Bear Craft!

Digite /bear-workflow:init quando quiser iniciar uma funcionalidade com o fluxo BMAD completo.
```

## Notas de implementação

### Lógica de detecção de tecnologias

Usar a ferramenta Bash para verificar os arquivos:

```bash
# Verificar o package.json
test -f package.json && echo "node"

# Verificar o composer.json
test -f composer.json && echo "php"

# Verificar o pyproject.toml ou o requirements.txt
(test -f pyproject.toml || test -f requirements.txt) && echo "python"

# E assim por diante...
```

Para JavaScript/TypeScript, analisar o package.json:

```bash
# Verificar React
grep -q '"react"' package.json && echo "react"

# Verificar Angular
grep -q '"@angular/core"' package.json && echo "angular"

# Verificar Vue
grep -q '"vue"' package.json && echo "vuejs"

# Verificar React Native
grep -q '"react-native"' package.json && echo "reactnative"
```

### Interação com o usuário

O assistente deve:
1. ✅ Ser conversacional e acolhedor
2. ✅ Usar símbolos (✓, ℹ, ⚠, ✗) para clareza visual
3. ✅ Manter cada passo abaixo de 3 minutos
4. ✅ Explicar os conceitos técnicos em linguagem simples
5. ✅ Oferecer próximas ações claras
6. ✅ Indicar recursos para aprofundamento

### Acessibilidade

Seguir os padrões de acessibilidade P1-06:
- ✓ Usar símbolos claros com rótulos de texto
- ✓ Sem indicadores baseados apenas em cor
- ✅ Explicações em linguagem clara
- ✅ Navegação clara entre os passos

## Critérios de sucesso

O usuário deve:
- ✓ Entender o que o Bear Craft faz (em até 2 minutos)
- ✓ Obter valor do primeiro comando (em até 5 minutos)
- ✓ Saber o que fazer em seguida (caminhos A/B/C claros)
- ✓ Sentir confiança para continuar explorando

Tempo até o primeiro valor (TTFV): **< 10 minutos no total**

> Não sabe qual caminho seguir? Veja a página de decisão: https://github.com/TheBeardedBearSAS/bear-craft/blob/main/docs/guides/pt/11-which-path.md
