<?php

namespace App\Services;

use App\Models\Order;
use Midtrans\Config;
use Midtrans\Snap;
use Midtrans\Transaction;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey = config('midtrans.server_key');
        Config::$isProduction = config('midtrans.is_production');
        Config::$isSanitized = true;
        Config::$is3ds = true;
    }

    public function createSnapToken(Order $order): array
    {
        $midtransOrderId = $order->order_number . '-' . time();

        $params = [
            'transaction_details' => [
                'order_id' => $midtransOrderId,
                'gross_amount' => (int) $order->total,
            ],
            'customer_details' => [
                'first_name' => $order->table->name ?? 'Pelanggan',
            ],
        ];

        $snapToken = Snap::getSnapToken($params);

        $order->payment()->updateOrCreate([], [
            'method' => 'midtrans',
            'status' => 'pending',
            'amount' => $order->total,
            'midtrans_order_id' => $midtransOrderId,
        ]);

        return ['snap_token' => $snapToken, 'midtrans_order_id' => $midtransOrderId];
    }

    public function isValidSignature(array $payload): bool
    {
        $expected = hash('sha512',
            ($payload['order_id'] ?? '').
            ($payload['status_code'] ?? '').
            ($payload['gross_amount'] ?? '').
            config('midtrans.server_key')
        );

        return hash_equals($expected, (string) ($payload['signature_key'] ?? ''));
    }

    public function checkStatus(string $midtransOrderId): array
    {
        return (array) Transaction::status($midtransOrderId);
    }

    public function closePreviousAttempt(string $midtransOrderId): string
    {
        $status = $this->safeStatus($midtransOrderId);

        // belum ada transaksi di Midtrans
        if ($status === null) {
            return 'closed';
        }

        $current = $status['transaction_status'] ?? '';

        if (in_array($current, ['capture', 'settlement'], true)) {
            return 'paid';
        }

        if ($current !== 'pending') {
            return 'closed'; // expire, cancel, deny, dan sejenisnya
        }

        try {
            Transaction::cancel($midtransOrderId);
        } catch (\Throwable $e) {
            // status mungkin berubah tepat saat dibatalkan
        }

        $again = $this->safeStatus($midtransOrderId);
        $now = $again['transaction_status'] ?? '';

        if (in_array($now, ['capture', 'settlement'], true)) {
            return 'paid';
        }

        return $now === 'pending' ? 'blocked' : 'closed';
    }

    private function safeStatus(string $midtransOrderId): ?array
    {
        try {
            return (array) Transaction::status($midtransOrderId);
        } catch (\Throwable $e) {
            if ((int) $e->getCode() === 404 || str_contains($e->getMessage(), 'status code: 404')) {
                return null;
            }

            throw $e;
        }
    }
}
