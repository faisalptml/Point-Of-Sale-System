<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MenuCategory;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MenuCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Admin/MenuCategories/Index', [
            'categories' => MenuCategory::withCount('menus')->orderBy('sort_order')->get(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:225'],
            'sort_order' => ['nullable', 'integer'],
        ]);

        MenuCategory::create($validated);

        return back()->with('Success', 'Kategori berhasil ditambahkan.');
    }

    /**
     * Display the specified resource.
     */
    public function show(MenuCategory $menuCategory)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(MenuCategory $menuCategory)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, MenuCategory $menuCategory)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(MenuCategory $menuCategory)
    {
        $alreadyOrdered = OrderItem::whereIn('menu_id', $menuCategory->menus()->select('id'))->exists();

        if ($alreadyOrdered) {
            return back()->with('error', 'Kategori tidak bisa dihapus karena ada menu di dalamnya yang sudah pernah dipesan. Ubah status menunya jadi Habis.');
        }

        $menuCategory->delete();

        return back()->with('success', 'Kategori berhasil dihapus.');
    }
}
