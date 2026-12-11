<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * Curated beverage catalog entry covering original labels and signature drinks.
 */
class Beverage extends Model
{
    use HasUuids;

    public const KIND_ORIGINAL = 'original';

    public const KIND_DRINK = 'drink';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'slug',
        'category',
        'kind',
        'style_or_grape',
        'origin',
        'vintage_or_age',
        'abv',
        'ideal_temp',
        'glassware',
        'sensory_profile',
        'tasting_ritual',
        'history',
        'ingredients',
        'pairing_tags',
        'partner_place_id',
        'purchase_url',
        'image_url',
        'bottle_image_url',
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
            'ingredients' => 'array',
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

    /**
     * Get the partner establishments in Brasília offering this drink or label.
     */
    public function offeringPlaces(): BelongsToMany
    {
        return $this->belongsToMany(Place::class, 'beverage_places', 'beverage_id', 'place_id')
            ->withTimestamps();
    }

    /**
     * Get the recommended original beverages ideal for preparing this drink.
     */
    public function recommendedBaseBeverages(): BelongsToMany
    {
        return $this->belongsToMany(
            self::class,
            'beverage_base_recommendations',
            'drink_id',
            'base_beverage_id'
        )
            ->withPivot(['note', 'sort_order'])
            ->withTimestamps()
            ->orderBy('beverage_base_recommendations.sort_order');
    }

    /**
     * Get the drinks where this original beverage is recommended as a base spirit or wine.
     */
    public function usedInDrinks(): BelongsToMany
    {
        return $this->belongsToMany(
            self::class,
            'beverage_base_recommendations',
            'base_beverage_id',
            'drink_id'
        )
            ->withPivot(['note', 'sort_order'])
            ->withTimestamps()
            ->orderBy('name');
    }
}
