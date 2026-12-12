<?php

namespace App\Http\Controllers\Dapur;

use App\Events\OrderUpdate;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;

class KitchenController extends Controller
{
    public function index()
    {
        $orders = Order::with(['table', 'items.menu'])
            ->whereIn('status', ['pending', 'cooking'])
            ->oldest()
            ->get();

        return Inertia::render('Dapur/Index', [
            'orders' => $orders,
        ]);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:cooking,served'],
        ]);

        $allowed = [
            'pending' => ['cooking'],
            'cooking' => ['served'],
        ];

        // kalau statusnya sudah berubah, abaikan dan muat ulang halaman
        if (! in_array($validated['status'], $allowed[$order->status] ?? [], true)) {
            return back();
        }

        $order->update(['status' => $validated['status']]);

        broadcast(new OrderUpdate($order))->toOthers();

        return back();
    }
}
