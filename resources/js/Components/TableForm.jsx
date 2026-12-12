import { Link } from "@inertiajs/react";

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

const inputClass =
    "w-full rounded-xl border-2 border-garis bg-kertas text-kopi px-3 py-3 text-sm";

export default function TableForm({ form, onSubmit, submitLabel, showStatus = false }) {
    const { data, setData, processing, errors } = form;

    return (
        <form
            onSubmit={onSubmit}
            className="bg-susu rounded-2xl shadow-card p-5 max-w-lg space-y-4"
        >
            <Field id="name" label="Nama meja" error={errors.name}>
                <input
                    id="name"
                    type="text"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    placeholder="Contoh: Meja 1"
                    className={inputClass}
                />
            </Field>

            <Field id="capacity" label="Kapasitas (orang)" error={errors.capacity}>
                <input
                    id="capacity"
                    type="number"
                    min="1"
                    value={data.capacity}
                    onChange={(e) => setData("capacity", e.target.value)}
                    className={inputClass}
                />
            </Field>

            {showStatus && (
                <Field id="status" label="Status" error={errors.status}>
                    <select
                        id="status"
                        value={data.status}
                        onChange={(e) => setData("status", e.target.value)}
                        className={'${inputClass} select-field'}
                    >
                        <option value="available">Tersedia</option>
                        <option value="occupied">Terisi</option>
                        <option value="reserved">Dipesan</option>
                    </select>
                </Field>
            )}

            <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                    href={route("admin.tables.index")}
                    className="rounded-xl border-2 border-garis py-3 text-center font-semibold"
                >
                    Batal
                </Link>
                <button
                    type="submit"
                    disabled={processing}
                    className="btn-jingga rounded-xl py-3 font-semibold"
                >
                    {processing ? "Menyimpan..." : submitLabel}
                </button>
            </div>
        </form>
    );
}
