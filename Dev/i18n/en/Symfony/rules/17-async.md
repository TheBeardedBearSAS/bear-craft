# Rule 10: Async-First with Symfony Messenger

## Principle

**Every long operation (>500ms) MUST be asynchronous.**

Benefits:
- Immediate HTTP response (UX)
- Resilience (automatic retry)
- Horizontal scalability (workers)
- Decoupling (SRP)

## Messenger Configuration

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
            
            # Long commands → Async
            'App\*\Application\Command\SendInvoiceCommand': async
            'App\*\Application\Command\GeneratePdfCommand': async
```

## Message (Async Command)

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

        // PDF generation (5-10 seconds)
        $pdf = $this->pdfGenerator->generate($invoice);

        // Send the email
        $this->emailService->send(
            to: $invoice->getClient()->getEmail(),
            subject: 'Your invoice',
            attachments: [$pdf]
        );
    }
}
```

## Async Dispatch

```php
// In a Controller or State Processor
final readonly class InvoiceProcessor
{
    public function __construct(
        private MessageBusInterface $messageBus
    ) {}

    public function sendInvoice(InvoiceId $invoiceId): void
    {
        // Asynchronous dispatch
        $this->messageBus->dispatch(
            new SendInvoiceCommand($invoiceId)
        );

        // IMMEDIATE return (the sending happens in the background)
    }
}
```

## Workers (Consumption)

```bash
# Start a worker
php bin/console messenger:consume async -vv

# Production (supervisord)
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
        // Do not retry business errors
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
// Event Subscriber for logging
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

## Async Checklist

- [ ] Operations >500ms run asynchronously
- [ ] Immutable messages (readonly)
- [ ] Handlers with `#[AsMessageHandler]`
- [ ] Retry strategy configured
- [ ] Supervisord workers in prod
- [ ] Monitoring of failed messages
- [ ] Tests with `messenger:consume --limit=1`
- [ ] Messages exposed to other systems documented with AsyncAPI 3.x (3.1.0)
