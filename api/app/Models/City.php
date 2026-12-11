<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Geographic city entity used to decouple curation data by market.
 */
class City extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'state_uf',
        'is_active',
        'center_lat',
        'center_lng',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'center_lat' => 'decimal:8',
            'center_lng' => 'decimal:8',
        ];
    }

    /**
     * Get the regions that belong to this city.
     */
    public function regions(): HasMany
    {
        return $this->hasMany(Region::class);
    }

    /**
     * Get the users registered in this city.
     */
    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Get the curated collections published for this city.
     */
    public function collections(): HasMany
    {
        return $this->hasMany(Collection::class);
    }
}
