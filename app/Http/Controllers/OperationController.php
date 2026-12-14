<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\Employee;
use App\Services\MovementService;
use App\Support\Ar;
use App\Support\Labels;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class OperationController extends Controller
{
    public function create(Request $r)
    {
        $ids = array_values(array_filter(array_map('intval', explode(',', (string) $r->input('assets', $r->input('asset', ''))))));

        return Inertia::render('Operations/Create', [
            'assets' => Asset::with('holder:id,name')->where('status', '!=', 'written_off')->orderBy('tag')
                ->get(['id', 'tag', 'name', 'serial_no', 'status', 'condition', 'holder_id']),
            'employees' => Employee::where('is_active', true)->orderBy('name')->get(['id', 'name', 'department']),
            'preset' => [
                'type'        => $r->input('type', 'issue'),
                'employee_id' => $r->input('employee', ''),
                'asset_ids'   => $ids,
            ],
        ]);
    }

    public function store(Request $r, MovementService $svc)
    {
        $d = $r->validate([
            'type'        => ['required', Rule::in(['issue', 'return', 'maintenance_out', 'maintenance_in', 'write_off'])],
            'moved_at'    => 'required|date',
            'employee_id' => 'required_if:type,issue|nullable|exists:employees,id',
            'asset_ids'   => 'required|array|min:1',
            'asset_ids.*' => 'integer|exists:assets,id',
            'condition'   => ['nullable', Rule::in(array_keys(Labels::CONDITION))],
            'notes'       => 'nullable|string|max:1000',
        ], Ar::messages(), Ar::attributes());

        $voucher = $svc->run($d['type'], $d['asset_ids'], $d, $r->user()->id);

        return redirect()->route('vouchers.show', $voucher)->with('success', 'تم تسجيل العملية.');
    }
}
