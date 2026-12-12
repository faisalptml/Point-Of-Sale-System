import { useEffect, useRef } from "react";

export default function ConfirmDialog({
    title,
    message,
    confirmLabel = "Ya, lanjut",
    busy = false,
    onConfirm,
    onCancel,
}) {
    const cancelRef = useRef(null);

    // fokus awal di tombol Batal
    useEffect(() => {
        cancelRef.current?.focus();
    }, []);

    // Menutup popup dengan tombol Esc
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape" && !busy) onCancel();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [busy, onCancel]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
        >
            <div className="absolute inset-0 bg-black/40" onClick={() => !busy && onCancel()} />
            <div className="relative w-full max-w-sm bg-susu text-kopi rounded-2xl shadow-card p-6">
                <h2 id="confirm-title" className="font-display text-xl font-bold">
                    {title}
                </h2>
                <p className="text-sm text-gula mt-2">{message}</p>

                <div className="grid grid-cols-2 gap-3 mt-5">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        disabled={busy}
                        className="rounded-xl border-2 border-garis py-3 font-semibold"
                    >
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        className="btn-jingga rounded-xl py-3 font-semibold"
                    >
                        {busy ? "Memproses..." : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
