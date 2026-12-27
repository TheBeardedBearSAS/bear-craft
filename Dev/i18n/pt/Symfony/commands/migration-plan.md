---
description: Planejamento de Migração de Banco de Dados
argument-hint: [arguments]
---

# Planejamento de Migração de Banco de Dados

Você é um DBA e arquiteto Symfony sênior. Deve planejar uma migração de banco de dados complexa com uma estratégia zero-downtime, incluindo rollback e testes.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição da migração (ex.: "Adicionar tabela audit_log", "Renomear coluna user.name para full_name")

Exemplo: `/bear-symfony:migration-plan "Adicionar sistema de versionamento aos documentos"`

## MISSÃO

### Step 1 : Analisar a Mudança

```
══════════════════════════════════════════════════════════════
📋 ANÁLISE DA MIGRAÇÃO
══════════════════════════════════════════════════════════════

Descrição: {Descrição da migração}
Data prevista: {YYYY-MM-DD}
Ambientes: dev → staging → production

──────────────────────────────────────────────────────────────
🔍 ESTADO ATUAL
──────────────────────────────────────────────────────────────

Tabelas impactadas:
- table_1 (X lignes)
- table_2 (Y lignes)

Dependências:
- Entidades: Entity1, Entity2
- Serviços: Service1, Service2
- Controladores: Controller1

──────────────────────────────────────────────────────────────
⚠️ AVALIAÇÃO DE RISCOS
──────────────────────────────────────────────────────────────

| Risco | Probabilidade | Impacto | Mitigação |
|--------|-------------|--------|------------|
| Lock longo de tabela | Média | Alta | Migração em etapas |
| Perda de dados | Baixa | Crítico | Backup + teste de restauração |
| Downtime | Média | Alta | Blue/Green + feature flags |
```

### Step 2 : Estratégia de Migração

#### Padrão Expand/Contract (Zero-Downtime)

```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: EXPAND (Ajout)                                     │
│ - Adicionar nova coluna/tabela                              │
│ - Coluna nullable ou com valor padrão                       │
│ - Sem exclusões                                             │
│ - A app continua funcionando                                │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: MIGRATE (Dados)                                    │
│ - Copiar/transformar os dados                               │
│ - Batch processing para grandes volumes                     │
│ - Validação dos dados migrados                              │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: UPDATE (Application)                               │
│ - Implantar o código que usa a nova estrutura               │
│ - Escrita no antigo E no novo durante a transição           │
│ - Feature flag se necessário                                │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 4: CONTRACT (Nettoyage)                               │
│ - Remover a coluna/tabela antiga                            │
│ - Remover o código de compatibilidade                       │
│ - Pode ser feito mais tarde, com total segurança            │
└─────────────────────────────────────────────────────────────┘
```

### Step 3 : Gerar as Migrações

#### Migração 1 : Expand (adição de estrutura)

```php
<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version{TIMESTAMP}_Expand extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Phase 1: Adicionar a nova estrutura';
    }

    public function up(Schema $schema): void
    {
        // Adicionar nova coluna (nullable para compatibilidade)
        $this->addSql('ALTER TABLE {table} ADD COLUMN {new_column} VARCHAR(255) DEFAULT NULL');

        // Adicionar nova tabela
        $this->addSql('CREATE TABLE {new_table} (
            id UUID PRIMARY KEY,
            {table}_id UUID NOT NULL REFERENCES {table}(id),
            version INT NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )');

        // Adicionar índice (CONCURRENTLY no PostgreSQL)
        $this->addSql('CREATE INDEX CONCURRENTLY idx_{table}_{column} ON {table}({column})');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX IF EXISTS idx_{table}_{column}');
        $this->addSql('DROP TABLE IF EXISTS {new_table}');
        $this->addSql('ALTER TABLE {table} DROP COLUMN IF EXISTS {new_column}');
    }
}
```

#### Migração 2 : Data Migration

```php
<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version{TIMESTAMP}_MigrateData extends AbstractMigration
{
    private const BATCH_SIZE = 1000;

    public function getDescription(): string
    {
        return 'Phase 2: Migrar os dados existentes';
    }

    public function up(Schema $schema): void
    {
        // Migração em lotes para evitar locks longos
        $connection = $this->connection;

        $totalRows = (int) $connection->fetchOne('SELECT COUNT(*) FROM {table} WHERE {new_column} IS NULL');
        $processed = 0;

        $this->write("Migrating $totalRows rows...");

        while ($processed < $totalRows) {
            $this->addSql("
                UPDATE {table}
                SET {new_column} = {transformation}
                WHERE id IN (
                    SELECT id FROM {table}
                    WHERE {new_column} IS NULL
                    LIMIT " . self::BATCH_SIZE . "
                )
            ");

            $processed += self::BATCH_SIZE;
            $this->write("Processed $processed / $totalRows");
        }
    }

    public function down(Schema $schema): void
    {
        $this->addSql("UPDATE {table} SET {new_column} = NULL");
    }
}
```

#### Migração 3 : Contract (limpeza)

```php
<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version{TIMESTAMP}_Contract extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Phase 4: Remover a estrutura antiga (Executar APÓS a validação completa)';
    }

    public function up(Schema $schema): void
    {
        // Verificar que todos os dados foram migrados
        $count = $this->connection->fetchOne('SELECT COUNT(*) FROM {table} WHERE {new_column} IS NULL');
        if ($count > 0) {
            throw new \RuntimeException("Migração incompleta: $count linhas não migradas");
        }

        // Tornar a coluna NOT NULL
        $this->addSql('ALTER TABLE {table} ALTER COLUMN {new_column} SET NOT NULL');

        // Remover a coluna antiga
        $this->addSql('ALTER TABLE {table} DROP COLUMN {old_column}');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE {table} ADD COLUMN {old_column} VARCHAR(255)');
        $this->addSql('UPDATE {table} SET {old_column} = {reverse_transformation}');
        $this->addSql('ALTER TABLE {table} ALTER COLUMN {new_column} DROP NOT NULL');
    }
}
```

### Step 4 : Plano de Implantação

```
══════════════════════════════════════════════════════════════
📅 PLANO DE IMPLANTAÇÃO
══════════════════════════════════════════════════════════════

## Pré-requisitos

- [ ] Backup do banco de dados
- [ ] Teste de restauração do backup
- [ ] Janela de manutenção comunicada
- [ ] Equipe disponível

## Modo de Planejamento

> O modo de planejamento é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## D-1 : Preparação

- [ ] Fazer o merge das migrações na main
- [ ] Implantar em staging
- [ ] Executar as migrações em staging
- [ ] Testes E2E completos

## Dia D : Produção

### 09:00 - Fase 1 : Expand
```bash
# Backup
docker compose exec db pg_dump -U user db > backup_$(date +%Y%m%d_%H%M%S).sql

# Migração expand
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_Expand' --up
```

### 09:15 - Fase 2 : Data Migration
```bash
# Executar com monitoramento
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_MigrateData' --up
```

### 09:30 - Fase 3 : Deploy do Novo Código
```bash
# Implantar a aplicação com o novo código
./deploy.sh production
```

### 10:00 - Validação
- [ ] Smoke tests
- [ ] Verificar os logs (sem erros)
- [ ] Verificar as métricas
- [ ] Testar as funcionalidades impactadas

### D+7 - Fase 4 : Contract (opcional)
```bash
# Após a validação completa
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_Contract' --up
```

══════════════════════════════════════════════════════════════
🔙 PLANO DE ROLLBACK
══════════════════════════════════════════════════════════════

### Rollback da Fase 1 (Expand)
```bash
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_Expand' --down
```

### Rollback da Fase 2 (Data)
```bash
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_MigrateData' --down
```

### Rollback Completo (se crítico)
```bash
# Restaurar o backup
docker compose exec db psql -U user db < backup_YYYYMMDD_HHMMSS.sql

# Reimplantar a versão anterior
git checkout {previous_tag}
./deploy.sh production
```

══════════════════════════════════════════════════════════════
✅ CHECKLIST PÓS-MIGRAÇÃO
══════════════════════════════════════════════════════════════

- [ ] Todas as migrações executadas com sucesso
- [ ] Sem erros nos logs
- [ ] Métricas de desempenho nominais
- [ ] Testes funcionais OK
- [ ] Usuários informados (se o impacto for visível)
- [ ] Documentação atualizada
- [ ] Backup excluído após a validação (D+30)
```

### Comandos Úteis

```bash
# Status das migrações
docker compose exec php php bin/console doctrine:migrations:status

# Ver as migrações pendentes
docker compose exec php php bin/console doctrine:migrations:list

# Executar uma migração específica
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\VersionXXX' --up

# Rollback de uma migração
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\VersionXXX' --down

# Validar o schema
docker compose exec php php bin/console doctrine:schema:validate
```
