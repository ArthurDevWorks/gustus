<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Signed city itinerary authored by a local curator.
 */
class Collection extends Model
{
    use HasUuids;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'curator_id',
        'city_id',
        'title',
        'subtitle',
        'cover_image_url',
        'places_order',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'places_order' => 'array',
        ];
    }

    /**
     * Get the curator who authored this collection.
     */
    public function curator(): BelongsTo
    {
        return $this->belongsTo(Curator::class);
    }

    /**
     * Get the city this collection belongs to.
     */
    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }
}
