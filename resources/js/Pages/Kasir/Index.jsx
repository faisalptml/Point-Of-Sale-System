import { useEffect, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import StaffHeader from "../../Components/StaffHeader";
import CashPaymentModal from "@/Components/CashPaymentModal";
import FlashMessage from "@/Components/FlashMessage";

const rupiah = (n) => Number(n).toLocaleString("id-ID");

// penanda waktu yang bergerak tiap 30 detik, untuk lama menunggu
function useNow(intervalMs = 30000) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), intervalMs);
        return () => clearInterval(timer);
    }, [intervalMs]);
    return now;
}

const minutesSince = (createdAt, now) =>
    Math.max(0, Math.floor((now - new Date(createdAt).getTime()) / 60000));

const waitLabel = (mins) => {
    if (mins < 1) return "baru saja";
    if (mins < 60) return `${mins} menit lalu`;
    return `${Math.floor(mins / 60)} jam ${mins % 60} menit lalu`;
};

const COLUMNS = [
    { status: "pending", label: "Baru masuk", empty: "Belum ada pesanan masuk." },
    { status: "cooking", label: "Diproses", empty: "Tidak ada pesanan yang sedang diproses." },
    { status: "served", label: "Diantar", empty: "Belum ada pesanan." },
];

function Column({ title, count, emptyText, children }) {
    return (
        <section>
            <div className="flex items-center gap-2 mb-3">
                <h2 className="font-display text-lg font-bold">{title}</h2>
                <span className="rounded-full bg-susu shadow-card text-sm font-semibold px-3 py-0.5">
                    {count}
                </span>
            </div>
            <div className="space-y-3">
                {count === 0 ? (
                    <p className="bg-susu rounded-2xl shadow-card p-6 text-center text-gula">
                        {emptyText}
                    </p>
                ) : (
                    children
                )}
            </div>
        </section>
    );
}

function OrderCard({ order, now, onStatus, onPayCash, onPayMidtrans, onCheck, onCancel }) {
    const mins = minutesSince(order.created_at, now);
    const late = mins >= 15 && order.status !== "served";

    return (
        <article className="bg-susu rounded-2xl shadow-card p-4">
            <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-kopi text-susu font-display font-bold px-3 py-1 text-sm">
                    {order.table?.name ?? "Take Away"}
                </span>
                <span className={`text-sm ${late ? "font-semibold text-jingga" : "text-gula"}`}>
                    {waitLabel(mins)}
                </span>
            </div>

            <p className="text-xs text-gula mt-2">{order.order_number}</p>

            <ul className="mt-2 space-y-1">
                {order.items.map((item) => (
                    <li key={item.id}>
                        <span className="font-display font-bold text-jingga">{item.qty}x</span>{" "}
                        {item.menu.name}
                    </li>
                ))}
            </ul>

            {order.note && (
                <p className="bg-kertas rounded-xl px-3 py-2 text-sm mt-3">
                    <span className="font-semibold">Catatan:</span> {order.note}
                </p>
            )}

            <div className="flex items-baseline justify-between mt-3 pt-3 border-t border-garis">
                <span className="text-sm text-gula">Total</span>
                <span className="font-display text-xl font-bold text-jingga">
                    Rp {rupiah(order.total)}
                </span>
            </div>

            <div className="mt-3 space-y-2">
                {order.status === "pending" && (
                    <button
                        type="button"
                        onClick={() => onStatus(order, "cooking")}
                        className="btn-jingga w-full rounded-xl py-3 font-semibold"
                    >
                        Proses
                    </button>
                )}

                {order.status === "cooking" && (
                    <button
                        type="button"
                        onClick={() => onStatus(order, "served")}
                        className="btn-jingga w-full rounded-xl py-3 font-semibold"
                    >
                        Antar
                    </button>
                )}

                {order.status === "served" && (
                    <>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => onPayCash(order)}
                                className="btn-jingga rounded-xl py-3 font-semibold"
                            >
                                Tunai
                            </button>
                            <button
                                type="button"
                                onClick={() => onPayMidtrans(order)}
                                className="rounded-xl border-2 border-jingga text-jingga py-3 font-semibold"
                            >
                                Midtrans
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() => onCheck(order)}
                            className="w-full rounded-xl bg-kertas py-2 text-sm font-semibold text-gula"
                        >
                            Cek status Midtrans
                        </button>
                    </>
                )}

                <button
                    type="button"
                    onClick={() => onCancel(order)}
                    className="w-full py-1 text-sm font-semibold text-gula"
                >
                    Batalkan pesanan
                </button>
            </div>
        </article>
    );
}

function SummaryStrip({ summary }) {
    const { tables, payments } = summary;
    const totalPaid = payments.tunai + payments.midtrans;
    const pct = tables.total > 0 ? (tables.occupied / tables.total) * 100 : 0;

    return (
        <section
            aria-label="Ringkasan hari ini"
            className="grid grid-cols-1 lg:grid-cols-3 gap-4"
        >
            <div className="bg-susu rounded-2xl shadow-card p-4 lg:col-span-2">
                <h2 className="text-sm text-gula">Pembayaran diterima hari ini</h2>
                <p className="font-display text-3xl font-bold text-jingga mt-1">
                    Rp {rupiah(totalPaid)}
                </p>
                <div className="grid grid-cols-3 gap-3 mt-3">
                    <div className="bg-kertas rounded-xl p-3">
                        <p className="text-xs text-gula">Tunai</p>
                        <p className="font-display text-lg font-bold">
                            Rp {rupiah(payments.tunai)}
                        </p>
                    </div>
                    <div className="bg-kertas rounded-xl p-3">
                        <p className="text-xs text-gula">Midtrans</p>
                        <p className="font-display text-lg font-bold">
                            Rp {rupiah(payments.midtrans)}
                        </p>
                    </div>
                    <div className="bg-kertas rounded-xl p-3">
                        <p className="text-xs text-gula">Transaksi</p>
                        <p className="font-display text-lg font-bold">{payments.transaksi}</p>
                    </div>
                </div>
            </div>

            <div className="bg-susu rounded-2xl shadow-card p-4">
                <h2 className="text-sm text-gula">Meja terisi</h2>
                <p className="font-display text-3xl font-bold mt-1">
                    {tables.occupied}
                    <span className="text-lg text-gula"> dari {tables.total}</span>
                </p>
                <div className="h-2 rounded-full bg-kertas mt-3" aria-hidden="true">
                    <div
                        className="h-2 rounded-full"
                        style={{ width: `${pct}%`, background: "var(--jingga)" }}
                    />
                </div>
            </div>
        </section>
    );
}

export default function Index({ orders, summary }) {
    const now = useNow();
    const [cashOrder, setCashOrder] = useState(null);

    // daftar pesanan diperbarui otomatis lewat Reverb
    useEffect(() => {
    if (!window.Echo) return;

    let timer;

    window.Echo.private("orders").listen(".order.updated", () => {
        // tunda sebentar supaya tidak menimpa respons aksi yang sedang berjalan
        clearTimeout(timer);
        timer = setTimeout(() => {
            router.reload({ only: ["orders", "summary"] });
        }, 800);
    });

    return () => {
        clearTimeout(timer);
        window.Echo.leave("orders");
    };
}, []);

    const updateStatus = (order, status) => {
        router.patch(
            route("kasir.order.status", order.id),
            { status },
            { preserveScroll: true }
        );
    };

    const cancelOrder = (order) => {
        if (window.confirm(`Batalkan pesanan ${order.order_number}?`)) {
            updateStatus(order, "cancelled");
        }
    };

    // pembayaran tunai
    const payCash = (order) => setCashOrder(order);

    // pembayaran online lewat Midtrans
    const payMidtrans = (order) => {
        router.post(
            route("kasir.order.pay-midtrans", order.id),
            {},
            {
                preserveScroll: true,
                onSuccess: (page) => {
                    const snapToken = page.props.flash?.snap_token;
                    if (!snapToken) return;

                    window.snap.pay(snapToken, {
                        onSuccess: () => router.reload({ only: ["orders", "summary"] }),
                        onPending: () => router.reload({ only: ["orders", "summary"] }),
                        onError: () => alert("Pembayaran gagal, coba lagi."),
                        onClose: () => {},
                    });
                },
            }
        );
    };

    // cek status pembayaran Midtrans secara manual
    const checkMidtransStatus = (order) => {
        router.post(
            route("kasir.order.check-midtrans", order.id),
            {},
            { preserveScroll: true }
        );
    };

    return (
        <div className="staff-page">
            <Head title="Kasir" />

            <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
                <StaffHeader title="Kasir" />

                    <div className="flex">
                        <Link
                            href={route("kasir.order.create")}
                            className="btn-jingga w-full md:w-auto text-center rounded-xl px-5 py-3 font-semibold"
                        >
                            + Pesanan take away
                        </Link>
                    </div>
                    <FlashMessage/>
                    <SummaryStrip summary={summary}/>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {COLUMNS.map((col) => {
                        const list = orders.filter((o) => o.status === col.status);
                        return (
                            <Column
                                key={col.status}
                                title={col.label}
                                count={list.length}
                                emptyText={col.empty}
                            >
                                {list.map((order) => (
                                    <OrderCard
                                        key={order.id}
                                        order={order}
                                        now={now}
                                        onStatus={updateStatus}
                                        onPayCash={payCash}
                                        onPayMidtrans={payMidtrans}
                                        onCheck={checkMidtransStatus}
                                        onCancel={cancelOrder}
                                    />
                                ))}
                            </Column>
                        );
                    })}
                </div>
            </div>

            {cashOrder && (
                <CashPaymentModal order={cashOrder} onClose={() => setCashOrder(null)}/>
            )}
        </div>
    );
}
