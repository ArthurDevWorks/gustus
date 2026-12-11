<?php

namespace App\Http\Requests\Api\V1\Companion;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates partial or full updates to an existing companion sensory profile.
 */
class UpdateCompanionRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'relationship_label' => ['nullable', 'string', 'max:60'],
            'birth_date' => ['nullable', 'date'],
            'anniversary_date' => ['nullable', 'date'],
            'dietary_restrictions' => ['nullable', 'array'],
            'dietary_restrictions.*' => ['string', 'max:60'],
            'food_preferences' => ['nullable', 'array', 'max:20'],
            'food_preferences.*' => ['string', 'max:60'],
            'drink_preferences' => ['nullable', 'array'],
            'drink_preferences.*' => ['string', 'max:60'],
            'ambience_preferences' => ['nullable', 'array'],
            'ambience_preferences.*' => ['string', 'max:60'],
            'taste_notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
