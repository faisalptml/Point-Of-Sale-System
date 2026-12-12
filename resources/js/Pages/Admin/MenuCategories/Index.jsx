import { useState } from "react";
import { router, useForm } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import ConfirmDialog from "../../../Components/ConfirmDialog";

const inputClass =
    "w-full rounded-xl border-2 border-garis bg-kertas text-kopi px-3 py-3 text-sm";

export default function Index({ categories }) {
    const form = useForm({ name: "", sort_order: categories.length + 1 });
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        form.post(route("admin.menu-categories.store"), {
            preserveScroll: true,
            onSuccess: () =>
                form.setData({
                    name: "",
                    sort_order: Number(form.data.sort_order || 0) + 1,
                }),
        });
    };

    const confirmDelete = () => {
        setDeleting(true);
        router.delete(route("admin.menu-categories.destroy", target.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setTarget(null);
            },
        });
    };

    return (
        <AdminLayout title="Kategori menu">
            <div className="grid grid-cols-1 lg:grid-cols-[22rem_minmax(0,1fr)] gap-6 items-start">
                <form
                    onSubmit={submit}
                    className="bg-susu rounded-2xl shadow-card p-5 space-y-4"
                >
                    <h2 className="font-display text-lg font-bold">Tambah kategori</h2>

                    <div>
                        <label htmlFor="name" className="block text-sm font-semibold mb-1">
                            Nama kategori
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={form.data.name}
                            onChange={(e) => form.setData("name", e.target.value)}
                            placeholder="Contoh: Minuman"
                            className={inputClass}
                        />
                        {form.errors.name && (
                            <p className="text-sm text-jingga mt-1">{form.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="sort_order" className="block text-sm font-semibold mb-1">
                            Urutan tampil
                        </label>
                        <input
                            id="sort_order"
                            type="number"
                            value={form.data.sort_order}
                            onChange={(e) => form.setData("sort_order", e.target.value)}
                            className={inputClass}
                        />
                        <p className="text-xs text-gula mt-1">
                            Angka kecil tampil lebih dulu di halaman pelanggan.
                        </p>
                        {form.errors.sort_order && (
                            <p className="text-sm text-jingga mt-1">{form.errors.sort_order}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="btn-jingga w-full rounded-xl py-3 font-semibold"
                    >
                        {form.processing ? "Menyimpan..." : "Tambah kategori"}
                    </button>
                </form>

                <div>
                    {categories.length === 0 ? (
                        <p className="bg-susu rounded-2xl shadow-card p-8 text-center text-gula">
                            Belum ada kategori. Tambahkan kategori pertama, misalnya Makanan atau
                            Minuman.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {categories.map((cat) => (
                                <li
                                    key={cat.id}
                                    className="bg-susu rounded-2xl shadow-card p-4 flex items-center gap-4"
                                >
                                    <span
                                        className="w-10 h-10 rounded-full bg-kertas text-jingga font-display font-bold flex items-center justify-center shrink-0"
                                        aria-label={`Urutan ${cat.sort_order}`}
                                    >
                                        {cat.sort_order}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <h2 className="font-semibold">{cat.name}</h2>
                                        <p className="text-sm text-gula">{cat.menus_count} menu</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setTarget(cat)}
                                        className="rounded-xl bg-kertas px-4 py-2 text-sm font-semibold text-gula"
                                    >
                                        Hapus
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            {target && (
                <ConfirmDialog
                    title={`Hapus kategori ${target.name}?`}
                    message={
                        target.menus_count > 0
                            ? `${target.menus_count} menu di dalam kategori ini ikut terhapus. Menu yang sudah pernah dipesan akan menahan penghapusan.`
                            : "Kategori ini kosong dan akan dihapus."
                    }
                    confirmLabel="Ya, hapus"
                    busy={deleting}
                    onConfirm={confirmDelete}
                    onCancel={() => setTarget(null)}
                />
            )}
        </AdminLayout>
    );
}
