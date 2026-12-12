import { useEffect } from "react";
import { Head, Link, router } from "@inertiajs/react";

const rupiah = (n) => Number(n).toLocaleString("id-ID");

const STEPS = [
    { status: "pending", label: "Diterima" },
    { status: "cooking", label: "Dimasak" },
    { status: "served", label: "Diantar" },
];

const HEADLINE = {
    pending: "Pesananmu sudah kami terima",
    cooking: "Pesananmu sedang dimasak",
    served: "Pesananmu sudah diantarkan",
    completed: "Pesanan sudah dibayar, terima kasih",
    cancelled: "Pesanan dibatalkan",
};

function StatusIcon({ status }) {
    let shape = (
        <>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v4l3 2" />
        </>
    );
    if (status === "completed") shape = <path d="M5 12l5 5 9-10" />;
    if (status === "cancelled") shape = <path d="M6 6l12 12M18 6L6 18" />;

    return (
        <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {shape}
        </svg>
    );
}

export default function Status({ token, order }) {
    const finished = ["completed", "cancelled"].includes(order.status);

    // completed berarti semua tahap sudah terlewati
    const currentIndex =
        order.status === "completed"
            ? STEPS.length
            : STEPS.findIndex((s) => s.status === order.status);

    const totalQty = order.items.reduce((sum, i) => sum + i.qty, 0);

    const orderedAt = new Date(order.created_at).toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });

    // perbarui status otomatis sampai pesanan selesai atau dibatalkan
    useEffect(() => {
        if (finished) return;
        const timer = setInterval(() => {
            router.reload({ only: ["order"], preserveScroll: true });
        }, 8000);
        return () => clearInterval(timer);
    }, [finished]);

    return (
        <div className="qr-page">
            <Head title="Status pesanan" />

            <div className="max-w-md mx-auto px-4 pt-6 pb-10 space-y-3">
                <header className="flex items-center pb-2">
                    <Link
                        href={route("qr-order.menu", token)}
                        aria-label="Kembali ke menu"
                        className="w-10 h-10 rounded-full bg-susu shadow-card flex items-center justify-center"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M15 5l-7 7 7 7" />
                        </svg>
                    </Link>
                    <h1 className="flex-1 text-center font-display text-lg font-bold">
                        Status pesanan
                    </h1>
                    <span className="w-10" aria-hidden="true" />
                </header>

                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-susu rounded-2xl shadow-card px-4 py-3">
                        <p className="text-xs text-gula">Nomor pesanan</p>
                        <p className="font-semibold text-sm break-all">{order.order_number}</p>
                    </div>
                    <div className="bg-susu rounded-2xl shadow-card px-4 py-3">
                        <p className="text-xs text-gula">Waktu pesan</p>
                        <p className="font-semibold text-sm">{orderedAt}</p>
                    </div>
                </div>

                <section className="bg-susu rounded-2xl shadow-card p-4">
                    <div className="flex items-center gap-3">
                        <span className="w-11 h-11 rounded-full bg-kertas text-jingga flex items-center justify-center shrink-0">
                            <StatusIcon status={order.status} />
                        </span>
                        <p className="font-display text-lg font-bold leading-snug">
                            {HEADLINE[order.status] ?? "Status pesanan"}
                        </p>
                    </div>

                    {order.status !== "cancelled" ? (
                        <ol className="grid grid-cols-3 gap-2 mt-4" aria-label="Tahap pesanan">
                            {STEPS.map((step, i) => (
                                <li
                                    key={step.status}
                                    aria-current={i === currentIndex ? "step" : undefined}
                                >
                                    <div
                                        className="h-2 rounded-full"
                                        style={{
                                            background:
                                                i <= currentIndex ? "var(--jingga)" : "var(--garis)",
                                        }}
                                    />
                                    <p
                                        className={`text-sm mt-2 ${
                                            i === currentIndex ? "font-semibold" : "text-gula"
                                        }`}
                                    >
                                        {step.label}
                                    </p>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="text-sm text-gula mt-3">
                            Kalau ini tidak sesuai, silakan tanya langsung ke kasir.
                        </p>
                    )}

                    {!finished && (
                        <p className="text-sm text-gula mt-3">
                            Lakukan pembayaran di Kasir. Halaman ini diperbarui otomatis.
                        </p>
                    )}
                </section>

                <section className="bg-susu rounded-2xl shadow-card p-4">
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">Isi pesanan</h2>
                        <span className="rounded-full bg-kertas text-jingga text-xs font-semibold px-3 py-1">
                            {totalQty} item
                        </span>
                    </div>

                    <ul className="mt-1">
                        {order.items.map((item) => (
                            <li
                                key={item.id}
                                className="flex items-start justify-between gap-3 py-3 border-b border-garis last:border-b-0"
                            >
                                <div>
                                    <p className="font-semibold text-sm">{item.menu.name}</p>
                                    <p className="text-xs text-gula">
                                        {item.qty} x Rp {rupiah(item.price)}
                                    </p>
                                </div>
                                <p className="font-display font-bold text-sm shrink-0">
                                    Rp {rupiah(Number(item.price) * item.qty)}
                                </p>
                            </li>
                        ))}
                    </ul>

                    {order.note && (
                        <p className="text-sm text-gula mt-2">Catatan: {order.note}</p>
                    )}
                </section>

                <section className="bg-susu rounded-2xl shadow-card p-4 space-y-1 text-sm">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>Rp {rupiah(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Pajak 10%</span>
                        <span>Rp {rupiah(order.tax)}</span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-garis">
                        <span className="font-semibold">Total</span>
                        <span className="font-display text-xl font-bold text-jingga">
                            Rp {rupiah(order.total)}
                        </span>
                    </div>
                </section>

                <Link
                    href={route("qr-order.menu", token)}
                    className="btn-jingga block text-center rounded-xl font-semibold py-4"
                >
                    Pesan lagi
                </Link>
            </div>
        </div>
    );
}
