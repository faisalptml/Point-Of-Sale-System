import { useForm } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import TableForm from "../../../Components/TableForm";

export default function Edit({ table }) {
    const form = useForm({
        name: table.name,
        capacity: table.capacity,
        status: table.status,
    });

    const submit = (e) => {
        e.preventDefault();
        form.put(route("admin.tables.update", table.id));
    };

    return (
        <AdminLayout title={`Ubah ${table.name}`}>
            <TableForm form={form} onSubmit={submit} submitLabel="Simpan perubahan" showStatus />
        </AdminLayout>
    );
}
