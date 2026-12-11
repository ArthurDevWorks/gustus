<?php

namespace App\Http\Resources\Api\V1;

use App\Models\City;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Serializes authenticated user details while concealing sensitive hashes and credentials.
 */
class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $city = $this->whenLoaded('city');
        $cityPayload = null;

        if ($city instanceof City) {
            $cityPayload = [
                'id' => $city->id,
                'name' => $city->name,
                'state_uf' => $city->state_uf,
            ];
        }

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'city_id' => $this->city_id,
            'city' => $cityPayload,
            'membership_tier' => $this->membership_tier,
            'has_cpf' => ! empty($this->cpf_hash),
        ];
    }
}
