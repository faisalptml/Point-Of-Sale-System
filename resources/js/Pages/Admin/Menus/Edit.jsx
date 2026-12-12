import { useForm } from "@inertiajs/react";
import AdminLayout from "../../../Components/AdminLayout";
import MenuForm from "../../../Components/MenuForm";

export default function Edit({ menu, categories }) {
    // _method: "put" karena PUT tidak bisa membawa file, jadi dikirim sebagai POST
    const form = useForm({
        _method: "put",
        menu_category_id: menu.menu_category_id,
        name: menu.name,
        description: menu.description ?? "",
        price: Number(menu.price),
        is_available: Boolean(menu.is_available),
        image: null,
        remove_image: false,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route("admin.menus.update", menu.id), { forceFormData: true });
    };

    return (
        <AdminLayout title={`Ubah ${menu.name}`}>
            <MenuForm
                form={form}
                categories={categories}
                onSubmit={submit}
                submitLabel="Simpan perubahan"
                currentImage={menu.image_path}
            />
        </AdminLayout>
    );
}
