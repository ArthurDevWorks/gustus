<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Companion profile storing dietary restrictions and sensory preferences.
 */
class CompanionProfile extends Model
{
    use HasUuids;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'name',
        'relationship_label',
        'birth_date',
        'anniversary_date',
        'dietary_restrictions',
        'food_preferences',
        'drink_preferences',
        'ambience_preferences',
        'taste_notes',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'anniversary_date' => 'date',
            'dietary_restrictions' => 'array',
            'food_preferences' => 'array',
            'drink_preferences' => 'array',
            'ambience_preferences' => 'array',
        ];
    }

    /**
     * Get the host user who owns this companion profile.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the dossiers tailored for this companion.
     */
    public function dossiers(): HasMany
    {
        return $this->hasMany(Dossier::class, 'companion_id');
    }
}
