<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\MenuCategory;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class MenuController extends Controller
{
    private function rules(): array
    {
        return [
            'menu_category_id' => ['required', 'exists:menu_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'is_available' => ['boolean'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_image' => ['boolean'],
        ];
    }

    public function index()
    {
        return Inertia::render('Admin/Menus/Index', [
            'menus' => Menu::with('category')->latest()->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Menus/Create', [
            'categories' => MenuCategory::orderBy('sort_order')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('menus', 'public');
        }

        unset($validated['image'], $validated['remove_image']);

        Menu::create($validated);

        return redirect()->route('admin.menus.index')->with('success', 'Menu berhasil ditambahkan.');
    }

    public function edit(Menu $menu)
    {
        return Inertia::render('Admin/Menus/Edit', [
            'menu' => $menu,
            'categories' => MenuCategory::orderBy('sort_order')->get(),
        ]);
    }

    public function update(Request $request, Menu $menu)
    {
        $validated = $request->validate($this->rules());

        $oldPath = $menu->image_path;

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')->store('menus', 'public');
        } elseif ($request->boolean('remove_image')) {
            $validated['image_path'] = null;
        }

        unset($validated['image'], $validated['remove_image']);

        $menu->update($validated);

        // hapus file lama setelah data berhasil diperbarui
        if ($oldPath && array_key_exists('image_path', $validated) && $validated['image_path'] !== $oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return redirect()->route('admin.menus.index')->with('Menu berhasil diperbarui.');
    }

    public function destroy(Menu $menu)
    {
        if (OrderItem::where('menu_id', $menu->id)->exists()) {
            return back()->with('error', 'Menu ini sudah pernah dipesan sehingga tidak bisa dihapus. Ubah statusnya jadi Habis supaya tidak tampil di halaman pelanggan.');
        }

        $imagePath = $menu->image_path;

        $menu->delete();

        if ($imagePath) {
            Storage::disk('public')->delete($imagePath);
        }

        return redirect()->route('admin.menus.index')->with('Menu berhasil dihapus.');
    }
}
