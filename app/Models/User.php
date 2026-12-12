<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'role'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Helper Method
    public function isAdmin(): bool {
        return $this->role === 'admin';
    }

    public function isKasir(): bool {
        return $this->role === 'kasir';
    }

    public function isDapur(): bool {
        return $this->role === 'dapur';
    }

    public function homeRoute(): string
    {
        return match ($this->role) {
            'admin' => 'admin.home',
            'dapur' => 'dapur.index',
            default => 'kasir.index',
        };
    }
}
