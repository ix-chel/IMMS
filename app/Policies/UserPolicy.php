<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class UserPolicy
{
    use HandlesAuthorization;

    public const ADMIN_ASSIGNABLE_ROLES = ['admin', 'technician', 'client'];

    public function viewAny(User $user): bool
    {
        return $user->hasRole('super-admin') || ($user->hasRole('admin') && $user->company_id !== null);
    }

    public function view(User $user, User $model): bool
    {
        return $this->update($user, $model);
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    public function assignRole(User $user, string $role): bool
    {
        return $user->hasRole('super-admin')
            || ($this->create($user) && in_array($role, self::ADMIN_ASSIGNABLE_ROLES, true));
    }

    public function assignCompany(User $user, ?int $companyId): bool
    {
        return $user->hasRole('super-admin')
            || ($this->create($user) && $user->company_id === $companyId);
    }

    public function update(User $user, User $model): bool
    {
        return $user->hasRole('super-admin')
            || ($this->assignCompany($user, $model->company_id)
                && $model->getRoleNames()->diff(self::ADMIN_ASSIGNABLE_ROLES)->isEmpty()
                && $model->permissions()->doesntExist());
    }

    public function delete(User $user, User $model): bool
    {
        return $user->id !== $model->id && $this->update($user, $model);
    }
}
