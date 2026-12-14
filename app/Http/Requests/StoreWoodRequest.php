<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWoodRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            // The log must still exist (not deleted in another tab meanwhile).
            'pallet_log_id' => ['required', 'integer', Rule::exists('pallet_logs', 'id')->whereNull('deleted_at')],
            'sub_log' => ['required', 'string', 'not_in:null,undefined'],
            'length' => ['required', 'numeric', 'gt:0'],
            'width' => ['required', 'numeric', 'gt:0'],
            'sheets' => ['required', 'numeric', 'gt:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'pallet_log_id.exists' => 'The selected log no longer exists. Reload the pallet and choose a log.',
            'sub_log.required' => 'Sub log is required',
            'sub_log.not_in' => 'Sub log is required',
        ];
    }
}
