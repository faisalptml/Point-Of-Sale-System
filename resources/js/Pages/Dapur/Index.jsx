import { useEffect, useState } from "react";
import { Head, router } from "@inertiajs/react";
import StaffHeader from "../../Components/StaffHeader";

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

function OrderCard({ order, now, actionLabel, onAction }) {
    const mins = minutesSince(order.created_at, now);
    const late = mins >= 15;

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
                    <li key={item.id} className="text-base">
                        <span className="font-display font-bold text-jingga">{item.qty}x</span>{" "}
                        {item.menu.name}
                        {item.note && (
                            <span className="block text-sm text-gula">{item.note}</span>
                        )}
                    </li>
                ))}
            </ul>

            {order.note && (
                <p className="bg-kertas rounded-xl px-3 py-2 text-sm mt-3">
                    <span className="font-semibold">Catatan:</span> {order.note}
                </p>
            )}

            <button
                type="button"
                onClick={onAction}
                className="btn-jingga w-full rounded-xl py-3 font-semibold mt-4"
            >
                {actionLabel}
            </button>
        </article>
    );
}

export default function Index({ orders }) {
    const now = useNow();

    useEffect(() => {
        if (!window.Echo) return;

        window.Echo.private("orders").listen(".order.updated", () => {
            router.reload({ only: ["orders"] });
        });

        return () => {
            window.Echo.leave("orders");
        };
    }, []);

    const updateStatus = (order, status) => {
        router.patch(
            route("dapur.order.status", order.id),
            { status },
            { preserveScroll: true }
        );
    };

    const pending = orders.filter((o) => o.status === "pending");
    const cooking = orders.filter((o) => o.status === "cooking");

    return (
        <div className="staff-page">
            <Head title="Dapur" />

            <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
                <StaffHeader title="Dapur" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Column
                        title="Baru masuk"
                        count={pending.length}
                        emptyText="Belum ada pesanan masuk."
                    >
                        {pending.map((order) => (
                            <OrderCard
                                key={order.id}
                                order={order}
                                now={now}
                                actionLabel="Mulai masak"
                                onAction={() => updateStatus(order, "cooking")}
                            />
                        ))}
                    </Column>

                    <Column
                        title="Sedang dimasak"
                        count={cooking.length}
                        emptyText="Tidak ada pesanan yang sedang dimasak."
                    >
                        {cooking.map((order) => (
                            <OrderCard
                                key={order.id}
                                order={order}
                                now={now}
                                actionLabel="Selesai dimasak"
                                onAction={() => updateStatus(order, "served")}
                            />
                        ))}
                    </Column>
                </div>
            </div>
        </div>
    );
}
