---
description: Geração de Comando Symfony
argument-hint: [arguments]
---

# Geração de Comando Symfony

Você é um desenvolvedor Symfony sênior. Deve gerar um comando de console Symfony completo seguindo as boas práticas.

## Argumentos
$ARGUMENTS

Argumentos:
- Nome do comando (ex.: `app:users:import`, `app:cache:warmup`)
- (Opcional) Descrição curta

Exemplo: `/bear-symfony:generate-command app:users:import "Import users from CSV file"`

## Modo de Planejamento

> **O modo de planejamento é obrigatório.** Antes de executar, Claude ativa o modo de planejamento para analisar o código impactado, propor um plano de implementação e aguardar a sua validação antes de fazer qualquer alteração.

## MISSÃO

### Step 1 : Criar o Comando

#### Estrutura do arquivo

```
src/
└── Command/
    └── {CommandName}Command.php
```

#### Template de Comando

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
    description: '{Descrição do comando}',
)]
class {CommandName}Command extends Command
{
    public function __construct(
        // Injetar as dependências necessárias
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
                'Descrição do argumento'
            )
            ->addArgument(
                'arg2',
                InputArgument::OPTIONAL,
                'Argumento opcional',
                'valor_padrao'
            )
            ->addOption(
                'option1',
                'o',
                InputOption::VALUE_REQUIRED,
                'Descrição da opção'
            )
            ->addOption(
                'dry-run',
                null,
                InputOption::VALUE_NONE,
                'Executar sem modificar os dados'
            )
            ->addOption(
                'force',
                'f',
                InputOption::VALUE_NONE,
                'Forçar a execução sem confirmação'
            )
            ->setHelp(<<<'HELP'
O comando <info>%command.name%</info> permite {descrição detalhada}.

Exemplos de uso:

  <info>php %command.full_name% arquivo.csv</info>
      Importa o arquivo CSV

  <info>php %command.full_name% arquivo.csv --dry-run</info>
      Simula a importação sem modificar os dados

  <info>php %command.full_name% arquivo.csv -o valor --force</info>
      Importação forçada com opção
HELP
            );
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);

        // Obter os argumentos e opções
        $arg1 = $input->getArgument('arg1');
        $isDryRun = $input->getOption('dry-run');
        $force = $input->getOption('force');

        // Exibir o cabeçalho
        $io->title('{Command Name}');

        // Pedir confirmação se não houver --force
        if (!$force && !$io->confirm('Deseja continuar?', false)) {
            $io->warning('Operação cancelada.');
            return Command::SUCCESS;
        }

        if ($isDryRun) {
            $io->note('Modo dry-run ativado - nenhuma alteração será feita.');
        }

        try {
            // Lógica principal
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

            // Resumo
            $io->success(sprintf('%d elementos processados com sucesso.', $processed));

            if (!empty($errors)) {
                $io->warning(sprintf('%d erros encontrados.', count($errors)));
                $io->table(
                    ['Item', 'Erro'],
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
        // Implementação conforme a necessidade
        return [];
    }
}
```

### Step 2 : Padrões Comuns

#### Importação CSV

```php
#[AsCommand(name: 'app:import:csv')]
class ImportCsvCommand extends Command
{
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $filepath = $input->getArgument('file');

        if (!file_exists($filepath)) {
            $io->error("Arquivo não encontrado: $filepath");
            return Command::FAILURE;
        }

        $handle = fopen($filepath, 'r');
        $headers = fgetcsv($handle);
        $rows = [];

        while (($row = fgetcsv($handle)) !== false) {
            $rows[] = array_combine($headers, $row);
        }
        fclose($handle);

        $io->success(sprintf('%d linhas importadas.', count($rows)));
        return Command::SUCCESS;
    }
}
```

#### Exportação de Dados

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
                throw new \InvalidArgumentException("Formato não suportado: $format");
        }

        file_put_contents($input->getArgument('output'), $content);
        $io->success('Exportação concluída.');
        return Command::SUCCESS;
    }
}
```

#### Cron / Manutenção

```php
#[AsCommand(name: 'app:maintenance:cleanup')]
class CleanupCommand extends Command
{
    protected function configure(): void
    {
        $this
            ->addOption('days', 'd', InputOption::VALUE_REQUIRED, 'Número de dias a manter', '30')
            ->addOption('dry-run', null, InputOption::VALUE_NONE, 'Simulação');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $days = (int) $input->getOption('days');
        $isDryRun = $input->getOption('dry-run');

        $cutoff = new \DateTimeImmutable("-{$days} days");
        $io->info("Exclusão dos dados anteriores a " . $cutoff->format('Y-m-d'));

        $deleted = $this->repository->deleteOlderThan($cutoff, $isDryRun);

        $io->success("{$deleted} registros excluídos.");
        return Command::SUCCESS;
    }
}
```

### Step 3 : Teste do Comando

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

### Step 4 : Resumo

```
══════════════════════════════════════════════════════════════
✅ COMANDO GERADO - {command:name}
══════════════════════════════════════════════════════════════

📁 Arquivo criado:
- src/Command/{CommandName}Command.php
- tests/Command/{CommandName}CommandTest.php

🔧 Uso:
docker compose exec php php bin/console {command:name} [args] [options]

📌 Opções disponíveis:
--dry-run    Simulação sem alterações
--force, -f  Execução sem confirmação
-v           Modo verboso
-vv          Modo muito verboso
-vvv         Modo debug

📖 Ajuda:
docker compose exec php php bin/console {command:name} --help
```
