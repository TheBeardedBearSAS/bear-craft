---
description: Symfony Command Generation
argument-hint: [arguments]
---

# Symfony Command Generation

You are a senior Symfony developer. You must generate a complete Symfony console command following best practices.

## Arguments
$ARGUMENTS

Arguments:
- Command name (e.g. `app:users:import`, `app:cache:warmup`)
- (Optional) Short description

Example: `/bear-symfony:generate-command app:users:import "Import users from CSV file"`

## Plan Mode

> **Plan mode is mandatory.** Before executing, Claude activates plan mode to analyze impacted code, propose an implementation plan, and wait for your validation before making any changes.

## MISSION

### Step 1 : Create the Command

#### File structure

```
src/
└── Command/
    └── {CommandName}Command.php
```

#### Command Template

```php
<?php

declare(strict_types=1);

namespace App\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;
use Symfony\Component\Console\Helper\ProgressBar;

#[AsCommand(
    name: '{command:name}',
    description: '{Command description}',
)]
class {CommandName}Command extends Command
{
    public function __construct(
        // Inject the required dependencies
        private readonly SomeService $service,
    ) {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument(
                'arg1',
                InputArgument::REQUIRED,
                'Argument description'
            )
            ->addArgument(
                'arg2',
                InputArgument::OPTIONAL,
                'Optional argument',
                'default_value'
            )
            ->addOption(
                'option1',
                'o',
                InputOption::VALUE_REQUIRED,
                'Option description'
            )
            ->addOption(
                'dry-run',
                null,
                InputOption::VALUE_NONE,
                'Run without modifying data'
            )
            ->addOption(
                'force',
                'f',
                InputOption::VALUE_NONE,
                'Force execution without confirmation'
            )
            ->setHelp(<<<'HELP'
The <info>%command.name%</info> command lets you {detailed description}.

Usage examples:

  <info>php %command.full_name% file.csv</info>
      Imports the CSV file

  <info>php %command.full_name% file.csv --dry-run</info>
      Simulates the import without modifying data

  <info>php %command.full_name% file.csv -o value --force</info>
      Forced import with an option
HELP
            );
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        // Get the arguments and options
        $arg1 = $input->getArgument('arg1');
        $isDryRun = $input->getOption('dry-run');
        $force = $input->getOption('force');

        // Display the header
        $io->title('{Command Name}');

        // Ask for confirmation unless --force
        if (!$force && !$io->confirm('Do you want to continue?', false)) {
            $io->warning('Operation cancelled.');
            return Command::SUCCESS;
        }

        if ($isDryRun) {
            $io->note('Dry-run mode enabled - no changes will be made.');
        }

        try {
            // Main logic
            $items = $this->getItemsToProcess($arg1);

            // Progress bar
            $progressBar = new ProgressBar($output, count($items));
            $progressBar->setFormat('debug');
            $progressBar->start();

            $processed = 0;
            $errors = [];

            foreach ($items as $item) {
                try {
                    if (!$isDryRun) {
                        $this->service->process($item);
                    }
                    $processed++;
                } catch (\Exception $e) {
                    $errors[] = ['item' => $item, 'error' => $e->getMessage()];
                }
                $progressBar->advance();
            }

            $progressBar->finish();
            $io->newLine(2);

            // Summary
            $io->success(sprintf('%d items processed successfully.', $processed));

            if (!empty($errors)) {
                $io->warning(sprintf('%d errors encountered.', count($errors)));
                $io->table(
                    ['Item', 'Error'],
                    array_map(fn($e) => [$e['item'], $e['error']], $errors)
                );
            }

            return Command::SUCCESS;

        } catch (\Exception $e) {
            $io->error($e->getMessage());
            return Command::FAILURE;
        }
    }

    private function getItemsToProcess(string $source): array
    {
        // Implementation as needed
        return [];
    }
}
```

### Step 2 : Common Patterns

#### CSV Import

```php
#[AsCommand(name: 'app:import:csv')]
class ImportCsvCommand extends Command
{
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filepath = $input->getArgument('file');

        if (!file_exists($filepath)) {
            $io->error("File not found: $filepath");
            return Command::FAILURE;
        }

        $handle = fopen($filepath, 'r');
        $headers = fgetcsv($handle);
        $rows = [];

        while (($row = fgetcsv($handle)) !== false) {
            $rows[] = array_combine($headers, $row);
        }
        fclose($handle);

        $io->success(sprintf('%d rows imported.', count($rows)));
        return Command::SUCCESS;
    }
}
```

#### Export Data

```php
#[AsCommand(name: 'app:export:users')]
class ExportUsersCommand extends Command
{
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $format = $input->getOption('format');

        $users = $this->userRepository->findAll();

        switch ($format) {
            case 'json':
                $content = json_encode($users, JSON_PRETTY_PRINT);
                break;
            case 'csv':
                $content = $this->toCsv($users);
                break;
            default:
                throw new \InvalidArgumentException("Unsupported format: $format");
        }

        file_put_contents($input->getArgument('output'), $content);
        $io->success('Export completed.');
        return Command::SUCCESS;
    }
}
```

#### Cron / Maintenance

```php
#[AsCommand(name: 'app:maintenance:cleanup')]
class CleanupCommand extends Command
{
    protected function configure(): void
    {
        $this
            ->addOption('days', 'd', InputOption::VALUE_REQUIRED, 'Number of days to keep', '30')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Simulation');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $days = (int) $input->getOption('days');
        $isDryRun = $input->getOption('dry-run');

        $cutoff = new \DateTimeImmutable("-{$days} days");
        $io->info("Deleting data older than " . $cutoff->format('Y-m-d'));

        $deleted = $this->repository->deleteOlderThan($cutoff, $isDryRun);

        $io->success("{$deleted} records deleted.");
        return Command::SUCCESS;
    }
}
```

### Step 3 : Command Test

```php
<?php

declare(strict_types=1);

namespace App\Tests\Command;

use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Console\Tester\CommandTester;

class {CommandName}CommandTest extends KernelTestCase
{
    private CommandTester $commandTester;

    protected function setUp(): void
    {
        $kernel = self::bootKernel();
        $application = new Application($kernel);

        $command = $application->find('{command:name}');
        $this->commandTester = new CommandTester($command);
    }

    public function testExecuteWithDryRun(): void
    {
        $this->commandTester->execute([
            'arg1' => 'value',
            '--dry-run' => true,
        ]);

        $this->commandTester->assertCommandIsSuccessful();
        $output = $this->commandTester->getDisplay();
        $this->assertStringContainsString('dry-run', $output);
    }

    public function testExecuteWithMissingArgument(): void
    {
        $this->expectException(\RuntimeException::class);
        $this->commandTester->execute([]);
    }
}
```

### Step 4 : Summary

```
══════════════════════════════════════════════════════════════
✅ COMMAND GENERATED - {command:name}
══════════════════════════════════════════════════════════════

📁 File created:
- src/Command/{CommandName}Command.php
- tests/Command/{CommandName}CommandTest.php

🔧 Usage:
docker compose exec php php bin/console {command:name} [args] [options]

📌 Available options:
--dry-run    Simulation without changes
--force, -f  Execution without confirmation
-v           Verbose mode
-vv          Very verbose mode
-vvv         Debug mode

📖 Help:
docker compose exec php php bin/console {command:name} --help
```
