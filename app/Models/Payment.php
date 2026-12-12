<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    protected $fillable =[
        'order_id', 'method', 'status', 'amount', 'cash_received',
        'midtrans_order_id', 'midtrans_transaction_id',
        'midtrans_payment_type', 'raw_response',
    ];

     protected function casts(): array
     {
        return ['raw_response' => 'array'];
     }

     public function order(): BelongsTo
     {
        return $this->belongsTo(Order::class);
     }
}
