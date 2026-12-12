import { useEffect, useState } from "react";
import { Link, router } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import ConfirmDialog from "../../../Components/ConfirmDialog";

const STATUS = {
    available: { label: "Tersedia", className: "bg-kertas text-gula" },
    occupied: { label: "Terisi", className: "btn-jingga" },
    reserved: { label: "Dipesan", className: "bg-kopi text-susu" },
};

export default function Index({ tables }) {
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // status meja diperbarui otomatis saat ada pesanan masuk atau dibayar
    useEffect(() => {
        if (!window.Echo) return;

        window.Echo.private("orders").listen(".order.updated", () => {
            router.reload({ only: ["tables"] });
        });

        return () => {
            window.Echo.leave("orders");
        };
    }, []);

    const confirmDelete = () => {
        setDeleting(true);
        router.delete(route("admin.tables.destroy", target.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setTarget(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Meja"
            actions={
                <Link
                    href={route("admin.tables.create")}
                    className="btn-jingga rounded-xl px-4 py-2 text-sm font-semibold"
                >
                    + Tambah meja
                </Link>
            }
        >
            {tables.length === 0 ? (
                <p className="bg-susu rounded-2xl shadow-card p-8 text-center text-gula">
                    Belum ada meja. Tambahkan meja pertama, lalu pasang kode QR-nya di meja.
                </p>
            ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tables.map((table) => {
                        const status = STATUS[table.status] ?? STATUS.available;
                        return (
                            <li key={table.id} className="bg-susu rounded-2xl shadow-card p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h2 className="font-display text-lg font-bold">
                                            {table.name}
                                        </h2>
                                        <p className="text-sm text-gula">
                                            Kapasitas {table.capacity} orang
                                        </p>
                                    </div>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold shrink-0 ${status.className}`}
                                    >
                                        {status.label}
                                    </span>
                                </div>

                                <div className="flex items-center gap-4 mt-4">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&margin=8&data=${encodeURIComponent(
                                            table.order_url
                                        )}`}
                                        alt={`Kode QR ${table.name}`}
                                        width="112"
                                        height="112"
                                        className="rounded-xl border-2 border-garis bg-white shrink-0"
                                    />
                                    <div className="text-sm">
                                        <p className="text-gula">
                                            Pelanggan memindai kode ini untuk memesan dari meja.
                                        </p>
                                        <a
                                            href={table.order_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-block mt-2 font-semibold text-jingga"
                                        >
                                            Buka halaman pesan
                                        </a>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 mt-4">
                                    <Link
                                        href={route("admin.tables.edit", table.id)}
                                        className="rounded-xl border-2 border-garis py-2 text-center text-sm font-semibold"
                                    >
                                        Ubah
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setTarget(table)}
                                        className="rounded-xl bg-kertas py-2 text-sm font-semibold text-gula"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {target && (
                <ConfirmDialog
                    title={`Hapus ${target.name}?`}
                    message="Meja dan kode QR-nya akan dihapus. Riwayat pesanan dari meja ini tetap tersimpan."
                    confirmLabel="Ya, hapus"
                    busy={deleting}
                    onConfirm={confirmDelete}
                    onCancel={() => setTarget(null)}
                />
            )}
        </AdminLayout>
    );
}
