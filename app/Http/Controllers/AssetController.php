<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use App\Models\Category;
use App\Models\Purchase;
use App\Services\MovementService;
use App\Support\Ar;
use App\Support\Labels;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AssetController extends Controller
{
    public function index(Request $r)
    {
        $q = Asset::with(['category:id,name', 'holder:id,name'])->orderByDesc('id');

        if ($s = trim((string) $r->input('search'))) {
            $like = "%$s%";
            $q->where(fn ($w) => $w->where('tag', 'like', $like)->orWhere('name', 'like', $like)
                ->orWhere('serial_no', 'like', $like)->orWhere('brand', 'like', $like)->orWhere('model', 'like', $like));
        }
        foreach (['category_id', 'status', 'holder_id', 'purchase_id'] as $f) {
            if ($r->filled($f)) {
                $q->where($f, $r->input($f));
            }
        }

        return Inertia::render('Assets/Index', [
            'assets'     => $q->paginate(25)->withQueryString(),
            'filters'    => $r->only(['search', 'category_id', 'status', 'holder_id', 'purchase_id']),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
            'employees'  => \App\Models\Employee::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function create()
    {
        return Inertia::render('Assets/Create', [
            'categories' => Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $r, MovementService $svc)
    {
        $d = $r->validate([
            'category_id'    => 'required|exists:categories,id',
            'name'           => 'required|string|max:150',
            'brand'          => 'nullable|string|max:80',
            'model'          => 'nullable|string|max:80',
            'quantity'       => 'required|integer|min:1|max:200',
            'serials'        => 'nullable|string',
            'condition'      => ['required', Rule::in(array_keys(Labels::CONDITION))],
            'moved_at'       => 'required|date',
            'supplier'       => 'nullable|string|max:120',
            'invoice_no'     => 'nullable|string|max:60',
            'purchase_date'  => 'nullable|date',
            'invoice_file'   => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
            'unit_price'     => 'nullable|numeric|min:0',
            'warranty_until' => 'nullable|date',
            'specs'          => 'nullable|string|max:2000',
            'notes'          => 'nullable|string|max:1000',
        ], Ar::messages(), Ar::attributes());

        $serials = collect(preg_split('/\r\n|\r|\n/', (string) ($d['serials'] ?? '')))
            ->map(fn ($s) => trim($s))->filter()->values();

        if ($serials->count() > $d['quantity']) {
            throw ValidationException::withMessages(['serials' => 'عدد الأرقام التسلسلية أكبر من عدد الأجهزة.']);
        }
        if ($serials->unique()->count() !== $serials->count()) {
            throw ValidationException::withMessages(['serials' => 'يوجد رقم تسلسلي مكرر في القائمة.']);
        }
        if ($serials->isNotEmpty() && ($dup = Asset::whereIn('serial_no', $serials->all())->value('serial_no'))) {
            throw ValidationException::withMessages(['serials' => "الرقم التسلسلي {$dup} مسجّل مسبقاً."]);
        }

        $cat = Category::findOrFail($d['category_id']);

        $voucher = DB::transaction(function () use ($r, $d, $serials, $cat, $svc) {
            $purchase = null;
            if (!empty($d['supplier']) || !empty($d['invoice_no']) || $r->hasFile('invoice_file')) {
                $purchase = Purchase::create([
                    'supplier'      => $d['supplier'] ?? null,
                    'invoice_no'    => $d['invoice_no'] ?? null,
                    'purchase_date' => $d['purchase_date'] ?? $d['moved_at'],
                    'file_path'     => $r->hasFile('invoice_file') ? $r->file('invoice_file')->store('invoices', 'public') : null,
                    'created_by'    => $r->user()->id,
                ]);
            }

            $ids = [];
            for ($i = 0; $i < $d['quantity']; $i++) {
                $ids[] = Asset::create([
                    'tag'            => Asset::nextTag($cat),
                    'category_id'    => $cat->id,
                    'name'           => $d['name'],
                    'brand'          => $d['brand'] ?? null,
                    'model'          => $d['model'] ?? null,
                    'serial_no'      => $serials[$i] ?? null,
                    'specs'          => $d['specs'] ?? null,
                    'purchase_id'    => $purchase?->id,
                    'unit_price'     => $d['unit_price'] ?? null,
                    'warranty_until' => $d['warranty_until'] ?? null,
                    'status'         => 'in_stock',
                    'condition'      => $d['condition'],
                    'notes'          => $d['notes'] ?? null,
                ])->id;
            }

            return $svc->run('receive', $ids, [
                'moved_at'  => $d['moved_at'],
                'condition' => $d['condition'],
                'notes'     => $d['notes'] ?? null,
            ], $r->user()->id);
        });

        return redirect()->route('vouchers.show', $voucher)
            ->with('success', "تمت إضافة {$d['quantity']} جهاز إلى المخزن.");
    }

    public function show(Asset $asset)
    {
        $asset->load(['category', 'holder', 'purchase']);

        return Inertia::render('Assets/Show', [
            'asset'      => $asset,
            'movements'  => $asset->movements()
                ->with(['employee:id,name', 'fromEmployee:id,name', 'voucher:id,number'])
                ->orderByDesc('moved_at')->orderByDesc('id')->get(),
            'tagUrl'     => url('/a/' . $asset->tag),
            'categories' => Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $r, Asset $asset)
    {
        $d = $r->validate([
            'category_id'    => 'required|exists:categories,id',
            'name'           => 'required|string|max:150',
            'brand'          => 'nullable|string|max:80',
            'model'          => 'nullable|string|max:80',
            'serial_no'      => 'nullable|string|max:120',
            'specs'          => 'nullable|string|max:2000',
            'unit_price'     => 'nullable|numeric|min:0',
            'warranty_until' => 'nullable|date',
            'condition'      => ['required', Rule::in(array_keys(Labels::CONDITION))],
            'notes'          => 'nullable|string|max:1000',
        ], Ar::messages(), Ar::attributes());

        $asset->update($d);

        return back()->with('success', 'تم حفظ التعديلات.');
    }

    public function byTag(string $tag)
    {
        return redirect()->route('assets.show', Asset::where('tag', $tag)->firstOrFail());
    }
}
