<?php

namespace App\Http\Controllers\Kasir;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\MidtransService;
use App\Events\OrderUpdate;
use App\Models\Menu;
use App\Models\MenuCategory;
use App\Models\Payment;
use App\Models\Table;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PosController extends Controller
{
        public function index()
    {
        $orders = Order::with(['table', 'items.menu'])
            ->whereIn('status', ['pending', 'cooking', 'served'])
            ->latest()
            ->get();

        $today = [now()->startOfDay(), now()->endOfDay()];
        $paid = Payment::where('status', 'settlement')->whereBetween('updated_at', $today);

        return Inertia::render('Kasir/Index', [
            'orders' => $orders,
            'summary' => [
                'tables' => [
                    'occupied' => Table::where('status', 'occupied')->count(),
                    'total' => Table::count(),
                ],
                'payments' => [
                    'tunai' => (float) (clone $paid)->where('method', 'cash')->sum('amount'),
                    'midtrans' => (float) (clone $paid)->where('method', 'midtrans')->sum('amount'),
                    'transaksi' => (clone $paid)->count(),
                ],
            ],
        ]);
    }

    public function createOrder()
    {
        $categories = MenuCategory::with(['menus' => function ($q) {
            $q->where('is_available', true);
        }])->orderBy('sort_order')->get();

        return Inertia::render('Kasir/CreateOrder', [
            'categories' => $categories,
        ]);
    }

    public function storeOrder(Request $request)
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:30'],
            'items.*.menu_id' => ['required', Rule::exists('menus', 'id')->where('is_available', true)],
            'items.*.qty' => ['required', 'integer', 'min:1', 'max:20'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

    $order = Order::create([
        'table_id' => null,
        'user_id' => $request->user()->id,
        'order_type' => 'kasir',
        'service_type' => 'takeaway',
        'status' => 'pending',
        'note' => $validated['note'] ?? null,
    ]);

    foreach ($validated['items'] as $item) {
        $menu = Menu::findOrFail($item['menu_id']);

        $order->items()->create([
            'menu_id' => $menu->id,
            'qty' => $item['qty'],
            'price' => $menu->price,
        ]);
    }

    $order->load('items');
    $order->recalculatedTotals();

    broadcast(new OrderUpdate($order))->toOthers();

    return redirect()->route('kasir.index')->with('success', 'Pesanan take away berhasil dibuat.');
    }

    public function updateStatus(Request $request, Order $order, MidtransService $midtrans)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:cooking,served,cancelled'],
        ]);

        $allowed = [
            'pending' => ['cooking', 'cancelled'],
            'cooking' => ['served', 'cancelled'],
            'served' => ['cancelled'],
        ];

        if (! in_array($validated['status'], $allowed[$order->status] ?? [], true)) {
            return back()->with('error', 'Status pesanan sudah berubah, halaman diperbarui.');
        }

        if ($validated['status'] === 'cancelled') {
            $previous = $order->payment;

            if ($previous && $previous->method === 'midtrans' && $previous->midtrans_order_id) {
                $state = $midtrans->closePreviousAttempt($previous->midtrans_order_id);

                if ($state === 'paid') {
                    return $this->checkMidtransStatus($order, $midtrans)
                        ->with('success', 'Pesanan ini sudah dibayar lewat Midtrans, jadi tidak dibatalkan. Pesanan ditandai lunas.');
                }

                if ($state === 'blocked') {
                    return back()->with('error', 'Tagihan Midtrans belum bisa dibatalkan. Tunggu sebentar, lalu coba lagi.');
                }
            }
        }

        $order->update(['status' => $validated['status']]);

        if ($validated['status'] === 'cancelled') {
            $order->table?->releaseIfIdle();
        }

        broadcast(new OrderUpdate($order))->toOthers();

        return back();
    }

    public function payCash(Request $request, Order $order, MidtransService $midtrans) //fungsi pembayaran cash/tunai
    {
        // cegah pembayaran ganda
        abort_if($order->payment()->where('status', 'settlement')->exists(), 422, 'Pesanan ini sudah dibayar.');

        $previous = $order->payment;

        if ($previous && $previous->method === 'midtrans' && $previous->midtrans_order_id) {
            $state = $midtrans->closePreviousAttempt($previous->midtrans_order_id);

            if ($state === 'paid') {
                // pelanggan ternyata sudah membayar lewat Midtrans = LUNAS
                $this->syncMidtransPayment($order, $midtrans);

                throw ValidationException::withMessages([
                    'cash_received' => 'Pelanggan sudah membayar lewat Midtrans, pesanan ini sudah lunas. Jangan terima uang tunai.',
                ]);
            }

            if ($state === 'blocked') {
                throw ValidationException::withMessages([
                    'cash_received' => 'Tagihan Midtrans sebelumnya belum bisa dibatalkan. Tunggu sebentar, lalu coba lagi.',
                ]);
            }
        }

        $validated = $request->validate([
            'cash_received' => ['required', 'numeric', 'min:' . $order->total],
        ]);

        $order->payment()->updateOrCreate([], [
            'method' => 'cash',
            'status' => 'settlement',
            'amount' => $order->total,
            'cash_received' => $validated['cash_received'],
        ]);

        $order->update(['status' => 'completed']);
        $order->table?->releaseIfIdle();
        broadcast(new OrderUpdate($order))->toOthers();

        return back();
    }

    public function payMidtrans(Order $order, MidtransService $midtrans) //fungsi pembayaran lewat midtrans
    {
        abort_if($order->payment()->where('status', 'settlement')->exists(), 422, 'Pesanan ini sudah dibayar.');

        $previous = $order->payment;

        if ($previous && $previous->method === 'midtrans' && $previous->midtrans_order_id) {
            $state = $midtrans->closePreviousAttempt($previous->midtrans_order_id);

            if ($state === 'paid') {
                $this->syncMidtransPayment($order, $midtrans);
                return back()->with('success', 'Pembayaran sebelumnya sudah berhasil, pesanan ditandai lunas. Pelanggan tidak perlu membayar lagi.');
            }

            if ($state === 'blocked') {
                return back()->with('error', 'Tagihan Midtrans sebelumnya belum bisa dibatalkan. Tunggu sebentar, lalu coba lagi.');
            }
        }

        $result = $midtrans->createSnapToken($order);

        return back()->with('snap_token', $result['snap_token']);
    }

    private function syncMidtransPayment(Order $order, MidtransService $midtrans): string
    {
        $payment = $order->payment;

        abort_if(! $payment || ! $payment->midtrans_order_id, 404, 'Belum ada transaksi Midtrans untuk pesanan ini.');

        $result = $midtrans->checkStatus($payment->midtrans_order_id);

        $statusMap = [
            'capture' => 'settlement',
            'settlement' => 'settlement',
            'pending' => 'pending',
            'deny' => 'deny',
            'cancel' => 'cancel',
            'expire' => 'expire',
            'refund' => 'refund',
        ];

        $newStatus = $statusMap[$result['transaction_status'] ?? ''] ?? $payment->status;

        $payment->update([
            'status' => $newStatus,
            'midtrans_transaction_id' => $result['transaction_id'] ?? null,
            'midtrans_payment_type' => $result['payment_type'] ?? null,
            'raw_response' => $result,
        ]);

        if ($newStatus === 'settlement') {
            $order->update(['status' => 'completed']);
            $order->table?->releaseIfIdle();
            broadcast(new OrderUpdate($order))->toOthers();
        }

        return $newStatus;
    }

    public function checkMidtransStatus(Order $order, MidtransService $midtrans)
    {
        $status = $this->syncMidtransPayment($order, $midtrans);

        $messages = [
            'settlement' => 'Pembayaran Midtrans berhasil, pesanan ditandai lunas.',
            'pending' => 'Pembayaran Midtrans masih menunggu. Cek lagi setelah pelanggan membayar.',
            'expire' => 'Tagihan Midtrans sudah kedaluwarsa. Klik Midtrans untuk membuat yang baru.',
            'cancel' => 'Tagihan Midtrans dibatalkan. Klik Midtrans untuk membuat yang baru.',
            'deny' => 'Pembayaran ditolak. Klik Midtrans untuk mencoba lagi.',
        ];

        $message = $messages[$status] ?? 'Status pembayaran: ' . $status;

        if (in_array($status, ['expire', 'cancel', 'deny'], true)) {
            return back()->with('error', $message);
        }

        return back()->with('success', $message);
    }
}
