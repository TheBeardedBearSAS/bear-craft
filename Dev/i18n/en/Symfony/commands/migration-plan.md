---
description: Database Migration Planning
argument-hint: [arguments]
---

# Database Migration Planning

You are a DBA and senior Symfony architect. You must plan a complex database migration with a zero-downtime strategy, including rollback and tests.

## Arguments
$ARGUMENTS

Arguments:
- Migration description (e.g. "Add audit_log table", "Rename column user.name to full_name")

Example: `/bear-symfony:migration-plan "Add a versioning system on documents"`

## MISSION

### Step 1 : Analyze the Change

```
══════════════════════════════════════════════════════════════
📋 MIGRATION ANALYSIS
══════════════════════════════════════════════════════════════

Description: {Migration description}
Planned date: {YYYY-MM-DD}
Environments: dev → staging → production

──────────────────────────────────────────────────────────────
🔍 CURRENT STATE
──────────────────────────────────────────────────────────────

Impacted tables:
- table_1 (X lignes)
- table_2 (Y lignes)

Dependencies:
- Entities: Entity1, Entity2
- Services: Service1, Service2
- Controllers: Controller1

──────────────────────────────────────────────────────────────
⚠️ RISK ASSESSMENT
──────────────────────────────────────────────────────────────

| Risk | Probability | Impact | Mitigation |
|--------|-------------|--------|------------|
| Long table lock | Medium | High | Migration in stages |
| Data loss | Low | Critical | Backup + restore test |
| Downtime | Medium | High | Blue/Green + feature flags |
```

### Step 2 : Migration Strategy

#### Expand/Contract Pattern (Zero-Downtime)

```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: EXPAND (Ajout)                                     │
│ - Add new column/table                                      │
│ - Nullable column or with a default value                   │
│ - No deletion                                               │
│ - App keeps working                                         │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: MIGRATE (Data)                                     │
│ - Copy/transform the data                                   │
│ - Batch processing for large volumes                        │
│ - Validation of the migrated data                           │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: UPDATE (Application)                               │
│ - Deploy the code using the new structure                   │
│ - Write to old AND new during the transition                │
│ - Feature flag if needed                                    │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ PHASE 4: CONTRACT (Nettoyage)                               │
│ - Drop the old column/table                                 │
│ - Remove the compatibility code                             │
│ - Can be done later, safely                                 │
└─────────────────────────────────────────────────────────────┘
```

### Step 3 : Generate the Migrations

#### Migration 1 : Expand (add structure)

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
        return 'Phase 1: Add the new structure';
    }

    public function up(Schema $schema): void
    {
        // Add new column (nullable for compatibility)
        $this->addSql('ALTER TABLE {table} ADD COLUMN {new_column} VARCHAR(255) DEFAULT NULL');

        // Add new table
        $this->addSql('CREATE TABLE {new_table} (
            id UUID PRIMARY KEY,
            {table}_id UUID NOT NULL REFERENCES {table}(id),
            version INT NOT NULL DEFAULT 1,
            created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )');

        // Add index (CONCURRENTLY for PostgreSQL)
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

#### Migration 2 : Data Migration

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
        return 'Phase 2: Migrate the existing data';
    }

    public function up(Schema $schema): void
    {
        // Batch migration to avoid long locks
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

#### Migration 3 : Contract (cleanup)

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
        return 'Phase 4: Remove the old structure (Run AFTER full validation)';
    }

    public function up(Schema $schema): void
    {
        // Verify that all data has been migrated
        $count = $this->connection->fetchOne('SELECT COUNT(*) FROM {table} WHERE {new_column} IS NULL');
        if ($count > 0) {
            throw new \RuntimeException("Incomplete migration: $count rows not migrated");
        }

        // Make the column NOT NULL
        $this->addSql('ALTER TABLE {table} ALTER COLUMN {new_column} SET NOT NULL');

        // Drop the old column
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

### Step 4 : Deployment Plan

```
══════════════════════════════════════════════════════════════
📅 DEPLOYMENT PLAN
══════════════════════════════════════════════════════════════

## Prerequisites

- [ ] Database backup
- [ ] Backup restore test
- [ ] Maintenance window communicated
- [ ] Team available

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## D-1 : Preparation

- [ ] Merge the migrations into main
- [ ] Deploy to staging
- [ ] Run the staging migrations
- [ ] Full E2E tests

## D-Day : Production

### 09:00 - Phase 1 : Expand
```bash
# Backup
docker compose exec db pg_dump -U user db > backup_$(date +%Y%m%d_%H%M%S).sql

# Expand migration
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_Expand' --up
```

### 09:15 - Phase 2 : Data Migration
```bash
# Run while monitoring
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_MigrateData' --up
```

### 09:30 - Phase 3 : Deploy New Code
```bash
# Deploy the application with the new code
./deploy.sh production
```

### 10:00 - Validation
- [ ] Smoke tests
- [ ] Check the logs (no errors)
- [ ] Check the metrics
- [ ] Test the impacted features

### D+7 - Phase 4 : Contract (optional)
```bash
# After full validation
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_Contract' --up
```

══════════════════════════════════════════════════════════════
🔙 ROLLBACK PLAN
══════════════════════════════════════════════════════════════

### Rollback Phase 1 (Expand)
```bash
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_Expand' --down
```

### Rollback Phase 2 (Data)
```bash
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\Version{TIMESTAMP}_MigrateData' --down
```

### Full Rollback (if critical)
```bash
# Restore the backup
docker compose exec db psql -U user db < backup_YYYYMMDD_HHMMSS.sql

# Redeploy the previous version
git checkout {previous_tag}
./deploy.sh production
```

══════════════════════════════════════════════════════════════
✅ POST-MIGRATION CHECKLIST
══════════════════════════════════════════════════════════════

- [ ] All migrations executed successfully
- [ ] No errors in the logs
- [ ] Performance metrics nominal
- [ ] Functional tests OK
- [ ] Users informed (if the impact is visible)
- [ ] Documentation updated
- [ ] Backup deleted after validation (D+30)
```

### Useful Commands

```bash
# Migration status
docker compose exec php php bin/console doctrine:migrations:status

# View pending migrations
docker compose exec php php bin/console doctrine:migrations:list

# Execute a specific migration
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\VersionXXX' --up

# Roll back a migration
docker compose exec php php bin/console doctrine:migrations:execute 'DoctrineMigrations\VersionXXX' --down

# Validate the schema
docker compose exec php php bin/console doctrine:schema:validate
```
