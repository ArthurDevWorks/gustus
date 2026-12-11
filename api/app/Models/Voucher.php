<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Claimed courtesy voucher with unique code and QR verification token.
 */
class Voucher extends Model
{
    use HasUuids;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'benefit_id',
        'curator_id',
        'code',
        'qr_token',
        'status',
        'expires_at',
        'redeemed_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'redeemed_at' => 'datetime',
        ];
    }

    /**
     * Get the user who owns this voucher.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the courtesy benefit redeemed by this voucher.
     */
    public function benefit(): BelongsTo
    {
        return $this->belongsTo(Benefit::class);
    }

    /**
     * Get the curator attributed to this voucher, if any.
     */
    public function curator(): BelongsTo
    {
        return $this->belongsTo(Curator::class);
    }
}
