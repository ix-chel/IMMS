<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\User;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request): InertiaResponse
    {
        $this->authorize('viewAny', User::class);

        $query = User::with(['roles', 'company']);

        if (! $request->user()->hasRole('super-admin')) {
            $query->where('company_id', $request->user()->company_id)
                ->whereDoesntHave('roles', fn ($roles) => $roles->where('name', 'super-admin'));
        }

        // Filter berdasarkan pencarian
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('email', 'like', "%{$request->search}%");
            });
        }

        // Filter berdasarkan role
        if ($request->role) {
            $query->whereHas('roles', function ($q) use ($request) {
                $q->where('name', $request->role);
            });
        }

        // Filter berdasarkan perusahaan
        if ($request->company_id) {
            $query->where('company_id', $request->company_id);
        }

        $users = $query->paginate(10)->withQueryString();

        // Format data users untuk menghindari masalah dengan objek role
        $formattedUsers = $users->through(function ($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name')->toArray(),
                'company' => $user->company ? [
                    'id' => $user->company->id,
                    'name' => $user->company->name,
                ] : null,
            ];
        });

        return Inertia::render('users/index', [
            'users' => $formattedUsers,
            'filters' => $request->only(['search', 'role', 'company_id']),
            'roles' => $this->assignableRoles(),
            'companies' => $this->assignableCompanies($request->user()),
        ]);
    }

    public function create(Request $request): InertiaResponse
    {
        $this->authorize('create', User::class);

        return Inertia::render('users/create', [
            'roles' => $this->assignableRoles(),
            'companies' => $this->assignableCompanies($request->user()),
            'defaultCompanyId' => $request->user()->hasRole('super-admin') ? null : $request->user()->company_id,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', User::class);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'role' => ['required', 'string', Rule::exists('roles', 'name')->where('guard_name', 'web')],
            'company_id' => 'nullable|integer|exists:companies,id',
        ]);

        $companyId = $this->authorizeAssignments($request->user(), $validated);

        DB::transaction(function () use ($validated, $companyId): void {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'company_id' => $companyId,
            ]);
            $user->assignRole($validated['role']);
        });

        return redirect()->route('users.index')
            ->with('message', 'User berhasil dibuat.');
    }

    public function edit(Request $request, User $user): InertiaResponse
    {
        $this->authorize('update', $user);

        return Inertia::render('users/edit', [
            'user' => $user->load('roles'),
            'roles' => $this->assignableRoles(),
            'companies' => $this->assignableCompanies($request->user()),
        ]);
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,'.$user->id,
            'password' => ['nullable', 'confirmed', Rules\Password::defaults()],
            'role' => ['required', 'string', Rule::exists('roles', 'name')->where('guard_name', 'web')],
            'company_id' => 'nullable|integer|exists:companies,id',
        ]);

        DB::transaction(function () use ($request, $user, $validated): void {
            $target = User::lockForUpdate()->findOrFail($user->id);
            $this->authorize('update', $target);
            $companyId = $this->authorizeAssignments($request->user(), $validated, $target);

            $target->fill([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'company_id' => $companyId,
            ]);
            if (! empty($validated['password'])) {
                $target->password = Hash::make($validated['password']);
            }
            $target->save();
            $target->syncRoles([$validated['role']]);
        });

        return redirect()->route('users.index')
            ->with('message', 'User berhasil diperbarui.');
    }

    public function destroy(User $user): RedirectResponse
    {
        DB::transaction(function () use ($user): void {
            $target = User::lockForUpdate()->findOrFail($user->id);
            $this->authorize('delete', $target);
            $target->delete();
        });

        return redirect()->route('users.index')
            ->with('message', 'User berhasil dihapus.');
    }

    private function authorizeAssignments(User $actor, array $validated, ?User $target = null): ?int
    {
        $this->authorize('assignRole', [User::class, $validated['role']]);

        $companyId = array_key_exists('company_id', $validated)
            ? $validated['company_id']
            : ($target ? $target->company_id : $actor->company_id);
        $companyId = $companyId === null ? null : (int) $companyId;
        $this->authorize('assignCompany', [User::class, $companyId]);

        return $companyId;
    }

    private function assignableRoles(): Collection
    {
        return Role::where('guard_name', 'web')->get()
            ->filter(fn (Role $role) => Gate::allows('assignRole', [User::class, $role->name]))
            ->map(fn (Role $role) => ['value' => $role->name, 'label' => ucfirst($role->name)])
            ->values();
    }

    private function assignableCompanies(User $actor): Collection
    {
        return Company::query()
            ->when(! $actor->hasRole('super-admin'), fn ($companies) => $companies->whereKey($actor->company_id))
            ->orderBy('name')->get(['id', 'name']);
    }
}
