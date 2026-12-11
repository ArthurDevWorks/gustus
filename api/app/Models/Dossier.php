<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Collection;

/**
 * Generated dining dossier for home, outing, or comparison mode.
 */
class Dossier extends Model
{
    use HasUuids;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'companion_id',
        'mode',
        'occasion_context',
        'generated_payload',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'generated_payload' => 'array',
        ];
    }

    /**
     * Get the host user who requested this dossier.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the primary companion profile used to tailor this dossier (legacy single-companion relation).
     */
    public function companion(): BelongsTo
    {
        return $this->belongsTo(CompanionProfile::class, 'companion_id');
    }

    /**
     * Get all companion profiles associated with this dossier (0, 1, or many).
     */
    public function companions(): BelongsToMany
    {
        return $this->belongsToMany(
            CompanionProfile::class,
            'companion_profile_dossier',
            'dossier_id',
            'companion_profile_id'
        )->withPivot('position')->orderByPivot('position');
    }

    /**
     * Resolve the ordered companion collection, falling back to legacy companion_id when pivot is empty.
     *
     * @return Collection<int, CompanionProfile>
     */
    public function resolvedCompanions(): Collection
    {
        if ($this->relationLoaded('companions') && $this->companions->isNotEmpty()) {
            return $this->companions->values();
        }

        if ($this->relationLoaded('companion') && $this->companion instanceof CompanionProfile) {
            return collect([$this->companion]);
        }

        $pivotCompanions = $this->companions()->get();
        if ($pivotCompanions->isNotEmpty()) {
            return $pivotCompanions->values();
        }

        if ($this->companion_id !== null) {
            $single = $this->companion()->first();
            if ($single instanceof CompanionProfile) {
                return collect([$single]);
            }
        }

        return collect();
    }
}
