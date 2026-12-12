<?php

namespace App\Http\Controllers\QrOrder;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\MenuCategory;
use App\Models\Order;
use App\Models\Table;
use App\Events\OrderUpdate;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class QrOrderController extends Controller
{
    public function menu(string $token)
    {
        $table = Table::where('qr_token', $token)->firstOrFail();

        $categories = MenuCategory::with(['menus' => function ($q) {
            $q->where('is_available', true);
        }])->orderBy('sort_order')->get();

        return Inertia::render('QrOrder/Menu', [
            'table' => $table->only('id', 'name'),
            'token' => $token,
            'categories' => $categories,
        ]);
    }

    public function store(Request $request, string $token)
    {
        $table = Table::where('qr_token', $token)-> firstOrFail();

        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.menu_id' => ['required', Rule::exists('menus', 'id')->where('is_available', true)],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:20'],
            'items.*.note' => ['nullable', 'string', 'max:255'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $order = Order::create([
            'table_id' => $table->id,
            'order_type' => 'qr',
            'service_type' => 'dine_in',
            'status' => 'pending',
            'note' => $validated['note'] ?? null,
        ]);

        foreach ($validated['items'] as $item) {
            $menu = Menu::findOrFail($item['menu_id']);

            // harga diambil dari database, bukan dari data public yang ada di Internet
            $order->items()->create([
                'menu_id' => $menu->id,
                'qty' => $item['qty'],
                'price' => $menu->price,
                'note' => $item['note'] ?? null,
            ]);
        }

        $order->load('items');
        $order->recalculatedTotals();

        $table->update(['status' => 'occupied']);

        broadcast(new OrderUpdate($order))->toOthers();

        return redirect()->route('qr-order.status', ['token' => $token, 'order' => $order->id]);
    }

    public function status(string $token, Order $order)
    {
        $table = Table::where('qr_token', $token)->firstOrFail();

        // pastikan order ini memang milik meja tersebut
        abort_if($order->table_id !== $table->id, 404);

        $order->load('items.menu');

        return Inertia::render('QrOrder/Status', [
            'token' => $token,
            'order' => $order,
        ]);
    }
}
