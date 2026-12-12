import { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import StaffHeader from "../../Components/StaffHeader";

const rupiah = (n) => Number(n).toLocaleString("id-ID");

function Photo({ menu }) {
    if (menu.image_path) {
        return (
            <img
                src={`/storage/${menu.image_path}`}
                alt=""
                loading="lazy"
                className="w-full h-full object-cover"
            />
        );
    }
    return (
        <div className="w-full h-full flex items-center justify-center bg-kertas">
            <span className="font-display text-4xl font-bold text-gula" aria-hidden="true">
                {menu.name.charAt(0).toUpperCase()}
            </span>
        </div>
    );
}

function Stepper({ qty, name, onAdd, onRemove }) {
    return (
        <div className="flex items-center justify-between w-full">
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Kurangi ${name}`}
                className="w-9 h-9 rounded-full bg-kertas text-jingga text-lg font-bold"
            >
                −
            </button>
            <span className="font-semibold" aria-live="polite">
                {qty}
            </span>
            <button
                type="button"
                onClick={onAdd}
                aria-label={`Tambah ${name}`}
                className="w-9 h-9 rounded-full btn-jingga text-lg font-bold"
            >
                +
            </button>
        </div>
    );
}

export default function CreateOrder({ categories }) {
    const [cart, setCart] = useState({});
    const [note, setNote] = useState("");
    const [query, setQuery] = useState("");
    const [activeCat, setActiveCat] = useState(null); // null berarti semua kategori
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const items = Object.values(cart);
    const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + Number(i.menu.price) * i.qty, 0);

    const tabs = categories.filter((c) => c.menus.length > 0);
    const q = query.trim().toLowerCase();
    const sections = tabs
        .filter((c) => activeCat === null || c.id === activeCat)
        .map((c) => ({
            ...c,
            menus: c.menus.filter((m) => m.name.toLowerCase().includes(q)),
        }))
        .filter((c) => c.menus.length > 0);

    const addItem = (menu) => {
        setCart((prev) => ({
            ...prev,
            [menu.id]: { menu, qty: (prev[menu.id]?.qty ?? 0) + 1 },
        }));
    };

    const removeItem = (menu) => {
        setCart((prev) => {
            const qty = (prev[menu.id]?.qty ?? 0) - 1;
            const next = { ...prev };
            if (qty <= 0) delete next[menu.id];
            else next[menu.id] = { menu, qty };
            return next;
        });
    };

    const submitOrder = () => {
        if (totalQty === 0 || submitting) return;

        setSubmitting(true);
        setError("");
        router.post(
            route("kasir.order.store"),
            {
                items: items.map((i) => ({ menu_id: i.menu.id, qty: i.qty })),
                note,
            },
            {
                onError: () =>
                    setError("Pesanan belum tersimpan. Periksa isi pesanan, lalu coba lagi."),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    return (
        <div className="staff-page">
            <Head title="Pesanan take away" />

            <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
                <StaffHeader title="Take away">
                    <Link
                        href={route("kasir.index")}
                        className="rounded-xl border-2 border-garis px-3 py-2 text-sm font-semibold"
                    >
                        Kembali
                    </Link>
                </StaffHeader>

                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem] gap-6 items-start">
                    <div>
                        {tabs.length > 0 && (
                            <div className="sticky top-0 z-10 bg-kertas pt-1 pb-3 space-y-3">
                                <label className="relative block">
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
                                    {[{ id: null, name: "Semua" }, ...tabs].map((cat) => (
                                        <button
                                            key={cat.id ?? "semua"}
                                            type="button"
                                            onClick={() => setActiveCat(cat.id)}
                                            aria-pressed={activeCat === cat.id}
                                            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold ${
                                                activeCat === cat.id
                                                    ? "bg-kertas text-jingga"
                                                    : "text-gula"
                                            }`}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        )}

                        {tabs.length === 0 && (
                            <p className="bg-susu rounded-2xl shadow-card p-6 text-center text-gula">
                                Belum ada menu yang tersedia. Tambahkan menu lewat halaman admin.
                            </p>
                        )}

                        {tabs.length > 0 && sections.length === 0 && (
                            <p className="py-16 text-center text-gula">
                                Tidak ada menu yang cocok. Coba kata lain.
                            </p>
                        )}

                        {sections.map((cat) => (
                            <section key={cat.id} className="pt-3">
                                <h2 className="font-display text-lg font-bold mb-3">{cat.name}</h2>
                                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {cat.menus.map((menu) => {
                                        const qty = cart[menu.id]?.qty ?? 0;
                                        return (
                                            <li
                                                key={menu.id}
                                                className={`bg-susu rounded-2xl p-2 shadow-card border-2 flex flex-col ${
                                                    qty > 0 ? "border-jingga" : "border-transparent"
                                                }`}
                                            >
                                                <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
                                                    <Photo menu={menu} />
                                                    {qty > 0 && (
                                                        <span
                                                            className="absolute top-2 right-2 w-6 h-6 rounded-full btn-jingga flex items-center justify-center"
                                                            aria-hidden="true"
                                                        >
                                                            <svg
                                                                width="14"
                                                                height="14"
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
                                                    )}
                                                </div>

                                                <h3 className="font-semibold text-sm leading-snug mt-2 px-1 line-clamp-2">
                                                    {menu.name}
                                                </h3>
                                                <p className="font-display font-bold text-sm text-jingga px-1 mt-0.5">
                                                    Rp {rupiah(menu.price)}
                                                </p>

                                                <div className="mt-auto pt-2">
                                                    {qty === 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => addItem(menu)}
                                                            aria-label={`Tambah ${menu.name}`}
                                                            className="btn-jingga w-full rounded-xl py-2 text-sm font-semibold"
                                                        >
                                                            Tambah
                                                        </button>
                                                    ) : (
                                                        <Stepper
                                                            qty={qty}
                                                            name={menu.name}
                                                            onAdd={() => addItem(menu)}
                                                            onRemove={() => removeItem(menu)}
                                                        />
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        ))}
                    </div>

                    <aside className="bg-susu rounded-2xl shadow-card p-4 lg:sticky lg:top-6">
                        <div className="flex items-center justify-between">
                            <h2 className="font-display text-lg font-bold">Pesanan take away</h2>
                            <span className="rounded-full bg-kertas text-jingga text-xs font-semibold px-3 py-1">
                                {totalQty} item
                            </span>
                        </div>

                        {items.length === 0 ? (
                            <p className="text-sm text-gula py-8 text-center">
                                Belum ada menu dipilih. Pilih menu dari daftar.
                            </p>
                        ) : (
                            <ul className="mt-1">
                                {items.map(({ menu, qty }) => (
                                    <li
                                        key={menu.id}
                                        className="flex items-center gap-3 py-3 border-b border-garis last:border-b-0"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm leading-snug">
                                                {menu.name}
                                            </p>
                                            <p className="text-sm text-gula">
                                                Rp {rupiah(Number(menu.price) * qty)}
                                            </p>
                                        </div>
                                        <div className="w-28 shrink-0">
                                            <Stepper
                                                qty={qty}
                                                name={menu.name}
                                                onAdd={() => addItem(menu)}
                                                onRemove={() => removeItem(menu)}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <label htmlFor="catatan" className="block text-sm font-semibold mt-3 mb-1">
                            Catatan
                        </label>
                        <textarea
                            id="catatan"
                            rows={2}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Contoh: tidak pakai gula"
                            className="w-full rounded-xl border-2 border-garis bg-kertas text-kopi px-3 py-2 text-sm"
                        />

                        <div className="bg-kertas rounded-xl p-4 mt-3">
                            <div className="flex items-baseline justify-between">
                                <span className="font-semibold">Subtotal</span>
                                <span className="font-display text-xl font-bold text-jingga">
                                    Rp {rupiah(subtotal)}
                                </span>
                            </div>
                            <p className="text-xs text-gula mt-1">
                                Pajak 10% ditambahkan saat pesanan dibuat.
                            </p>
                        </div>

                        {error && (
                            <p role="alert" className="text-sm font-semibold text-jingga mt-3">
                                {error}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={submitOrder}
                            disabled={totalQty === 0 || submitting}
                            className="btn-jingga w-full rounded-xl py-3 font-semibold mt-3"
                        >
                            {submitting ? "Menyimpan..." : "Buat pesanan"}
                        </button>
                    </aside>
                </div>
            </div>
        </div>
    );
}
