import { useEffect, useState } from "react";
import { usePage } from "@inertiajs/react";

export default function FlashMessage() {
    const { flash } = usePage().props;
    const [visible, setVisible] = useState(true);

    // banner tampil lagi setiap ada respons baru, dan hilang sendiri setelah 6 detik
    useEffect(() => {
        setVisible(true);
        const timer = setTimeout(() => setVisible(false), 6000);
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
