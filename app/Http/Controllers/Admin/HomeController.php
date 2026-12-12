<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Table;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function __invoke()
    {
        $today = [now()->startOfDay(), now()->endOfDay()];

        $active = Order::whereIn('status', ['pending', 'cooking', 'served'])
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $completed = Order::where('status', 'completed')->whereBetween('created_at', $today);

        $topMenus = OrderItem::join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('menus', 'menus.id', '=', 'order_items.menu_id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.created_at', $today)
            ->selectRaw('menus.name, SUM(order_items.qty) as total_qty')
            ->groupBy('menus.id', 'menus.name')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get();

        return Inertia::render('Admin/Home', [
            'active' => [
                'pending' => (int) ($active['pending'] ?? 0),
                'cooking' => (int) ($active['cooking'] ?? 0),
                'served' => (int) ($active['served'] ?? 0),
            ],
            'tables' => [
                'occupied' => Table::where('status', 'occupied')->count(),
                'total' => Table::count(),
            ],
            'sales' => [
                'omzet' => (float) (clone $completed)->sum('total'),
                'transaksi' => (clone $completed)->count(),
            ],
            'unavailable_menus' => Menu::where('is_available', false)->count(),
            'top_menus' => $topMenus,
        ]);
    }
}
