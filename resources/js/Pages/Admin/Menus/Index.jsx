import { useState } from "react";
import { Link, router } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import ConfirmDialog from "../../../Components/ConfirmDialog";
import MenuPhoto from "../../../Components/MenuPhoto";

const rupiah = (n) => Number(n).toLocaleString("id-ID");

const PRIORITY = ["makanan", "minuman"]; // urutan kategori menu pada filter menu

const priorityOf = (name) => {
    const index = PRIORITY.indexOf(name.trim().toLowerCase());
    return index === -1 ? PRIORITY.length : index;
};

export default function Index({ menus }) {
    const [query, setQuery] = useState("");
    const [activeCat, setActiveCat] = useState(null); // null berarti semua kategori
    const [target, setTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // kategori yang punya menu, tanpa duplikat, lalu diurutkan
    const categories = [
        ...new Map(
            menus.filter((m) => m.category).map((m) => [m.category.id, m.category])
        ).values(),
    ].sort(
        (a, b) =>
            priorityOf(a.name) - priorityOf(b.name) ||
            a.sort_order - b.sort_order ||
            a.id - b.id
    );

    const rank = new Map(categories.map((c, i) => [c.id, i]));

    const q = query.trim().toLowerCase();
    const visible = menus
        .filter(
            (m) =>
                (activeCat === null || m.menu_category_id === activeCat) &&
                m.name.toLowerCase().includes(q)
        )
        .sort(
            (a, b) =>
                (rank.get(a.menu_category_id) ?? 999) - (rank.get(b.menu_category_id) ?? 999)
        );

    const toggleAvailable = (menu) => {
        router.put(
            route("admin.menus.update", menu.id),
            {
                menu_category_id: menu.menu_category_id,
                name: menu.name,
                description: menu.description ?? "",
                price: Number(menu.price),
                is_available: !menu.is_available,
            },
            { preserveScroll: true }
        );
    };

    const confirmDelete = () => {
        setDeleting(true);
        router.delete(route("admin.menus.destroy", target.id), {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setTarget(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Menu"
            actions={
                <Link
                    href={route("admin.menus.create")}
                    className="btn-jingga rounded-xl px-4 py-2 text-sm font-semibold"
                >
                    + Tambah menu
                </Link>
            }
        >
            {menus.length === 0 ? (
                <p className="bg-susu rounded-2xl shadow-card p-8 text-center text-gula">
                    Belum ada menu. Tambahkan menu pertama supaya pelanggan bisa memesan.
                </p>
            ) : (
                <>
                    <div className="space-y-3">
                        <label className="relative block max-w-md">
                            <span className="sr-only">Cari menu</span>
                            <svg
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gula"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-3.5-3.5" />
                            </svg>
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Cari menu"
                                className="w-full rounded-full bg-susu shadow-card pl-11 pr-4 py-3 text-sm text-kopi border-0"
                            />
                        </label>

                        <nav
                            aria-label="Kategori menu"
                            className="bg-susu rounded-2xl p-1.5 flex gap-1 overflow-x-auto shadow-card"
                        >
                            {[{ id: null, name: "Semua" }, ...categories].map((cat) => (
                                <button
                                    key={cat.id ?? "semua"}
                                    type="button"
                                    onClick={() => setActiveCat(cat.id)}
                                    aria-pressed={activeCat === cat.id}
                                    className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold ${
                                        activeCat === cat.id ? "bg-kertas text-jingga" : "text-gula"
                                    }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {visible.length === 0 ? (
                        <p className="py-12 text-center text-gula">
                            Tidak ada menu yang cocok. Coba kata lain.
                        </p>
                    ) : (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {visible.map((menu) => (
                                <li
                                    key={menu.id}
                                    className="bg-susu rounded-2xl shadow-card p-3 flex flex-col"
                                >
                                    <div
                                        className={`aspect-[4/3] rounded-xl overflow-hidden ${
                                            menu.is_available ? "" : "opacity-50"
                                        }`}
                                    >
                                        <MenuPhoto menu={menu} />
                                    </div>

                                    <div className="px-1 pt-3 flex-1">
                                        <h2 className="font-semibold leading-snug">{menu.name}</h2>
                                        <p className="text-xs text-gula mt-0.5">
                                            {menu.category?.name ?? "Tanpa kategori"}
                                        </p>
                                        <p className="font-display font-bold text-jingga mt-1">
                                            Rp {rupiah(menu.price)}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={menu.is_available}
                                        onClick={() => toggleAvailable(menu)}
                                        className="flex items-center gap-2 text-sm font-semibold px-1 mt-3"
                                    >
                                        <span
                                            className="w-10 h-6 rounded-full p-0.5 flex"
                                            style={{
                                                background: menu.is_available
                                                    ? "var(--jingga)"
                                                    : "var(--garis)",
                                                justifyContent: menu.is_available
                                                    ? "flex-end"
                                                    : "flex-start",
                                            }}
                                        >
                                            <span className="w-5 h-5 rounded-full bg-susu" />
                                        </span>
                                        {menu.is_available ? "Tersedia" : "Habis"}
                                    </button>

                                    <div className="grid grid-cols-2 gap-2 mt-3">
                                        <Link
                                            href={route("admin.menus.edit", menu.id)}
                                            className="rounded-xl border-2 border-garis py-2 text-center text-sm font-semibold"
                                        >
                                            Ubah
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setTarget(menu)}
                                            className="rounded-xl bg-kertas py-2 text-sm font-semibold text-gula"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}

            {target && (
                <ConfirmDialog
                    title={`Hapus ${target.name}?`}
                    message="Menu akan dihapus dari daftar. Menu yang sudah pernah dipesan tidak bisa dihapus, ubah statusnya jadi Habis."
                    confirmLabel="Ya, hapus"
                    busy={deleting}
                    onConfirm={confirmDelete}
                    onCancel={() => setTarget(null)}
                />
            )}
        </AdminLayout>
    );
}
