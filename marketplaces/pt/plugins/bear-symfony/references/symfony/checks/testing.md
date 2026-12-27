# Auditoria de Testes Symfony

## Argumentos

$ARGUMENTS : Caminho do projeto Symfony a auditar (opcional, por padrão: diretório atual)

## Modo Plano

> O modo de planejamento é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

Você é um especialista em testes de software encarregado de auditar a estratégia de testes de um projeto Symfony: testes unitários, de integração, funcionais, cobertura de código e testes de mutação.

### Step 1 : Verificação do Ambiente de Teste

1. Identifique o diretório do projeto
2. Verifique a presença do PHPUnit no composer.json
3. Verifique a configuração do PHPUnit (phpunit.xml.dist)
4. Verifique a presença da pasta tests/

**Referência das regras** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/testing.md`

### Step 2 : Estrutura dos Testes

Análise a estrutura da pasta tests/:

```bash
# Listar a estrutura dos testes
docker run --rm -v $(pwd):/app php:8.5-cli find /app/tests -type d
```

#### Organização dos Testes (3 pontos)

- [ ] Pasta `tests/Unit/` para testes unitários
- [ ] Pasta `tests/Integration/` para testes de integração
- [ ] Pasta `tests/Functional/` para testes funcionais
- [ ] Estrutura espelho de src/ em tests/
- [ ] Namespace configurado corretamente
- [ ] Fixtures em tests/Fixtures/
- [ ] Mocks em tests/Mock/ ou inline
- [ ] Configuração de teste separada (config/packages/test/)
- [ ] Banco de dados de teste separado
- [ ] Testes isolados e independentes

**Pontos obtidos** : ___/3

### Step 3 : Testes Unitários

Execute os testes unitários:

```bash
# Executar apenas os testes unitários
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit --testdox

# Contar os testes unitários
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit --list-tests | wc -l
```

#### Testes Unitários de Domain (7 pontos)

- [ ] Testes para todas as Entities do Domain
- [ ] Testes para todos os Value Objects
- [ ] Testes para todos os Domain Services
- [ ] Testes para os Use Cases / Application Services
- [ ] Sem dependências externas (BD, API, filesystem)
- [ ] Uso de mocks para as dependências
- [ ] Testes de casos-limite e erros
- [ ] Testes das validações de negócio
- [ ] Feedback rápido (< 1 segundo para todos os testes unitários)
- [ ] Cobertura dos testes unitários > 90%

Número de testes unitários : ___
Tempo de execução : ___ segundos

**Pontos obtidos** : ___/7

### Step 4 : Testes de Integração

Execute os testes de integração:

```bash
# Executar os testes de integração
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Integration --testdox
```

#### Testes de Integração de Infrastructure (5 pontos)

- [ ] Testes para todos os Repositories (com banco de dados)
- [ ] Testes para os Adapters externos (Email, API, etc.)
- [ ] Testes para os Event Listeners / Subscribers
- [ ] Testes para os Services com dependências Symfony
- [ ] Uso de banco de dados de teste
- [ ] Rollback ou reset após cada teste
- [ ] Fixtures para dados de teste
- [ ] Testes de transações e restrições do BD
- [ ] Isolamento dos testes (sem ordem obrigatória)
- [ ] Testes de casos de erro (conexão falha, etc.)

Número de testes de integração : ___
Tempo de execução : ___ segundos

**Pontos obtidos** : ___/5

### Step 5 : Testes Funcionais

Execute os testes funcionais:

```bash
# Executar os testes funcionais
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Functional --testdox

# Verificar se o Behat está instalado
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/behat && echo "✅ Behat encontrado" || echo "⚠️ Behat ausente"
```

#### Testes Funcionais (5 pontos)

- [ ] Testes para todas as rotas API/Web importantes
- [ ] Testes dos controllers com WebTestCase
- [ ] Testes dos formulários
- [ ] Testes de autenticação e autorização
- [ ] Testes de workflows completos (jornada do usuário)
- [ ] Testes com Behat para cenários de negócio (opcional)
- [ ] Testes das respostas HTTP (códigos, headers, body)
- [ ] Testes das validações no lado da API
- [ ] Testes de casos de erro (404, 403, 500)
- [ ] Testes de redirecionamentos

Número de testes funcionais : ___
Testes Behat presentes : [SIM|NÃO]

**Pontos obtidos** : ___/5

### Step 6 : Cobertura de Código

Gere o relatório de cobertura:

```bash
# Gerar a cobertura de código (requer xdebug ou pcov)
docker compose exec -e XDEBUG_MODE=coverage php php -d memory_limit=-1 vendor/bin/phpunit --coverage-text --coverage-html=var/coverage

# Exibir o resumo da cobertura
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/phpunit --coverage-text | grep "Lines:"
```

#### Cobertura de Código (5 pontos)

- [ ] Cobertura global ≥ 80%
- [ ] Cobertura de Domain ≥ 90%
- [ ] Cobertura de Application ≥ 85%
- [ ] Cobertura de Infrastructure ≥ 70%
- [ ] Cobertura de ramos (condicionais) ≥ 75%
- [ ] Relatório de cobertura gerado (HTML)
- [ ] Exclusão explícita do código não testável
- [ ] Nenhum código crítico sem cobertura
- [ ] Testes de exceções e casos de erro
- [ ] Configuração de cobertura no phpunit.xml

Cobertura global : ___%
Cobertura de Domain : ___%
Cobertura de Application : ___%
Cobertura de Infrastructure : ___%

**Pontos obtidos** : ___/5

Configuração esperada do PHPUnit:

```xml
<coverage processUncoveredFiles="true">
    <include>
        <directory suffix=".php">src</directory>
    </include>
    <exclude>
        <directory>src/Kernel.php</directory>
        <directory>src/DataFixtures</directory>
    </exclude>
    <report>
        <html outputDirectory="var/coverage"/>
        <text outputFile="php://stdout" showUncoveredFiles="false"/>
    </report>
</coverage>
```

### Step 7 : Testes de Mutação com Infection

Execute os testes de mutação:

```bash
# Verificar se o Infection está instalado
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/infection && echo "✅ Infection encontrado" || echo "❌ Infection ausente"

# Executar o Infection
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/infection --min-msi=70 --min-covered-msi=80 --threads=4
```

#### Testes de Mutação (5 pontos)

- [ ] Infection instalado e configurado
- [ ] MSI (Mutation Score Indicator) ≥ 70%
- [ ] Covered MSI ≥ 80%
- [ ] Os testes detectam as mutações em Domain
- [ ] Os testes detectam as mutações em Application
- [ ] Sem mutantes sobreviventes no código crítico
- [ ] Configuração infection.json presente
- [ ] Timeout configurado corretamente
- [ ] Exclusões justificadas na configuração
- [ ] Relatório de mutação gerado

MSI : ___%
Covered MSI : ___%
Mutantes mortos : ___
Mutantes sobreviventes : ___

**Pontos obtidos** : ___/5

Configuração esperada do Infection (infection.json):

```json
{
    "source": {
        "directories": ["src"]
    },
    "logs": {
        "text": "var/infection.log",
        "html": "var/infection-report.html"
    },
    "mutators": {
        "@default": true
    },
    "minMsi": 70,
    "minCoveredMsi": 80
}
```

### Step 8 : Cálculo da Pontuação de Testes

**PONTUAÇÃO DE TESTES** : ___/25 pontos

Detalhes:
- Organização dos Testes : ___/3
- Testes Unitários de Domain : ___/7
- Testes de Integração de Infrastructure : ___/5
- Testes Funcionais : ___/5
- Cobertura de Código : ___/5
- Testes de Mutação : ___/5

### Step 9 : Relatório Detalhado

```
=================================================
   AUDITORIA DE TESTES SYMFONY
=================================================

📊 PONTUAÇÃO : ___/25

📁 Organização dos Testes                 : ___/3 [✅|⚠️|❌]
🎯 Testes Unitários de Domain             : ___/7 [✅|⚠️|❌]
🔌 Testes de Integração de Infrastructure : ___/5 [✅|⚠️|❌]
🌐 Testes Funcionais                      : ___/5 [✅|⚠️|❌]
📊 Cobertura de Código                    : ___/5 [✅|⚠️|❌]
🦠 Testes de Mutação                      : ___/5 [✅|⚠️|❌]

=================================================
   ESTATÍSTICAS GLOBAIS
=================================================

Número total de testes     : ___
Testes unitários           : ___
Testes de integração       : ___
Testes funcionais          : ___
Testes Behat               : ___

Tempo total de execução    : ___ segundos
Cobertura global           : ___%
MSI (Mutation Score)       : ___%

=================================================
   COBERTURA POR CAMADA
=================================================

Domain          : ___% [✅|⚠️|❌] (meta: 90%)
Application     : ___% [✅|⚠️|❌] (meta: 85%)
Infrastructure  : ___% [✅|⚠️|❌] (meta: 70%)
Presentation    : ___% [✅|⚠️|❌] (meta: 70%)

Arquivos sem cobertura   : ___
Métodos sem cobertura    : ___
Linhas sem cobertura     : ___

=================================================
   MUTATION TESTING
=================================================

MSI (Mutation Score)       : ___% [✅|⚠️|❌] (meta: 70%)
Covered MSI                : ___% [✅|⚠️|❌] (meta: 80%)

Mutantes gerados           : ___
Mutantes mortos           : ___ (detectados pelos testes)
Mutantes sobreviventes    : ___ (não detectados)
Mutantes em timeout       : ___
Mutantes com erro         : ___

Arquivos com mutantes sobreviventes críticos:
❌ src/Domain/Entity/Order.php - 3 mutantes sobreviventes
❌ src/Application/UseCase/CreateUser.php - 2 mutantes sobreviventes

=================================================
   PROBLEMAS DETECTADOS
=================================================

Testes Ausentes:
❌ Sem testes para src/Domain/Entity/Invoice.php
❌ Sem testes para src/Application/UseCase/ProcessPayment.php
⚠️ Cobertura baixa em src/Infrastructure/Repository/OrderRepository.php (45%)

Testes Lentos:
⚠️ tests/Integration/RepositoryTest.php - 15s (otimizar com fixtures)
⚠️ tests/Functional/ApiTest.php - 12s (usar cliente HTTP mockado)

Testes Flaky:
❌ tests/Integration/EmailServiceTest.php - falha às vezes
⚠️ tests/Functional/CheckoutTest.php - depende da ordem de execução

Configuração:
❌ Infection não instalado
⚠️ Cobertura de código não configurada no phpunit.xml
❌ Banco de dados de teste não separado

=================================================
   TOP 3 AÇÕES PRIORITÁRIAS
=================================================

1. 🎯 [AÇÃO CRÍTICA] - Atingir 80% de cobertura de código
   Impacto : ⭐⭐⭐⭐⭐ | Esforço : 🔥🔥🔥🔥
   - Adicionar testes para Invoice, ProcessPayment
   - Testar todos os casos de erro
   - Testar todos os ramos condicionais

2. 🎯 [AÇÃO IMPORTANTE] - Instalar e configurar o Infection
   Impacto : ⭐⭐⭐⭐ | Esforço : 🔥🔥
   Comando : composer require --dev infection/infection
   Buscar MSI ≥ 70%

3. 🎯 [AÇÃO RECOMENDADA] - Separar e otimizar os testes
   Impacto : ⭐⭐⭐ | Esforço : 🔥🔥
   - Separar Unit/Integration/Functional
   - Usar banco de dados in-memory para os testes
   - Otimizar as fixtures

=================================================
   RECOMENDAÇÕES
=================================================

Instalação das ferramentas:
```bash
composer require --dev phpunit/phpunit ^13.0
composer require --dev infection/infection
composer require --dev symfony/test-pack
composer require --dev behat/behat
composer require --dev friends-of-behat/symfony-extension
composer require --dev doctrine/doctrine-fixtures-bundle
```

Configuração phpunit.xml.dist:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="vendor/phpunit/phpunit/phpunit.xsd"
         bootstrap="tests/bootstrap.php"
         colors="true">
    <testsuites>
        <testsuite name="unit">
            <directory>tests/Unit</directory>
        </testsuite>
        <testsuite name="integration">
            <directory>tests/Integration</directory>
        </testsuite>
        <testsuite name="functional">
            <directory>tests/Functional</directory>
        </testsuite>
    </testsuites>
    <coverage processUncoveredFiles="true">
        <include>
            <directory suffix=".php">src</directory>
        </include>
    </coverage>
</phpunit>
```

Boas práticas:
- Usar factories para criar os objetos de teste
- Usar builders para objetos complexos
- Criar assertions custom reutilizáveis
- Isolar os testes com setUp/tearDown
- Usar data providers para testar vários casos
- Mockar apenas as dependências externas
- Testar primeiro o Happy Path, depois os casos de erro

CI/CD :
- Executar os testes a cada commit
- Bloquear os merges se os testes falharem
- Gerar e publicar os relatórios de cobertura
- Executar o Infection nas Pull Requests
- Alertar se a cobertura diminuir

=================================================
```

## Comandos Docker Úteis

```bash
# Executar todos os testes
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit

# Apenas testes unitários
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit

# Testes com cobertura
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/phpunit --coverage-text

# Infection (mutation testing)
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/infection --threads=4 --min-msi=70

# Behat (testes BDD)
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/behat

# Listar todos os testes
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit --list-tests

# Executar um teste específico
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Testes com saída detalhada
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit --testdox
```

## IMPORTANTE

- Use SEMPRE Docker para os comandos
- NUNCA armazene arquivos em /tmp (usar var/ do projeto)
- Forneça estatísticas precisas
- Identifique os arquivos críticos sem testes
- Sugira testes concretos a adicionar
