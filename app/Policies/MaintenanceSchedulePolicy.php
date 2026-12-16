<?php

namespace App\Policies;

use App\Models\MaintenanceSchedule;
use App\Models\User;

class MaintenanceSchedulePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['super-admin', 'admin', 'technician']);
    }

    public function view(User $user, MaintenanceSchedule $schedule): bool
    {
        return $this->canAccessSchedule($user, $schedule);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['super-admin', 'admin']);
    }

    public function update(User $user, MaintenanceSchedule $schedule): bool
    {
        return $this->canAccessSchedule($user, $schedule);
    }

    public function delete(User $user, MaintenanceSchedule $schedule): bool
    {
        return $user->hasAnyRole(['super-admin', 'admin']);
    }

    private function canAccessSchedule(User $user, MaintenanceSchedule $schedule): bool
    {
        return $user->hasAnyRole(['super-admin', 'admin'])
            || ($user->hasRole('technician') && $schedule->user_id === $user->id);
    }
}
