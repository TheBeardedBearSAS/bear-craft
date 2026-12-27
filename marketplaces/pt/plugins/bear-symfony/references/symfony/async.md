# Regra 10: Async-First com Symfony Messenger

## Princípio

**Toda operação longa (>500ms) DEVE ser assíncrona.**

Vantagens:
- Resposta HTTP imediata (UX)
- Resiliência (retry automático)
- Escalabilidade horizontal (workers)
- Desacoplamento (SRP)

## Configuração do Messenger

```yaml
# config/packages/messenger.yaml
framework:
    messenger:
        failure_transport: failed

        transports:
            async:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                retry_strategy:
                    max_retries: 3
                    delay: 1000
                    multiplier: 2
                    max_delay: 0
                    
            failed: 'doctrine://default?queue_name=failed'

        routing:
            # Domain Events → Async
            'App\*\Domain\*\Event\*': async
            
            # Commands longos → Async
            'App\*\Application\Command\SendInvoiceCommand': async
            'App\*\Application\Command\GeneratePdfCommand': async
```

## Mensagem (Command assíncrono)

```php
// Application/Command/SendInvoiceCommand.php

final readonly class SendInvoiceCommand
{
    public function __construct(
        public InvoiceId $invoiceId
    ) {}
}
```

## Message Handler

```php
// Application/Handler/SendInvoiceHandler.php

#[AsMessageHandler]
final readonly class SendInvoiceHandler
{
    public function __construct(
        private InvoiceRepositoryInterface $invoiceRepository,
        private PdfGeneratorInterface $pdfGenerator,
        private EmailServiceInterface $emailService
    ) {}

    public function __invoke(SendInvoiceCommand $command): void
    {
        $invoice = $this->invoiceRepository->findById($command->invoiceId);

        if ($invoice === null) {
            throw new InvoiceNotFoundException($command->invoiceId);
        }

        // Geração do PDF (5-10 segundos)
        $pdf = $this->pdfGenerator->generate($invoice);

        // Envio do e-mail
        $this->emailService->send(
            to: $invoice->getClient()->getEmail(),
            subject: 'Sua fatura',
            attachments: [$pdf]
        );
    }
}
```

## Dispatch assíncrono

```php
// Em um Controller ou State Processor
final readonly class InvoiceProcessor
{
    public function __construct(
        private MessageBusInterface $messageBus
    ) {}

    public function sendInvoice(InvoiceId $invoiceId): void
    {
        // Dispatch assíncrono
        $this->messageBus->dispatch(
            new SendInvoiceCommand($invoiceId)
        );

        // Retorno IMEDIATO (o envio será feito em segundo plano)
    }
}
```

## Workers (Consumo)

```bash
# Iniciar um worker
php bin/console messenger:consume async -vv

# Produção (supervisord)
[program:messenger-worker]
command=php /var/www/bin/console messenger:consume async --time-limit=3600
numprocs=4
autostart=true
autorestart=true
```

## Retry Strategy

```php
// Custom retry strategy
final class ExponentialBackoffRetryStrategy implements RetryStrategyInterface
{
    public function isRetryable(
        Envelope $message,
        \Throwable $throwable = null
    ): bool {
        // Não fazer retry de erros de negócio
        if ($throwable instanceof DomainException) {
            return false;
        }

        return true;
    }

    public function getWaitingTime(
        Envelope $message,
        \Throwable $throwable = null
    ): int {
        $retries = RedeliveryStamp::getRetryCountFromEnvelope($message);
        return 1000 * (2 ** $retries);  // 1s, 2s, 4s, 8s...
    }
}
```

## Monitoring

```php
// Event Subscriber para logging
final class MessengerEventSubscriber implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [
            WorkerMessageFailedEvent::class => 'onMessageFailed',
            WorkerMessageHandledEvent::class => 'onMessageHandled',
        ];
    }

    public function onMessageFailed(WorkerMessageFailedEvent $event): void
    {
        $this->logger->error('Message failed', [
            'message' => $event->getEnvelope()->getMessage()::class,
            'error' => $event->getThrowable()->getMessage(),
        ]);
    }

    public function onMessageHandled(WorkerMessageHandledEvent $event): void
    {
        $this->logger->info('Message handled successfully');
    }
}
```

## Checklist Async

- [ ] Operações >500ms assíncronas
- [ ] Mensagens imutáveis (readonly)
- [ ] Handlers com `#[AsMessageHandler]`
- [ ] Retry strategy configurada
- [ ] Workers supervisord em produção
- [ ] Monitoramento das mensagens com falha
- [ ] Testes com `messenger:consume --limit=1`
- [ ] Mensagens expostas a outros sistemas documentadas com AsyncAPI 3.x (3.1.0)
