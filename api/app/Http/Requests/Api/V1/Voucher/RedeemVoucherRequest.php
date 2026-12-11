<?php

namespace App\Http\Requests\Api\V1\Voucher;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates voucher redemption requests with optional on-demand CPF and curator attribution.
 */
class RedeemVoucherRequest extends FormRequest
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
            'benefit_id' => ['required', 'uuid', 'exists:benefits,id'],
            'cpf' => ['nullable', 'string', 'max:20'],
            'curator_id' => ['nullable', 'uuid', 'exists:curators,id'],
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
            'benefit_id.required' => 'Selecione uma cortesia válida para resgatar.',
            'benefit_id.uuid' => 'Identificador de cortesia inválido.',
            'benefit_id.exists' => 'A cortesia selecionada não foi encontrada.',
            'curator_id.exists' => 'O curador informado não foi encontrado.',
        ];
    }
}
