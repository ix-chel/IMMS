<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Spatie\Permission\Models\Role;

class CreateSuperAdmin extends Command
{
    protected $signature = 'imms:create-super-admin {email} {--name=Super Admin}';

    protected $description = 'Create a new super-admin account using an interactive password prompt';

    public function handle(): int
    {
        if (! $this->input->isInteractive()) {
            $this->error('Run this command in an interactive terminal.');

            return self::FAILURE;
        }

        $attributes = [
            'email' => strtolower(trim($this->argument('email'))),
            'name' => trim($this->option('name')),
        ];
        $validator = Validator::make($attributes, [
            'email' => 'required|email|max:255|unique:users,email',
            'name' => 'required|string|max:255',
        ]);
        if ($validator->fails()) {
            $this->error($validator->errors()->first());

            return self::FAILURE;
        }

        $role = Role::findByName('super-admin', 'web');
        $password = $this->secret('Unique password (at least 16 characters)', false);
        if (! is_string($password) || mb_strlen(trim($password)) < 16 || strlen($password) > 72) {
            $this->error('Use a password of at least 16 characters and at most 72 bytes.');

            return self::FAILURE;
        }

        if ($password !== $this->secret('Confirm password', false)) {
            $this->error('The passwords do not match.');

            return self::FAILURE;
        }

        try {
            DB::transaction(function () use ($attributes, $password, $role): void {
                $user = new User($attributes + ['password' => $password]);
                $user->email_verified_at = now();
                $user->save();
                $user->assignRole($role);
            });
        } catch (UniqueConstraintViolationException) {
            $this->error('That email is already in use.');

            return self::FAILURE;
        }

        $this->info('Super-admin account created.');

        return self::SUCCESS;
    }
}
