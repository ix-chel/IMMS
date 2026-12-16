<?php

namespace App\Policies;

use App\Models\Store;
use App\Models\StoreQR;
use App\Models\User;

class StoreQRPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('super-admin') || ($user->hasRole('admin') && $user->company_id !== null);
    }

    public function viewStoreCodes(User $user, Store $store): bool
    {
        return $user->hasRole('super-admin') || ($this->viewAny($user) && $this->sameCompany($user, $store));
    }

    public function view(User $user, StoreQR $qr): bool
    {
        return $this->viewStoreCodes($user, $qr->store);
    }

    public function generate(User $user, Store $store): bool
    {
        return $this->viewStoreCodes($user, $store) && $store->status === 'verified';
    }

    public function scan(User $user, StoreQR $qr): bool
    {
        return $user->hasRole('super-admin')
            || ($user->hasAnyRole(['admin', 'technician', 'client']) && $this->sameCompany($user, $qr->store));
    }

    private function sameCompany(User $user, Store $store): bool
    {
        return $user->company_id !== null && $user->company_id === $store->company_id;
    }
}
