<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LabelController extends Controller
{
    public function index(Request $r)
    {
        return Inertia::render('Labels/Index', [
            'assets'     => Asset::where('status', '!=', 'written_off')->orderBy('tag')->get(['id', 'tag', 'name', 'category_id']),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'preselected' => array_values(array_filter(array_map('intval', explode(',', (string) $r->input('ids', ''))))),
            'baseUrl'    => $r->getSchemeAndHttpHost(),
            'appName'    => config('app.name'),
        ]);
    }
}
