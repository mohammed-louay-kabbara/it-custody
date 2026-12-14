<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\Category;
use App\Models\Employee;
use App\Models\Movement;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $status = Asset::select('status', DB::raw('count(*) as c'))->groupBy('status')->pluck('c', 'status');

        $byCategory = Category::withCount([
            'assets as in_stock_count'    => fn ($q) => $q->where('status', 'in_stock'),
            'assets as assigned_count'    => fn ($q) => $q->where('status', 'assigned'),
            'assets as maintenance_count' => fn ($q) => $q->where('status', 'maintenance'),
        ])->orderBy('name')->get()
            ->filter(fn ($c) => $c->in_stock_count + $c->assigned_count + $c->maintenance_count > 0)
            ->values();

        $holders = Employee::withCount(['assets as held_count' => fn ($q) => $q->where('status', 'assigned')])
            ->get()->filter(fn ($e) => $e->held_count > 0)->sortByDesc('held_count')->take(8)->values();

        return Inertia::render('Dashboard', [
            'counts' => [
                'in_stock'    => $status['in_stock'] ?? 0,
                'assigned'    => $status['assigned'] ?? 0,
                'maintenance' => $status['maintenance'] ?? 0,
                'written_off' => $status['written_off'] ?? 0,
                'poor'        => Asset::whereIn('condition', ['poor', 'damaged'])->where('status', '!=', 'written_off')->count(),
            ],
            'byCategory' => $byCategory,
            'holders'    => $holders,
            'recent'     => Movement::with(['asset:id,tag,name', 'employee:id,name', 'fromEmployee:id,name'])
                ->orderByDesc('moved_at')->orderByDesc('id')->limit(10)->get(),
            'warranty'   => Asset::whereNotNull('warranty_until')
                ->whereBetween('warranty_until', [today(), today()->addDays(60)])
                ->where('status', '!=', 'written_off')
                ->orderBy('warranty_until')->limit(10)->get(['id', 'tag', 'name', 'warranty_until']),
        ]);
    }
}
