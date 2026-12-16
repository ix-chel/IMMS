<?php

namespace App\Http\Requests;

use App\Models\Feedback;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFeedbackRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Feedback::class);
    }

    public function rules(): array
    {
        $store = Rule::exists('stores', 'id');

        if (! $this->user()->hasRole('super-admin')) {
            $store->where('company_id', $this->user()->company_id);
        }

        return [
            'store_id' => ['required', 'integer', $store],
            'type' => ['required', 'string', Rule::in(Feedback::TYPES)],
            'comment' => 'required|string|min:10|max:5000',
            'admin_response' => 'prohibited',
            'status' => 'prohibited',
        ];
    }
}
