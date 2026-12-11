<?php

namespace App\Http\Requests\Api\V1\Dossier;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validates dossier generation requests across home, out, and both modes while enforcing companion ownership.
 */
class StoreDossierRequest extends FormRequest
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
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $userId = $this->user()?->id;

        $ownerRule = Rule::exists('companion_profiles', 'id')->where(static function ($query) use ($userId): void {
            $query->where('user_id', $userId);
        });

        return [
            'mode' => ['required', 'string', Rule::in(['home', 'out', 'both'])],
            'companion_id' => [
                'nullable',
                'uuid',
                $ownerRule,
            ],
            'companion_ids' => ['nullable', 'array'],
            'companion_ids.*' => [
                'required',
                'uuid',
                $ownerRule,
            ],
            'occasion_context' => ['nullable', 'string', 'max:1000'],
            'region_id' => ['nullable', 'integer', 'exists:regions,id'],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
        ];
    }

    /**
     * Custom validation messages in Portuguese.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'companion_id.exists' => 'O acompanhante selecionado não pertence ao seu perfil.',
            'companion_ids.*.exists' => 'Um dos acompanhantes selecionados não pertence ao seu perfil.',
            'region_id.exists' => 'A região selecionada não está disponível no catálogo.',
        ];
    }
}
