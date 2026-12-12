<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('orders', function ($user) {
    return in_array($user->role, ['admin', 'kasir', 'dapur'], true);
});
