import { useEffect, useRef, useState } from "react";
import { router } from "@inertiajs/react";

const rupiah = (n) => Number(n).toLocaleString("id-ID");
const roundUp = (n, step) => Math.ceil(n / step) * step;

export default function CashPaymentModal({ order, onClose }) {
    const total = Number(order.total);
    const [raw, setRaw] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);
    const inputRef = useRef(null);
    const doneRef = useRef(null);

    const received = Number(raw || 0);
    const enough = received >= total;
    const change = received - total;
    const short = raw !== "" && !enough;

    // jumlah cepat: uang pas, lalu pecahan terdekat di atas total
    const quick = [
        ...new Set([
            total,
            roundUp(total, 5000),
            roundUp(total, 10000),
            roundUp(total, 50000),
            roundUp(total, 100000),
        ]),
    ]
        .filter((n) => n >= total)
        .sort((a, b) => a - b)
        .slice(0, 4);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        if (result) doneRef.current?.focus();
    }, [result]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape" && !submitting) onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [submitting, onClose]);

    const submit = (e) => {
        e.preventDefault();
        if (!enough || submitting) return;

        setSubmitting(true);
        setError("");
        router.post(
            route("kasir.order.pay-cash", order.id),
            { cash_received: received },
            {
                preserveScroll: true,
                onSuccess: () => setResult({ change }),
                onError: (errs) =>
                    setError(
                        errs.cash_received ?? "Pembayaran belum tercatat. Periksa jumlah uang, lalu coba lagi."
                    ),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cash-title"
        >
            <div
                className="absolute inset-0 bg-black/40"
                onClick={() => !submitting && onClose()}
            />

            <div className="relative w-full max-w-sm bg-susu text-kopi rounded-2xl shadow-card p-6">
                {result ? (
                    <div className="text-center">
                        <span
                            className="mx-auto w-14 h-14 rounded-full btn-jingga flex items-center justify-center"
                            aria-hidden="true"
                        >
                            <svg
                                width="28"
                                height="28"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M5 12l5 5 9-10" />
                            </svg>
                        </span>
                        <h2 id="cash-title" className="font-display text-xl font-bold mt-4">
                            Pembayaran diterima
                        </h2>
                        <p className="text-sm text-gula mt-1">{order.order_number}</p>

                        <div className="bg-kertas rounded-xl p-4 mt-5">
                            <p className="text-sm text-gula">Kembalian</p>
                            {result.change > 0 ? (
                                <p className="font-display text-3xl font-bold text-jingga mt-1">
                                    Rp {rupiah(result.change)}
                                </p>
                            ) : (
                                <p className="font-semibold mt-1">Uang pas, tidak ada kembalian</p>
                            )}
                        </div>

                        <button
                            ref={doneRef}
                            type="button"
                            onClick={onClose}
                            className="btn-jingga w-full rounded-xl py-3 font-semibold mt-5"
                        >
                            Selesai
                        </button>
                    </div>
                ) : (
                    <form onSubmit={submit}>
                        <h2 id="cash-title" className="font-display text-xl font-bold">
                            Pembayaran tunai
                        </h2>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="rounded-full bg-kopi text-susu font-display font-bold px-3 py-1 text-sm">
                                {order.table?.name ?? "Take Away"}
                            </span>
                            <span className="text-sm text-gula">{order.order_number}</span>
                        </div>

                        <div className="flex items-baseline justify-between mt-5">
                            <span className="text-sm text-gula">Total tagihan</span>
                            <span className="font-display text-xl font-bold">
                                Rp {rupiah(total)}
                            </span>
                        </div>

                        <label
                            htmlFor="uang-diterima"
                            className="block text-sm font-semibold mt-5 mb-1"
                        >
                            Uang diterima
                        </label>
                        <div className="relative">
                            <span
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gula font-semibold"
                                aria-hidden="true"
                            >
                                Rp
                            </span>
                            <input
                                id="uang-diterima"
                                ref={inputRef}
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="0"
                                value={raw ? rupiah(raw) : ""}
                                onChange={(e) =>
                                    setRaw(e.target.value.replace(/\D/g, "").slice(0, 9))
                                }
                                className="w-full rounded-xl border-2 border-garis bg-kertas text-kopi pl-12 pr-4 py-3 text-lg font-semibold"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2 mt-3">
                            {quick.map((amount, i) => (
                                <button
                                    key={amount}
                                    type="button"
                                    onClick={() => setRaw(String(amount))}
                                    className={`rounded-full px-3 py-2 text-sm font-semibold ${
                                        received === amount ? "btn-jingga" : "bg-kertas"
                                    }`}
                                >
                                    {i === 0 ? "Uang pas" : `Rp ${rupiah(amount)}`}
                                </button>
                            ))}
                        </div>

                        <div className="bg-kertas rounded-xl p-4 mt-4" aria-live="polite">
                            <p className="text-sm text-gula">
                                {short ? "Uang masih kurang" : "Kembalian"}
                            </p>
                            <p
                                className={`font-display text-2xl font-bold mt-1 ${
                                    short ? "text-jingga" : ""
                                }`}
                            >
                                {raw === ""
                                    ? "Rp 0"
                                    : enough
                                    ? `Rp ${rupiah(change)}`
                                    : `Rp ${rupiah(total - received)}`}
                            </p>
                        </div>

                        {error && (
                            <p role="alert" className="text-sm font-semibold text-jingga mt-3">
                                {error}
                            </p>
                        )}

                        <div className="grid grid-cols-2 gap-3 mt-5">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={submitting}
                                className="rounded-xl border-2 border-garis py-3 font-semibold"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={!enough || submitting}
                                className="btn-jingga rounded-xl py-3 font-semibold"
                            >
                                {submitting ? "Menyimpan..." : "Terima pembayaran"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
