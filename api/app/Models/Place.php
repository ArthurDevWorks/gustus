<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Curated restaurant or beverage store location.
 */
class Place extends Model
{
    use HasUuids;

    public const TYPE_RESTAURANT = 'restaurant';

    public const TYPE_BEVERAGE_STORE = 'beverage_store';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'region_id',
        'google_place_id',
        'name',
        'slug',
        'place_type',
        'cuisine_type',
        'price_tier',
        'ambience_tags',
        'dietary_support',
        'latitude',
        'longitude',
        'rating',
        'is_partner',
        'address',
        'description',
        'image_url',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_tier' => 'integer',
            'ambience_tags' => 'array',
            'dietary_support' => 'array',
            'latitude' => 'decimal:8',
            'longitude' => 'decimal:8',
            'rating' => 'decimal:1',
            'is_partner' => 'boolean',
        ];
    }

    /**
     * Get the region where this place is located.
     */
    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    /**
     * Get the partner account linked to this place.
     */
    public function partner(): HasOne
    {
        return $this->hasOne(Partner::class);
    }

    /**
     * Get the beverages supplied or fulfilled by this place.
     */
    public function beverages(): HasMany
    {
        return $this->hasMany(Beverage::class, 'partner_place_id');
    }

    /**
     * Get curated beverages and drinks offered on-premise by this establishment.
     */
    public function offeredBeverages(): BelongsToMany
    {
        return $this->belongsToMany(Beverage::class, 'beverage_places', 'place_id', 'beverage_id')
            ->withTimestamps();
    }
}
