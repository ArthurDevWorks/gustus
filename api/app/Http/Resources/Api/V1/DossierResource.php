<?php

namespace App\Http\Resources\Api\V1;

use App\Models\CompanionProfile;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Serializes a persisted dining dossier and optional companion summary.
 */
class DossierResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $companion = $this->whenLoaded('companion');
        $companionPayload = $companion instanceof CompanionProfile
            ? $this->serializeCompanion($companion)
            : null;

        $resolvedCompanions = $this->resource->resolvedCompanions();
        $companionsPayload = $resolvedCompanions
            ->map(fn (CompanionProfile $item): array => $this->serializeCompanion($item))
            ->values()
            ->all();

        $companionCount = $resolvedCompanions->count();
        $experienceType = match (true) {
            $companionCount === 0 => 'solo',
            $companionCount === 1 => 'couple',
            default => 'group',
        };

        return [
            'id' => $this->id,
            'mode' => $this->mode,
            'experience_type' => $experienceType,
            'companion_id' => $this->companion_id,
            'companion' => $companionPayload,
            'companion_ids' => $resolvedCompanions->pluck('id')->values()->all(),
            'companions' => $companionsPayload,
            'occasion_context' => $this->occasion_context,
            'generated_payload' => $this->generated_payload ?? [],
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeCompanion(CompanionProfile $companion): array
    {
        return [
            'id' => $companion->id,
            'name' => $companion->name,
            'relationship_label' => $companion->relationship_label,
            'dietary_restrictions' => $companion->dietary_restrictions ?? [],
            'food_preferences' => $companion->food_preferences ?? [],
            'drink_preferences' => $companion->drink_preferences ?? [],
            'ambience_preferences' => $companion->ambience_preferences ?? [],
            'taste_notes' => $companion->taste_notes,
        ];
    }
}
