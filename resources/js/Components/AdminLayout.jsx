import { useEffect, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import StaffHeader from "./StaffHeader";

const NAV = [
    { label: "Ringkasan", href: () => route("admin.home"), match: "admin.home"},
    { label: "Laporan", href: () => route("admin.reports.index"), match: "admin.reports.*" },
    { label: "Meja", href: () => route("admin.tables.index"), match: "admin.tables.*" },
    {
        label: "Kategori Menu",
        href: () => route("admin.menu-categories.index"),
        match: "admin.menu-categories.*",
    },
    { label: "Menu", href: () => route("admin.menus.index"), match: "admin.menus.*" },
];

function FlashMessage() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(true);

    // banner tampil lagi setiap ada respons baru, dan hilang sendiri setelah 5 detik
    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
    }, [flash]);

    const message = flash?.success || flash?.error;
    if (!message || !visible) return null;

    const isError = !flash?.success && Boolean(flash?.error);

    return (
        <div
            role={isError ? "alert" : "status"}
            className="bg-susu rounded-2xl shadow-card px-4 py-3 flex items-center justify-between gap-3 border-l-4 border-jingga"
        >
            <p className={`text-sm font-semibold ${isError ? "text-jingga" : ""}`}>{message}</p>
            <button
                type="button"
                onClick={() => setVisible(false)}
                className="text-sm font-semibold text-gula px-2 py-1"
            >
                Tutup
            </button>
        </div>
    );
}

export default function AdminLayout({ title, actions, children }) {
    return (
        <div className="staff-page">
            <Head title={title} />

            <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">
                <StaffHeader title="Admin">
                    <Link
                        href={route("kasir.index")}
                        className="rounded-xl border-2 border-garis px-3 py-2 text-sm font-semibold"
                    >
                        Kasir
                    </Link>
                    <Link
                        href={route("dapur.index")}
                        className="rounded-xl border-2 border-garis px-3 py-2 text-sm font-semibold"
                    >
                        Dapur
                    </Link>
                </StaffHeader>

                <nav
                    aria-label="Menu admin"
                    className="bg-susu rounded-2xl p-1.5 flex gap-1 overflow-x-auto shadow-card"
                >
                    {NAV.map((item) => {
                        const active = route().current(item.match);
                        return (
                            <Link
                                key={item.label}
                                href={item.href()}
                                aria-current={active ? "page" : undefined}
                                className={`shrink-0 rounded-xl px-5 py-2 text-sm font-semibold ${
                                    active ? "bg-kertas text-jingga" : "text-gula"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <FlashMessage />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h1 className="font-display text-2xl font-bold">{title}</h1>
                    {actions}
                </div>

                {children}
            </div>
        </div>
    );
}
