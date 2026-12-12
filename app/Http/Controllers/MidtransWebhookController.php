<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\Request;

class MidtransWebhookController extends Controller
{
    public function __invoke(Request $request, MidtransService $midtrans)
    {
        $payload = $request->all();

        if (! $midtrans->isValidSignature($payload)) {
            abort(403, 'Invalid signature');
        }

        $payment = Payment::where('midtrans_order_id', $payload['order_id'])->firstOrFail();

        if ((float) ($payload['gross_amount'] ?? 0 ) !== (float) $payment->amount) {
            abort(403, 'Jumlah pembayaran tidak cocok.');
        }

        $statusMap = [
            'capture' => 'settlement',
            'settlement' => 'settlement',
            'pending' => 'pending',
            'deny' => 'deny',
            'cancel' => 'cancel',
            'expire' => 'expire',
            'refund' => 'refund',
        ];

        $newStatus = $statusMap[$payload['transaction_status']] ?? $payment->status;

        $payment->update([
            'status' => $newStatus,
            'midtrans_transaction_id' => $payload['transaction_id'] ?? null,
            'midtrans_payment_type' => $payload['payment_type'] ?? null,
            'raw_response' => $payload,
        ]);

        if ($newStatus === 'settlement') {
            $order = $payment->order;
            $order->update(['status' => 'completed']);
            $order->table?->releaseIfIdle();
        }

        return response()->json(['message' => 'SUCCESS']);
    }
}
