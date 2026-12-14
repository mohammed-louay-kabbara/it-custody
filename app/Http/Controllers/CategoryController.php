<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Support\Ar;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index()
    {
        return Inertia::render('Categories/Index', [
            'categories' => Category::withCount('assets')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $r)
    {
        $d = $r->validate([
            'name'   => 'required|string|max:80|unique:categories,name',
            'prefix' => ['required', 'regex:/^[A-Za-z0-9]{2,8}$/', 'unique:categories,prefix'],
        ], Ar::messages(), Ar::attributes());
        $d['prefix'] = strtoupper($d['prefix']);
        Category::create($d);

        return back()->with('success', 'تمت إضافة الفئة.');
    }

    public function update(Request $r, Category $category)
    {
        $d = $r->validate([
            'name'   => ['required', 'string', 'max:80', Rule::unique('categories', 'name')->ignore($category->id)],
            'prefix' => ['required', 'regex:/^[A-Za-z0-9]{2,8}$/', Rule::unique('categories', 'prefix')->ignore($category->id)],
        ], Ar::messages(), Ar::attributes());
        $d['prefix'] = strtoupper($d['prefix']);
        $category->update($d);

        return back()->with('success', 'تم حفظ التعديلات.');
    }
}
