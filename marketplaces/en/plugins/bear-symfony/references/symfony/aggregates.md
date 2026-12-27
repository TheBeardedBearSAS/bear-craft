# Rule 05: Aggregates and Aggregate Roots

## Definition

An **Aggregate** is a cluster of objects (Entities + Value Objects) treated as a single unit for data changes. The **Aggregate Root** is the single entry point.

## Fundamental Rules

1. **One transaction = One Aggregate** - Never modify 2 ARs in one transaction
2. **References by ID** - ARs reference each other through typed IDs, not full objects
3. **Invariants** - The AR guarantees the consistency of all its internal entities
4. **Events** - Every mutation emits a Domain Event

## Aggregate Root Template

```php
<?php

declare(strict_types=1);

namespace App\Commercial\Domain\Client;

use App\Commercial\Domain\Client\Event\ClientCreated;
use App\Shared\Domain\AggregateRoot;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use DateTimeImmutable;

class Client extends AggregateRoot
{
    private ClientId $id;
    private string $name;
    private Email $email;
    private ClientStatus $status;
    
    /** @var Collection<int, Adresse> */
    private Collection $addresses;
    
    /** @var Collection<int, Contact> */
    private Collection $contacts;
    
    private DateTimeImmutable $createdAt;

    private function __construct(
        ClientId $id,
        string $name,
        Email $email
    ) {
        $this->id = $id;
        $this->name = $name;
        $this->email = $email;
        $this->status = ClientStatus::PROSPECT;
        $this->addresses = new ArrayCollection();
        $this->contacts = new ArrayCollection();
        $this->createdAt = new DateTimeImmutable();

        $this->recordEvent(new ClientCreated($id, $email));
    }

    public static function create(
        ClientId $id,
        string $name,
        Email $email
    ): self {
        return new self($id, $name, $email);
    }

    // ✅ Mutations through business methods
    public function addAddress(Adresse $address): void
    {
        if ($this->addresses->count() >= 10) {
            throw new TooManyAddressesException();
        }

        $this->addresses->add($address);
        $this->recordEvent(new AddressAdded($this->id, $address->getId()));
    }

    public function updateEmail(Email $newEmail): void
    {
        $oldEmail = $this->email;
        $this->email = $newEmail;
        
        $this->recordEvent(new EmailUpdated($this->id, $oldEmail, $newEmail));
    }

    public function activate(): void
    {
        if ($this->status === ClientStatus::ACTIVE) {
            return;
        }

        $this->status = ClientStatus::ACTIVE;
        $this->recordEvent(new ClientActivated($this->id));
    }

    // ✅ Getters (read-only)
    public function getId(): ClientId { return $this->id; }
    public function getName(): string { return $this->name; }
    public function getEmail(): Email { return $this->email; }
    public function getStatus(): ClientStatus { return $this->status; }
    public function getAddresses(): Collection { return $this->addresses; }
    
    // ❌ NO generic setters
}
```

## Aggregate Checklist

- [ ] Extend `AggregateRoot` base class
- [ ] `private` constructor, static `create()` factory
- [ ] Every mutation through a named business method
- [ ] Events emitted for each change
- [ ] Collections of internal entities only
- [ ] External references through IDs
- [ ] Invariants validated in the methods
- [ ] No generic setters
