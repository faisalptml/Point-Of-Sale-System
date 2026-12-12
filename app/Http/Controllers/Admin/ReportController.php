<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class ReportController extends Controller
{
     public function index(Request $request)
    {
        $from = $request->input('from')
            ? Carbon::parse($request->input('from'))->startOfDay()
            : now()->startOfMonth();

        $to = $request->input('to')
            ? Carbon::parse($request->input('to'))->endOfDay()
            : now()->endOfDay();

        $completedOrders = Order::where('status', 'completed')
            ->whereBetween('created_at', [$from, $to]);

        // Ringkasan
        $summary = [
            'total_omzet' => (clone $completedOrders)->sum('total'),
            'total_transaksi' => (clone $completedOrders)->count(),
        ];

        // Penjualan per hari
        $dailySales = (clone $completedOrders)
            ->selectRaw('DATE(created_at) as tanggal, SUM(total) as omzet, COUNT(*) as jumlah_transaksi')
            ->groupBy('tanggal')
            ->orderBy('tanggal')
            ->get();

        // Menu terlaris
        $topMenus = OrderItem::join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('menus', 'menus.id', '=', 'order_items.menu_id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.created_at', [$from, $to])
            ->selectRaw('menus.name, SUM(order_items.qty) as total_qty, SUM(order_items.qty * order_items.price) as total_omzet')
            ->groupBy('menus.id', 'menus.name')
            ->orderByDesc('total_qty')
            ->limit(10)
            ->get();

        return Inertia::render('Admin/Reports/Index', [
            'summary' => $summary,
            'dailySales' => $dailySales,
            'topMenus' => $topMenus,
            'filters' => [
                'from' => $from->toDateString(),
                'to' => $to->toDateString(),
            ],
        ]);
    }
}
