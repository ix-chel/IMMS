<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Feedback extends Model
{
    use HasFactory, SoftDeletes;

    public const TYPES = ['complaint', 'suggestion', 'praise'];

    public const STATUSES = ['pending', 'in_progress', 'resolved', 'closed'];

    protected $fillable = [
        'user_id',
        'store_id',
        'title',
        'message',
        'type',
        'status',
        'admin_response',
        'responded_at',
    ];

    protected $casts = [
        'responded_at' => 'datetime',
    ];

    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        if ($user->hasRole('super-admin')) {
            return $query;
        }

        $query->whereHas('store', fn (Builder $stores) => $stores->where('company_id', $user->company_id));

        if ($user->hasRole('admin') && $user->company_id !== null) {
            return $query->whereHas('user', fn (Builder $users) => $users->where('company_id', $user->company_id));
        }

        return $query->where('user_id', $user->id);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function store()
    {
        return $this->belongsTo(Store::class);
    }
}
