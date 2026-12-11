<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
     * Get the companion profile used to tailor this dossier.
     */
    public function companion(): BelongsTo
    {
        return $this->belongsTo(CompanionProfile::class, 'companion_id');
    }
}
