<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Table extends Model
{
    protected $table = 'tables';

    protected $fillable = ['name', 'qr_token', 'status', 'capacity'];

    protected static function booted(): void
    {
        static::creating(function (Table $table) {
            if (empty($table->qr_token)) {
                $table->qr_token = Str::random(32);
            }
        });
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function releaseIfIdle(): void
    {
        $hasActiveOrder = $this->orders()
        ->whereIn('status', ['pending', 'cooking', 'served'])
        ->exists();

        if ($this->status === 'occupied' && ! $hasActiveOrder) {
            $this->update(['status' => 'available']);
        }
    }
}
