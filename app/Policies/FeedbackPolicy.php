<?php

namespace App\Policies;

use App\Models\Feedback;
use App\Models\User;

class FeedbackPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Feedback $feedback): bool
    {
        return Feedback::visibleTo($user)->whereKey($feedback->id)->exists();
    }

    public function create(User $user): bool
    {
        return $user->hasRole('super-admin') || $user->company_id !== null;
    }

    public function moderate(User $user, Feedback $feedback): bool
    {
        return $user->hasAnyRole(['super-admin', 'admin']) && $this->view($user, $feedback);
    }

    public function delete(User $user, Feedback $feedback): bool
    {
        return ($user->id === $feedback->user_id || $user->hasAnyRole(['super-admin', 'admin']))
            && $this->view($user, $feedback);
    }
}
