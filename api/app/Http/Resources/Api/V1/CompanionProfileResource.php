<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Serializes companion sensory profile data for the Curator Hub and dossier endpoints.
 */
class CompanionProfileResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'name' => $this->name,
            'relationship_label' => $this->relationship_label,
            'birth_date' => $this->birth_date?->format('Y-m-d'),
            'anniversary_date' => $this->anniversary_date?->format('Y-m-d'),
            'dietary_restrictions' => $this->dietary_restrictions ?? [],
            'food_preferences' => $this->food_preferences ?? [],
            'drink_preferences' => $this->drink_preferences ?? [],
            'ambience_preferences' => $this->ambience_preferences ?? [],
            'taste_notes' => $this->taste_notes,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
