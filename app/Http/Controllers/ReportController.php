<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\Category;
use App\Models\Employee;
use App\Models\Movement;
use App\Support\Csv;
use App\Support\Labels;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function movements(Request $r)
    {
        $keys = ['from', 'to', 'group', 'employee_id', 'category_id', 'search'];
        $q = Movement::with(Movement::WITH)->filter($r->only($keys))
            ->orderByDesc('moved_at')->orderByDesc('id');

        if ($r->boolean('export')) {
            $rows = $q->get()->map(fn ($m) => [
                $m->moved_at->format('Y-m-d'),
                Labels::TYPE[$m->type] ?? $m->type,
                $m->asset?->tag,
                $m->asset?->name,
                $m->asset?->category?->name,
                $m->asset?->serial_no,
                $this->party($m),
                Labels::CONDITION[$m->condition] ?? '',
                $m->voucher?->number,
                $m->notes,
            ]);

            return Csv::download('movements-' . date('Ymd') . '.csv',
                ['التاريخ', 'الحركة', 'رقم العهدة', 'الجهاز', 'الفئة', 'الرقم التسلسلي', 'الموظف', 'الحالة', 'رقم المحضر', 'ملاحظات'],
                $rows);
        }

        $summary = (clone $q)->reorder()->select('type', DB::raw('count(*) as c'))->groupBy('type')->pluck('c', 'type');

        return Inertia::render('Reports/Movements', [
            'movements'  => $q->paginate(50)->withQueryString(),
            'summary'    => $summary,
            'filters'    => $r->only($keys),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'employees'  => Employee::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function inventory(Request $r)
    {
        $keys = ['category_id', 'status', 'holder_id', 'search'];
        $q = Asset::with(['category:id,name', 'holder:id,name', 'purchase:id,supplier,invoice_no,purchase_date'])->orderBy('tag');

        foreach (['category_id', 'status', 'holder_id'] as $f) {
            if ($r->filled($f)) {
                $q->where($f, $r->input($f));
            }
        }
        if ($s = trim((string) $r->input('search'))) {
            $like = "%$s%";
            $q->where(fn ($w) => $w->where('tag', 'like', $like)->orWhere('name', 'like', $like)->orWhere('serial_no', 'like', $like));
        }

        if ($r->boolean('export')) {
            $rows = $q->get()->map(fn ($a) => [
                $a->tag, $a->name, $a->brand, $a->model, $a->category?->name, $a->serial_no,
                Labels::STATUS[$a->status] ?? $a->status, $a->holder?->name,
                Labels::CONDITION[$a->condition] ?? '', $a->purchase?->supplier, $a->purchase?->invoice_no,
                $a->purchase?->purchase_date?->format('Y-m-d'), $a->unit_price, $a->warranty_until?->format('Y-m-d'),
            ]);

            return Csv::download('inventory-' . date('Ymd') . '.csv',
                ['رقم العهدة', 'الجهاز', 'الماركة', 'الموديل', 'الفئة', 'الرقم التسلسلي', 'الوضع', 'بعهدة', 'الحالة', 'المورّد', 'رقم الفاتورة', 'تاريخ الشراء', 'السعر', 'نهاية الكفالة'],
                $rows);
        }

        $summary = (clone $q)->reorder()->select('status', DB::raw('count(*) as c'))->groupBy('status')->pluck('c', 'status');

        return Inertia::render('Reports/Inventory', [
            'assets'     => $q->paginate(50)->withQueryString(),
            'summary'    => $summary,
            'filters'    => $r->only($keys),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'employees'  => Employee::orderBy('name')->get(['id', 'name']),
        ]);
    }

    private function party(Movement $m): string
    {
        return match ($m->type) {
            'transfer' => 'إلى ' . $m->employee?->name . ' (من ' . $m->fromEmployee?->name . ')',
            'issue'    => (string) $m->employee?->name,
            default    => (string) $m->fromEmployee?->name,
        };
    }
}
