import { useState } from "react";
import { router } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";

const rupiah = (n) => Number(n).toLocaleString("id-ID");

const fmt = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
    ).padStart(2, "0")}`;

const formatDay = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
    });

const PRESETS = [
    {
        label: "Hari ini",
        range: () => {
            const t = new Date();
            return [fmt(t), fmt(t)];
        },
    },
    {
        label: "7 hari terakhir",
        range: () => {
            const t = new Date();
            const s = new Date();
            s.setDate(t.getDate() - 6);
            return [fmt(s), fmt(t)];
        },
    },
    {
        label: "Bulan ini",
        range: () => {
            const t = new Date();
            return [fmt(new Date(t.getFullYear(), t.getMonth(), 1)), fmt(t)];
        },
    },
];

const inputClass =
    "rounded-xl border-2 border-garis bg-kertas text-kopi px-3 py-2 text-sm";

function Bar({ value, max }) {
    const width = Math.max(2, (Number(value) / max) * 100);
    return (
        <div className="h-2 rounded-full bg-kertas" aria-hidden="true">
            <div
                className="h-2 rounded-full"
                style={{ width: `${width}%`, background: "var(--jingga)" }}
            />
        </div>
    );
}

export default function Index({ summary, dailySales, topMenus, filters }) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);
    const [loading, setLoading] = useState(false);

    const apply = (f, t) => {
        router.get(
            route("admin.reports.index"),
            { from: f, to: t },
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            }
        );
    };

    const pickPreset = (preset) => {
        const [f, t] = preset.range();
        setFrom(f);
        setTo(t);
        apply(f, t);
    };

    const invalidRange = from > to;
    const transaksi = Number(summary.total_transaksi);
    const omzet = Number(summary.total_omzet);
    const average = transaksi > 0 ? Math.round(omzet / transaksi) : 0;

    const maxDaily = Math.max(1, ...dailySales.map((d) => Number(d.omzet)));
    const maxQty = Math.max(1, ...topMenus.map((m) => Number(m.total_qty)));

    return (
        <AdminLayout title="Laporan penjualan">
            <section className="bg-susu rounded-2xl shadow-card p-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                    {PRESETS.map((preset) => {
                        const [pf, pt] = preset.range();
                        const active = pf === filters.from && pt === filters.to;
                        return (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => pickPreset(preset)}
                                aria-pressed={active}
                                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                                    active ? "btn-jingga" : "bg-kertas text-gula"
                                }`}
                            >
                                {preset.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-end gap-3">
                    <div>
                        <label htmlFor="from" className="block text-xs text-gula mb-1">
                            Dari tanggal
                        </label>
                        <input
                            id="from"
                            type="date"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                    <div>
                        <label htmlFor="to" className="block text-xs text-gula mb-1">
                            Sampai tanggal
                        </label>
                        <input
                            id="to"
                            type="date"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            className={inputClass}
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => apply(from, to)}
                        disabled={invalidRange || loading}
                        className="btn-jingga rounded-xl px-5 py-2 text-sm font-semibold"
                    >
                        {loading ? "Memuat..." : "Terapkan"}
                    </button>
                </div>

                {invalidRange && (
                    <p role="alert" className="text-sm text-jingga">
                        Tanggal awal tidak boleh setelah tanggal akhir.
                    </p>
                )}
            </section>

            <div className={`space-y-5 ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-susu rounded-2xl shadow-card p-4">
                        <p className="text-sm text-gula">Total omzet</p>
                        <p className="font-display text-2xl font-bold text-jingga mt-1">
                            Rp {rupiah(omzet)}
                        </p>
                        <p className="text-xs text-gula mt-1">Sudah termasuk pajak 10%</p>
                    </div>
                    <div className="bg-susu rounded-2xl shadow-card p-4">
                        <p className="text-sm text-gula">Jumlah transaksi</p>
                        <p className="font-display text-2xl font-bold mt-1">{transaksi}</p>
                        <p className="text-xs text-gula mt-1">Pesanan yang sudah dibayar</p>
                    </div>
                    <div className="bg-susu rounded-2xl shadow-card p-4">
                        <p className="text-sm text-gula">Rata-rata per transaksi</p>
                        <p className="font-display text-2xl font-bold mt-1">
                            Rp {rupiah(average)}
                        </p>
                    </div>
                </div>

                {transaksi === 0 ? (
                    <p className="bg-susu rounded-2xl shadow-card p-8 text-center text-gula">
                        Belum ada pesanan selesai di rentang ini. Laporan hanya menghitung pesanan
                        yang sudah dibayar.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                        <section className="bg-susu rounded-2xl shadow-card p-4">
                            <h2 className="font-display text-lg font-bold mb-2">
                                Penjualan per hari
                            </h2>
                            <ul>
                                {dailySales.map((row) => (
                                    <li
                                        key={row.tanggal}
                                        className="py-3 border-b border-garis last:border-b-0"
                                    >
                                        <div className="flex items-baseline justify-between gap-3">
                                            <span className="font-semibold text-sm">
                                                {formatDay(row.tanggal)}
                                            </span>
                                            <span className="font-display font-bold">
                                                Rp {rupiah(row.omzet)}
                                            </span>
                                        </div>
                                        <div className="mt-2">
                                            <Bar value={row.omzet} max={maxDaily} />
                                        </div>
                                        <p className="text-xs text-gula mt-1">
                                            {row.jumlah_transaksi} transaksi
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="bg-susu rounded-2xl shadow-card p-4">
                            <h2 className="font-display text-lg font-bold mb-2">Menu terlaris</h2>
                            {topMenus.length === 0 ? (
                                <p className="text-sm text-gula py-4">Belum ada data menu.</p>
                            ) : (
                                <ol>
                                    {topMenus.map((row, i) => (
                                        <li
                                            key={row.name}
                                            className="py-3 border-b border-garis last:border-b-0 flex gap-3"
                                        >
                                            <span
                                                className="w-8 h-8 rounded-full bg-kertas text-jingga font-display font-bold text-sm flex items-center justify-center shrink-0"
                                                aria-label={`Peringkat ${i + 1}`}
                                            >
                                                {i + 1}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-baseline justify-between gap-3">
                                                    <span className="font-semibold text-sm">
                                                        {row.name}
                                                    </span>
                                                    <span className="text-sm text-gula shrink-0">
                                                        {row.total_qty} terjual
                                                    </span>
                                                </div>
                                                <div className="mt-2">
                                                    <Bar value={row.total_qty} max={maxQty} />
                                                </div>
                                                <p className="text-xs text-gula mt-1">
                                                    Rp {rupiah(row.total_omzet)}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
