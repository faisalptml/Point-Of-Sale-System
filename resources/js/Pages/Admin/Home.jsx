import { useEffect } from "react";
import { Link, router } from "@inertiajs/react";
import AdminLayout from "../../Components/AdminLayout";

const rupiah = (n) => Number(n).toLocaleString("id-ID");

const todayLabel = () =>
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

function ActiveOrders({ active, className = "" }) {
    const total = active.pending + active.cooking + active.served;
    const items = [
        { label: "Baru masuk", value: active.pending },
        { label: "Diproses", value: active.cooking },
        { label: "Diantar", value: active.served, note: "menunggu bayar" },
    ];

    return (
        <section className={`bg-susu rounded-2xl shadow-card p-4 ${className}`}>
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold">Pesanan aktif</h2>
                <Link
                    href={route("kasir.index")}
                    className="btn-jingga rounded-xl px-4 py-2 text-sm font-semibold"
                >
                    Buka kasir
                </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
                {items.map((item) => (
                    <div key={item.label} className="bg-kertas rounded-xl p-3 text-center">
                        <p className="font-display text-3xl font-bold">{item.value}</p>
                        <p className="text-xs text-gula mt-1">{item.label}</p>
                        {item.note && item.value > 0 && (
                            <p className="text-xs font-semibold text-jingga">{item.note}</p>
                        )}
                    </div>
                ))}
            </div>

            {total === 0 && (
                <p className="text-sm text-gula mt-3">Tidak ada pesanan aktif saat ini.</p>
            )}
        </section>
    );
}

function TablesCard({ tables }) {
    const pct = tables.total > 0 ? (tables.occupied / tables.total) * 100 : 0;

    return (
        <section className="bg-susu rounded-2xl shadow-card p-4">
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
        </section>
    );
}

export default function Home({ active, tables, sales, unavailable_menus, top_menus }) {
    const average = sales.transaksi > 0 ? Math.round(sales.omzet / sales.transaksi) : 0;

    // angka diperbarui otomatis saat ada pesanan masuk atau dibayar
    useEffect(() => {
        if (!window.Echo) return;

        window.Echo.private("orders").listen(".order.updated", () => {
            router.reload({ preserveScroll: true });
        });

        return () => {
            window.Echo.leave("orders");
        };
    }, []);

    return (
        <AdminLayout
            title="Ringkasan hari ini"
            actions={<span className="text-sm text-gula">{todayLabel()}</span>}
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <section className="bg-susu rounded-2xl shadow-card p-4 lg:col-span-2">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-sm text-gula">Penjualan hari ini</h2>
                            <p className="font-display text-4xl font-bold text-jingga mt-1">
                                Rp {rupiah(sales.omzet)}
                            </p>
                        </div>
                        <Link
                            href={route("admin.reports.index")}
                            className="rounded-xl border-2 border-garis px-3 py-2 text-sm font-semibold shrink-0"
                        >
                            Lihat laporan
                        </Link>
                    </div>
                    <p className="text-sm mt-3">{sales.transaksi} transaksi selesai</p>
                    {sales.transaksi > 0 && (
                        <p className="text-sm text-gula">
                            Rata-rata Rp {rupiah(average)} per transaksi
                        </p>
                    )}
                    <p className="text-xs text-gula mt-1">Sudah termasuk pajak 10%</p>
                </section>

                <TablesCard tables={tables} />

                <ActiveOrders active={active} className="lg:col-span-2" />

                <section className="bg-susu rounded-2xl shadow-card p-4">
                    <h2 className="text-sm text-gula">Menu habis</h2>
                    <p className="font-display text-3xl font-bold mt-1">{unavailable_menus}</p>
                    <p className="text-sm text-gula mt-1">
                        {unavailable_menus === 0
                            ? "Semua menu tersedia."
                            : "Tidak tampil di halaman pelanggan."}
                    </p>
                    <Link
                        href={route("admin.menus.index")}
                        className="inline-block text-sm font-semibold text-jingga mt-3"
                    >
                        Atur menu
                    </Link>
                </section>

                <section className="bg-susu rounded-2xl shadow-card p-4 lg:col-span-3">
                    <h2 className="font-display text-lg font-bold">Menu terlaris hari ini</h2>
                    {top_menus.length === 0 ? (
                        <p className="text-sm text-gula py-4">Belum ada penjualan hari ini.</p>
                    ) : (
                        <ol className="mt-1">
                            {top_menus.map((row, i) => (
                                <li
                                    key={row.name}
                                    className="flex items-center gap-3 py-3 border-b border-garis last:border-b-0"
                                >
                                    <span
                                        className="w-8 h-8 rounded-full bg-kertas text-jingga font-display font-bold text-sm flex items-center justify-center shrink-0"
                                        aria-label={`Peringkat ${i + 1}`}
                                    >
                                        {i + 1}
                                    </span>
                                    <span className="flex-1 font-semibold text-sm">{row.name}</span>
                                    <span className="text-sm text-gula">{row.total_qty} terjual</span>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
