import { useEffect, useRef, useState } from "react";
import { Link } from "@inertiajs/react";

const inputClass =
    "w-full rounded-xl border-2 border-garis bg-kertas text-kopi px-3 py-3 text-sm";

function Field({ id, label, error, children }) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-semibold mb-1">
                {label}
            </label>
            {children}
            {error && <p className="text-sm text-jingga mt-1">{error}</p>}
        </div>
    );
}

// kecilkan foto di browser sebelum diunggah, supaya foto HP yang besar tetap bisa dipakai
async function shrinkImage(file, maxSide = 1200, quality = 0.85) {
    const work = (async () => {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bitmap.width * scale);
        canvas.height = Math.round(bitmap.height * scale);

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close?.();

        const blob = await new Promise((resolve) =>
            canvas.toBlob(resolve, "image/jpeg", quality)
        );
        if (!blob || blob.size >= file.size) return file;

        return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, {
            type: "image/jpeg",
        });
    })();
    work.catch(() => {});

    // kalau pemrosesan macet lebih dari 8 detik, pakai foto aslinya
    const timeout = new Promise((resolve) => setTimeout(() => resolve(file), 8000));

    try {
        return await Promise.race([work, timeout]);
    } catch (error) {
        console.warn("Foto tidak bisa dikecilkan, memakai foto asli.", error);
        return file;
    }
}

export default function MenuForm({
    form,
    categories,
    onSubmit,
    submitLabel,
    currentImage = null,
}) {
    const { data, setData, processing, errors } = form;
    const fileRef = useRef(null);
    const [objectUrl, setObjectUrl] = useState(null);
    const [fileError, setFileError] = useState("");
    const [reading, setReading] = useState(false);

    // pratinjau untuk foto yang baru dipilih
    useEffect(() => {
        if (!data.image) {
            setObjectUrl(null);
            return;
        }
        const url = URL.createObjectURL(data.image);
        setObjectUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [data.image]);

    const existingUrl = currentImage && !data.remove_image ? `/storage/${currentImage}` : null;
    const preview = objectUrl ?? existingUrl;

    const onPick = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 20 * 1024 * 1024) {
            setFileError("Foto terlalu besar. Pilih foto di bawah 20 MB.");
            if (fileRef.current) fileRef.current.value = "";
            return;
        }

        let small;
            setReading(true);
            try {
                small = await shrinkImage(file);
            } finally {
                setReading(false);
            }

        if (small.size > 2 * 1024 * 1024) {
            setFileError("Foto masih lebih dari 2 MB setelah dikecilkan. Pilih foto lain.");
            if (fileRef.current) fileRef.current.value = "";
            return;
        }

        setFileError("");
        setData((prev) => ({ ...prev, image: small, remove_image: false }));
    };

    const removeOrCancel = () => {
        if (fileRef.current) fileRef.current.value = "";
        setFileError("");
        setData((prev) =>
            prev.image ? { ...prev, image: null } : { ...prev, remove_image: true }
        );
    };

    const restore = () => setData((prev) => ({ ...prev, remove_image: false }));

    if (categories.length === 0) {
        return (
            <div className="bg-susu rounded-2xl shadow-card p-6 max-w-lg">
                <p className="text-gula">Setiap menu harus punya kategori. Buat kategori dulu.</p>
                <Link
                    href={route("admin.menu-categories.index")}
                    className="btn-jingga inline-block rounded-xl px-4 py-2 text-sm font-semibold mt-4"
                >
                    Buat kategori
                </Link>
            </div>
        );
    }

    return (
        <form
            onSubmit={onSubmit}
            className="bg-susu rounded-2xl shadow-card p-5 max-w-lg space-y-4"
        >
            <Field id="image" label="Foto menu (opsional)" error={fileError || errors.image}>
                <div className="flex items-start gap-4">
                    <div className="w-28 h-24 rounded-xl overflow-hidden bg-kertas shrink-0">
                        {preview ? (
                            <img
                                src={preview}
                                alt="Pratinjau foto menu"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center px-2 text-center text-xs text-gula">
                                {data.remove_image ? "Foto akan dihapus" : "Belum ada foto"}
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 space-y-2">
                        <input
                            id="image"
                            ref={fileRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={onPick}
                            className="block w-full text-sm text-gula file:mr-3 file:rounded-xl file:border-0 file:bg-[color:var(--kertas)] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[color:var(--jingga)]"
                        />
                        {reading && <p className="text-xs text-gula">Memproses foto...</p>}
                        {preview && (
                            <button
                                type="button"
                                onClick={removeOrCancel}
                                className="block text-sm font-semibold text-gula"
                            >
                                {data.image ? "Batal pilih foto" : "Hapus foto"}
                            </button>
                        )}
                        {data.remove_image && !objectUrl && (
                            <button
                                type="button"
                                onClick={restore}
                                className="block text-sm font-semibold text-jingga"
                            >
                                Kembalikan foto lama
                            </button>
                        )}
                        <p className="text-xs text-gula">
                            JPG, PNG, atau WebP. Foto otomatis dikecilkan sebelum diunggah.
                        </p>
                    </div>
                </div>
            </Field>

            <Field id="menu_category_id" label="Kategori" error={errors.menu_category_id}>
                <select
                    id="menu_category_id"
                    value={data.menu_category_id}
                    onChange={(e) => setData("menu_category_id", e.target.value)}
                    className={'${inputClass} select-field'}
                >
                    {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </Field>

            <Field id="name" label="Nama menu" error={errors.name}>
                <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    placeholder="Contoh: Nasi Goreng"
                    className={inputClass}
                />
            </Field>

            <Field id="description" label="Deskripsi (opsional)" error={errors.description}>
                <textarea
                    id="description"
                    rows={3}
                    value={data.description}
                    onChange={(e) => setData("description", e.target.value)}
                    className={inputClass}
                />
            </Field>

            <Field id="price" label="Harga (Rp)" error={errors.price}>
                <input
                    id="price"
                    type="number"
                    min="0"
                    value={data.price}
                    onChange={(e) => setData("price", e.target.value)}
                    placeholder="Contoh: 15000"
                    className={inputClass}
                />
            </Field>

            <label className="flex items-start gap-3">
                <input
                    type="checkbox"
                    checked={data.is_available}
                    onChange={(e) => setData("is_available", e.target.checked)}
                    className="mt-0.5 w-5 h-5 rounded text-jingga"
                />
                <span>
                    <span className="block text-sm font-semibold">
                        Tampilkan di halaman pelanggan
                    </span>
                    <span className="block text-xs text-gula">
                        Matikan kalau stoknya habis. Menu tidak akan muncul di daftar pelanggan.
                    </span>
                </span>
            </label>

            <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                    href={route("admin.menus.index")}
                    className="rounded-xl border-2 border-garis py-3 text-center font-semibold"
                >
                    Batal
                </Link>
                <button
                    type="submit"
                    disabled={processing || reading}
                    className="btn-jingga rounded-xl py-3 font-semibold"
                >
                    {processing ? "Menyimpan..." : submitLabel}
                </button>
            </div>
        </form>
    );
}
