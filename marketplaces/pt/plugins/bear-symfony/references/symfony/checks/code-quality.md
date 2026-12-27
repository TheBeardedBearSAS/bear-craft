# Auditoria de Qualidade do Código Symfony

## Argumentos

$ARGUMENTS : Caminho do projeto Symfony a auditar (opcional, por padrão: diretório atual)

## Modo Plano

> O modo de planejamento é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

Você é um especialista em qualidade de software encarregado de auditar a qualidade do código de um projeto Symfony segundo os padrões PSR-12, PHPStan nível 10 (PHPStan 2.x) e as melhores práticas do PHP moderno.

### Step 1 : Verificação do Ambiente

1. Identifique o diretório do projeto
2. Verifique a presença das ferramentas de qualidade no composer.json
3. Verifique a versão do PHP utilizada

**Referência das regras** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/quality-tools.md`

### Step 2 : Verificação PSR-12

Execute o PHP_CodeSniffer para verificar a conformidade com PSR-12:

```bash
# Verificar se o phpcs está instalado
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/phpcs && echo "✅ phpcs encontrado" || echo "❌ phpcs ausente"

# Executar o phpcs
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcs --standard=PSR12 src/ --report=summary
```

#### Padrões PSR-12 (5 pontos)

- [ ] Indentação com 4 espaços (sem tabs)
- [ ] Comprimento de linha ≤ 120 caracteres
- [ ] Chaves em novas linhas para classes e métodos
- [ ] Use statements ordenados alfabeticamente
- [ ] Sem espaços no fim das linhas
- [ ] Arquivos terminam com uma linha em branco
- [ ] Declaração `declare(strict_types=1)` após a tag PHP
- [ ] Uma classe por arquivo
- [ ] Namespace corresponde à árvore de diretórios
- [ ] Nomenclatura camelCase para métodos, PascalCase para classes

**Pontos obtidos** : ___/5

### Step 3 : Análise Estática com PHPStan

Execute o PHPStan no nível 10:

```bash
# Verificar se o PHPStan está instalado
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/phpstan && echo "✅ PHPStan encontrado" || echo "❌ PHPStan ausente"

# Executar o PHPStan nível 10
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 --error-format=table
```

#### PHPStan Nível 10 (10 pontos)

- [ ] Nenhum erro no PHPStan nível 10
- [ ] Todos os tipos de retorno declarados
- [ ] Todos os parâmetros tipados
- [ ] Sem tipos mixed
- [ ] Nenhum código morto detectado
- [ ] Sem variáveis não definidas
- [ ] Sem propriedades não definidas
- [ ] Sem métodos não definidos
- [ ] Generics usados corretamente (templates PHPDoc)
- [ ] Nulabilidade explícita (? ou union types)

**Pontos obtidos** : ___/10

Configuração esperada do PHPStan em `phpstan.neon`:

```neon
parameters:
    level: 10
    phpVersion: 80500
    paths:
        - src
    excludePaths:
        - src/Kernel.php
    reportUnmatchedIgnoredErrors: true
```

### Step 4 : Type Hints e Strict Types

Verifique o uso estrito dos tipos:

```bash
# Verificar declare(strict_types=1)
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "declare(strict_types=1)" /app/src --include="*.php" | wc -l

# Contar o número de arquivos PHP
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*.php" | wc -l

# Os dois números devem ser idênticos
```

#### Type Hints Estritos (5 pontos)

- [ ] `declare(strict_types=1)` em 100% dos arquivos PHP
- [ ] Type hints em todos os parâmetros de métodos públicos
- [ ] Type hints em todos os retornos de métodos públicos
- [ ] Type hints em todas as propriedades de classe
- [ ] Uso de union types em vez de mixed
- [ ] Sem docblocks @param/@return redundantes com os tipos nativos
- [ ] Uso de readonly para propriedades imutáveis
- [ ] Sem supressão de erros com @phpstan-ignore
- [ ] Tipos estritos em arrays: array<string, int>
- [ ] Uso do tipo never para métodos que nunca retornam

**Pontos obtidos** : ___/5

### Step 5 : Complexidade e Manutenibilidade

Análise a complexidade do código:

```bash
# Instalar o phpmetrics se necessário
# Analisar a complexidade
docker run --rm -v $(pwd):/app -w /app php:8.5-cli php -r "
require '/app/vendor/autoload.php';
// Análise básica de complexidade
"
```

#### Métricas de Código (3 pontos)

- [ ] Complexidade ciclomática média < 5 por método
- [ ] Complexidade ciclomática máxima < 10 por método
- [ ] Comprimento médio dos métodos < 15 linhas
- [ ] Comprimento máximo dos métodos < 30 linhas
- [ ] Classes com < 10 métodos públicos
- [ ] Sem métodos com mais de 5 parâmetros
- [ ] Índice de manutenibilidade > 70
- [ ] Acoplamento aferente/eferente equilibrado
- [ ] Sem classes "God Object" (> 500 linhas)
- [ ] Respeito ao princípio Single Responsibility

**Pontos obtidos** : ___/3

### Step 6 : Documentação e PHPDoc

Verifique a qualidade da documentação:

```bash
# Verificar PHPDoc ausentes
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 | grep -i "phpdoc"
```

#### Documentação (2 pontos)

- [ ] PHPDoc para todas as classes (descrição do papel)
- [ ] PHPDoc para todos os métodos públicos complexos
- [ ] @param com descrição para parâmetros não evidentes
- [ ] @return com descrição para retornos complexos
- [ ] @throws para todas as exceções
- [ ] PHPDoc atualizado (sem parâmetros obsoletos)
- [ ] Sem TODO/FIXME no código de produção
- [ ] Exemplos de uso para APIs públicas
- [ ] Generics documentados: @template, @extends, @implements
- [ ] README.md com documentação da arquitetura

**Pontos obtidos** : ___/2

### Step 7 : Cálculo da Pontuação de Qualidade do Código

**PONTUAÇÃO DE QUALIDADE DO CÓDIGO** : ___/25 pontos

Detalhes:
- Padrões PSR-12 : ___/5
- PHPStan Nível 10 : ___/10
- Type Hints Estritos : ___/5
- Métricas de Código : ___/3
- Documentação : ___/2

### Step 8 : Relatório Detalhado

```
=================================================
   AUDITORIA DE QUALIDADE DO CÓDIGO SYMFONY
=================================================

📊 PONTUAÇÃO : ___/25

📏 Padrões PSR-12          : ___/5  [✅|⚠️|❌]
🔍 PHPStan Nível 10        : ___/10 [✅|⚠️|❌]
🏷️  Type Hints Estritos     : ___/5  [✅|⚠️|❌]
📊 Métricas de Código      : ___/3  [✅|⚠️|❌]
📝 Documentação            : ___/2  [✅|⚠️|❌]

=================================================
   ERROS PSR-12 DETECTADOS
=================================================

[Número total de erros] : ___

Exemplos:
❌ src/Controller/UserController.php:45 - Linha longa demais (145 caracteres)
❌ src/Domain/Entity/Order.php:12 - Chave mal posicionada
⚠️ src/Application/Service/EmailService.php - Use statements não ordenados

=================================================
   ERROS PHPSTAN DETECTADOS
=================================================

[Número total de erros] : ___

Exemplos:
❌ src/Domain/Entity/User.php:32 - Tipo de retorno ausente
❌ src/Application/UseCase/CreateOrder.php:45 - Parâmetro $data não está tipado
⚠️ src/Infrastructure/Repository/UserRepository.php:78 - Property $entityManager tem o tipo mixed

=================================================
   TYPE HINTS AUSENTES
=================================================

Arquivos sem declare(strict_types=1) : ___
Métodos sem tipo de retorno : ___
Parâmetros sem tipo : ___
Propriedades sem tipo : ___

Exemplos:
❌ src/Application/Service/OrderService.php:15 - Sem declare(strict_types=1)
❌ src/Domain/ValueObject/Email.php:23 - Método getValue() sem tipo de retorno
⚠️ src/Infrastructure/Adapter/EmailAdapter.php:34 - Propriedade $mailer sem tipo

=================================================
   COMPLEXIDADE EXCESSIVA
=================================================

Métodos com complexidade > 10 : ___

Exemplos:
❌ src/Application/UseCase/ProcessOrder.php:execute() - Complexidade 15
⚠️ src/Domain/Service/PriceCalculator.php:calculate() - Complexidade 12
⚠️ src/Controller/ApiController.php:handleRequest() - 95 linhas

=================================================
   TOP 3 AÇÕES PRIORITÁRIAS
=================================================

1. 🎯 [AÇÃO CRÍTICA] - Corrigir os erros do PHPStan nível 10
   Impacto : ⭐⭐⭐⭐⭐ | Esforço : 🔥🔥🔥
   Commande : docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10

2. 🎯 [AÇÃO IMPORTANTE] - Adicionar declare(strict_types=1) em todos os arquivos
   Impacto : ⭐⭐⭐⭐ | Esforço : 🔥
   Script : find src -name "*.php" -exec sed -i '2i\\declare(strict_types=1);' {} \;

3. 🎯 [AÇÃO RECOMENDADA] - Formatar o código segundo PSR-12
   Impacto : ⭐⭐⭐ | Esforço : 🔥
   Commande : docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcbf --standard=PSR12 src/

=================================================
   RECOMENDAÇÕES
=================================================

Ferramentas a instalar:
```bash
composer require --dev phpstan/phpstan ^2.4
composer require --dev phpstan/phpstan-symfony
composer require --dev phpstan/phpstan-doctrine
composer require --dev squizlabs/php_codesniffer ^4.0
composer require --dev friendsofphp/php-cs-fixer ^3.95
```

Configuration PHP CS Fixer (.php-cs-fixer.php) :
```php
<?php
return (new PhpCsFixer\Config())
    ->setRules([
        '@PSR12' => true,
        'strict_param' => true,
        'array_syntax' => ['syntax' => 'short'],
        'declare_strict_types' => true,
    ])
    ->setFinder(
        PhpCsFixer\Finder::create()->in(__DIR__ . '/src')
    );
```

CI/CD :
- Adicionar o PHPStan ao pipeline
- Bloquear os merges se o PHPStan falhar
- Executar o PHP CS Fixer em modo check
- Gerar relatórios de qualidade

=================================================
```

## Comandos Docker Úteis

```bash
# Verificar PSR-12
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcs --standard=PSR12 src/ --report=summary

# Corrigir PSR-12 automaticamente
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcbf --standard=PSR12 src/

# PHPStan nível 10
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 --error-format=table

# Gerar uma baseline do PHPStan (para projetos legados)
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 --generate-baseline

# PHP CS Fixer
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/php-cs-fixer fix src --dry-run --diff

# Verificar declare(strict_types=1) em todos os arquivos
docker run --rm -v $(pwd):/app -w /app php:8.5-cli sh -c 'for f in $(find /app/src -name "*.php"); do grep -q "declare(strict_types=1)" "$f" || echo "❌ Ausente: $f"; done'
```

## IMPORTANTE

- Use SEMPRE Docker para os comandos
- NUNCA armazene arquivos em /tmp
- Forneça exemplos concretos com números de linha
- Priorize as correções automatizáveis
- Diferencie os erros críticos dos warnings
