<?php

namespace App\Http\Controllers;

use App\Models\Employee;
use App\Models\Movement;
use App\Support\Ar;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index()
    {
        return Inertia::render('Employees/Index', [
            'employees' => Employee::withCount(['assets as held_count' => fn ($q) => $q->where('status', 'assigned')])
                ->orderByDesc('is_active')->orderBy('name')->get(),
        ]);
    }

    public function store(Request $r)
    {
        Employee::create($r->validate($this->rules(), Ar::messages(), Ar::attributes()) + ['is_active' => true]);

        return back()->with('success', 'تمت إضافة الموظف.');
    }

    public function update(Request $r, Employee $employee)
    {
        $employee->update($r->validate($this->rules() + ['is_active' => 'boolean'], Ar::messages(), Ar::attributes()));

        return back()->with('success', 'تم حفظ التعديلات.');
    }

    public function show(Request $r, Employee $employee)
    {
        $filters = $r->only(['from', 'to']);

        $holdings = $employee->assets()->with('category:id,name')->where('status', 'assigned')->orderBy('tag')->get()
            ->map(function ($a) use ($employee) {
                $a->since = Movement::where('asset_id', $a->id)->where('employee_id', $employee->id)
                    ->whereIn('type', ['issue', 'transfer'])->max('moved_at');

                return $a;
            });

        return Inertia::render('Employees/Show', [
            'employee'  => $employee,
            'holdings'  => $holdings,
            'movements' => Movement::with(Movement::WITH)
                ->filter($filters + ['employee_id' => $employee->id])
                ->orderByDesc('moved_at')->orderByDesc('id')->get(),
            'filters'   => $filters,
        ]);
    }

    private function rules(): array
    {
        return [
            'name'       => 'required|string|max:120',
            'department' => 'nullable|string|max:120',
            'phone'      => 'nullable|string|max:40',
            'notes'      => 'nullable|string|max:1000',
        ];
    }
}
