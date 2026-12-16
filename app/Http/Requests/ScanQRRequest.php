<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ScanQRRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $input = $this->input('qr_code');

        if (is_string($input) && strlen($input) <= 2048
            && in_array(parse_url($input, PHP_URL_SCHEME), ['http', 'https'], true)
            && preg_match('~/scan/store-qr/([A-Za-z0-9]{32})$~D', (string) parse_url($input, PHP_URL_PATH), $matches)) {
            $this->merge(['qr_code' => $matches[1]]);
        }
    }

    public function rules(): array
    {
        return [
            'qr_code' => 'required|string|max:255',
            'notes' => 'nullable|string|max:1000',
        ];
    }
}
