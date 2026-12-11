<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Curated beverage catalog entry with sensory tasting guidance.
 */
class Beverage extends Model
{
    use HasUuids;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'category',
        'style_or_grape',
        'origin',
        'vintage_or_age',
        'abv',
        'ideal_temp',
        'glassware',
        'sensory_profile',
        'tasting_ritual',
        'pairing_tags',
        'partner_place_id',
        'purchase_url',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'abv' => 'decimal:1',
            'sensory_profile' => 'array',
            'pairing_tags' => 'array',
        ];
    }

    /**
     * Get the partner beverage store associated with this label.
     */
    public function partnerPlace(): BelongsTo
    {
        return $this->belongsTo(Place::class, 'partner_place_id');
    }
}
