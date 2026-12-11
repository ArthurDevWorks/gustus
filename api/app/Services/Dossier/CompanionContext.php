<?php

namespace App\Services\Dossier;

use App\Models\CompanionProfile;
use Illuminate\Support\Collection;

/**
 * Normalizes 0, 1, or multiple companion profiles into merged sensory, dietary, and party-size context.
 */
final class CompanionContext
{
    /**
     * @param  Collection<int, CompanionProfile>  $companions
     */
    private function __construct(
        private readonly Collection $companions
    ) {}

    /**
     * Build context from null, a single CompanionProfile, an array, or a Collection of CompanionProfile models.
     *
     * @param  CompanionProfile|Collection<int, CompanionProfile>|array<int, CompanionProfile>|null  $input
     */
    public static function from(CompanionProfile|Collection|array|null $input): self
    {
        if ($input === null) {
            return new self(collect());
        }

        if ($input instanceof CompanionProfile) {
            return new self(collect([$input]));
        }

        $items = $input instanceof Collection ? $input : collect($input);

        $filtered = $items
            ->filter(static fn (mixed $item): bool => $item instanceof CompanionProfile)
            ->unique(static fn (CompanionProfile $item): string => $item->id)
            ->values();

        return new self($filtered);
    }

    /**
     * @return Collection<int, CompanionProfile>
     */
    public function all(): Collection
    {
        return $this->companions;
    }

    public function count(): int
    {
        return $this->companions->count();
    }

    public function isSolo(): bool
    {
        return $this->companions->isEmpty();
    }

    public function isCouple(): bool
    {
        return $this->companions->count() === 1;
    }

    public function isGroup(): bool
    {
        return $this->companions->count() > 1;
    }

    /**
     * Total guests including the host user.
     */
    public function partySize(): int
    {
        return 1 + $this->companions->count();
    }

    /**
     * @return 'solo'|'couple'|'group'
     */
    public function experienceType(): string
    {
        return match (true) {
            $this->isSolo() => 'solo',
            $this->isCouple() => 'couple',
            default => 'group',
        };
    }

    /**
     * @return list<string>
     */
    public function dietaryRestrictions(): array
    {
        return $this->mergeArrayField('dietary_restrictions');
    }

    /**
     * @return list<string>
     */
    public function foodPreferences(): array
    {
        return $this->mergeArrayField('food_preferences');
    }

    /**
     * @return list<string>
     */
    public function drinkPreferences(): array
    {
        return $this->mergeArrayField('drink_preferences');
    }

    /**
     * @return list<string>
     */
    public function ambiencePreferences(): array
    {
        return $this->mergeArrayField('ambience_preferences');
    }

    public function tasteNotes(): string
    {
        return $this->companions
            ->map(static fn (CompanionProfile $companion): string => trim((string) ($companion->taste_notes ?? '')))
            ->filter(static fn (string $note): bool => $note !== '')
            ->implode('; ');
    }

    /**
     * @return list<string>
     */
    public function names(): array
    {
        return $this->companions
            ->map(static fn (CompanionProfile $companion): string => trim($companion->name))
            ->filter(static fn (string $name): bool => $name !== '')
            ->values()
            ->all();
    }

    /**
     * Format companion names in natural Portuguese ("Ana", "Ana e Bruno", "Ana, Bruno e Carla").
     */
    public function formattedNames(): string
    {
        $names = $this->names();
        $total = count($names);

        if ($total === 0) {
            return '';
        }

        if ($total === 1) {
            return $names[0];
        }

        $last = array_pop($names);

        return implode(', ', $names).' e '.$last;
    }

    /**
     * @return list<string>
     */
    private function mergeArrayField(string $attribute): array
    {
        $merged = [];

        foreach ($this->companions as $companion) {
            $values = $companion->{$attribute} ?? [];

            if (! is_array($values)) {
                continue;
            }

            foreach ($values as $value) {
                $trimmed = trim((string) $value);

                if ($trimmed !== '' && ! in_array($trimmed, $merged, true)) {
                    $merged[] = $trimmed;
                }
            }
        }

        return $merged;
    }
}
