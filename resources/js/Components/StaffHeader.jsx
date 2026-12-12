import { useEffect, useRef, useState } from "react";
import { router, usePage } from "@inertiajs/react";

export default function StaffHeader({ title, children }) {
    const { auth } = usePage().props;
    const [confirming, setConfirming] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const cancelRef = useRef(null);

    // fokus awal di tombol Batal, dan tombol Esc menutup popup
    useEffect(() => {
        if (!confirming) return;
        cancelRef.current?.focus();

        const onKey = (e) => {
            if (e.key === "Escape") setConfirming(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [confirming]);

    const logout = () => {
        setLoggingOut(true);
        router.post(route("logout"), {}, { onFinish: () => setLoggingOut(false) });
    };

    return (
        <>
            <header className="bg-susu rounded-2xl shadow-card px-4 py-3 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 mr-auto">
                    <span className="font-display text-xl font-bold">Warkop DPRD</span>
                    <span className="text-sm text-gula">{auth.user?.name}</span>
                    {/* <span className="rounded-full bg-kertas text-jingga text-sm font-semibold px-3 py-1">
                        {title}
                    </span> */}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setConfirming(true)}
                        className="rounded-xl border-2 border-garis px-3 py-2 text-sm font-semibold"
                    >
                        Keluar
                    </button>
                </div>
            </header>

            {confirming && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="logout-title"
                >
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setConfirming(false)}
                    />
                    <div className="relative w-full max-w-sm bg-susu text-kopi rounded-2xl shadow-card p-6">
                        <h2 id="logout-title" className="font-display text-xl font-bold">
                            Keluar dari akun?
                        </h2>
                        <p className="text-sm text-gula mt-2">
                            Kamu akan keluar dari akun {auth.user?.name}. Untuk membuka halaman
                            ini lagi, kamu perlu masuk ulang.
                        </p>

                        <div className="grid grid-cols-2 gap-3 mt-5">
                            <button
                                ref={cancelRef}
                                type="button"
                                onClick={() => setConfirming(false)}
                                className="rounded-xl border-2 border-garis py-3 font-semibold"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={logout}
                                disabled={loggingOut}
                                className="btn-jingga rounded-xl py-3 font-semibold"
                            >
                                {loggingOut ? "Keluar..." : "Ya, keluar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
