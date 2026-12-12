import { useForm } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import TableForm from "../../../Components/TableForm";

export default function Create() {
    const form = useForm({ name: "", capacity: 4 });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("admin.tables.store"));
    };

    return (
        <AdminLayout title="Tambah meja">
            <TableForm form={form} onSubmit={submit} submitLabel="Simpan meja" />
        </AdminLayout>
    );
}
