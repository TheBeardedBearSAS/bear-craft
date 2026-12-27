# Regra 05: Aggregates e Aggregate Roots

## Definição

Um **Aggregate** é um cluster de objetos (Entities + Value Objects) tratados como uma unidade para as alterações de dados. A **Aggregate Root** é o único ponto de entrada.

## Regras fundamentais

1. **Uma transação = Um Aggregate** - Nunca modificar 2 ARs em uma transação
2. **Referências por ID** - Os ARs se referenciam por IDs tipados, não por objetos completos
3. **Invariantes** - O AR garante a consistência de todas as suas entidades internas
4. **Eventos** - Toda mutação emite um Domain Event

## Template de Aggregate Root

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

    // ✅ Mutações via métodos de negócio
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

    // ✅ Getters (somente leitura)
    public function getId(): ClientId { return $this->id; }
    public function getName(): string { return $this->name; }
    public function getEmail(): Email { return $this->email; }
    public function getStatus(): ClientStatus { return $this->status; }
    public function getAddresses(): Collection { return $this->addresses; }
    
    // ❌ SEM setters genéricos
}
```

## Checklist Aggregates

- [ ] Extend `AggregateRoot` base class
- [ ] Construtor `private`, factory `create()` estática
- [ ] Toda mutação por um método de negócio nomeado
- [ ] Eventos emitidos a cada alteração
- [ ] Somente coleções de entidades internas
- [ ] Referências externas por IDs
- [ ] Invariantes validados nos métodos
- [ ] Sem setters genéricos
