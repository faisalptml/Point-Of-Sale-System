import { useForm } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import MenuForm from "../../../Components/MenuForm";

export default function Create({ categories }) {
    const form = useForm({
        menu_category_id: categories[0]?.id ?? "",
        name: "",
        description: "",
        price: "",
        is_available: true,
        image: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("admin.menus.store"), { forceFormData: true });
    };

    return (
        <AdminLayout title="Tambah menu">
            <MenuForm
                form={form}
                categories={categories}
                onSubmit={submit}
                submitLabel="Simpan menu"
            />
        </AdminLayout>
    );
}
