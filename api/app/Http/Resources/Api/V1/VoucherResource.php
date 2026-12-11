<?php

namespace App\Http\Resources\Api\V1;

use App\Models\Benefit;
use App\Models\Partner;
use App\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Serializes a claimed voucher ticket with derived expiration status and venue actions.
 */
class VoucherResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $benefit = $this->benefit;
        $partner = $benefit?->partner;
        $place = $partner?->place;

        $derivedStatus = $this->status;

        if ($derivedStatus === 'active' && $this->expires_at?->isPast()) {
            $derivedStatus = 'expired';
        }

        return [
            'id' => $this->id,
            'code' => $this->code,
            'qr_token' => $this->qr_token,
            'status' => $derivedStatus,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'redeemed_at' => $this->redeemed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'benefit' => $this->formatBenefit($benefit),
            'place' => $this->formatPlace($place, $partner),
        ];
    }

    /**
     * Serialize the courtesy benefit details without exposing partner secrets.
     *
     * @return array<string, mixed>|null
     */
    private function formatBenefit(?Benefit $benefit): ?array
    {
        if (! $benefit instanceof Benefit) {
            return null;
        }

        return [
            'id' => $benefit->id,
            'title' => $benefit->title,
            'rules_text' => $benefit->rules_text,
            'valid_days' => array_values($benefit->valid_days ?? []),
        ];
    }

    /**
     * Serialize the partner venue summary with WhatsApp and map navigation URLs.
     *
     * @return array<string, mixed>|null
     */
    private function formatPlace(?Place $place, ?Partner $partner): ?array
    {
        if (! $place instanceof Place) {
            return null;
        }

        $regionName = $place->region?->name ?? '';
        $cityName = $place->region?->city?->name ?? '';
        $queryParts = array_filter([$place->name, $place->address, $regionName, $cityName]);
        $encodedQuery = rawurlencode(implode(', ', $queryParts));

        $googleMapsUrl = "https://www.google.com/maps/search/?api=1&query={$encodedQuery}";

        $wazeUrl = ($place->latitude !== null && $place->longitude !== null)
            ? sprintf('https://waze.com/ul?ll=%s,%s&navigate=yes', $place->latitude, $place->longitude)
            : "https://waze.com/ul?q={$encodedQuery}&navigate=yes";

        $rawWhatsapp = preg_replace('/\D+/', '', (string) ($partner?->contact_whatsapp ?? ''));

        return [
            'id' => $place->id,
            'name' => $place->name,
            'slug' => $place->slug,
            'address' => $place->address,
            'region_name' => $regionName,
            'whatsapp' => $rawWhatsapp !== '' ? $rawWhatsapp : null,
            'google_maps_url' => $googleMapsUrl,
            'waze_url' => $wazeUrl,
        ];
    }
}
