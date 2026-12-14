<?php

namespace App\Http\Controllers;

use App\Models\Purchase;
use App\Support\Ar;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PurchaseController extends Controller
{
    public function index()
    {
        return Inertia::render('Purchases/Index', [
            'purchases' => Purchase::withCount('assets')->orderByDesc('purchase_date')->orderByDesc('id')->paginate(25),
        ]);
    }

    public function update(Request $r, Purchase $purchase)
    {
        $d = $r->validate([
            'supplier'      => 'nullable|string|max:120',
            'invoice_no'    => 'nullable|string|max:60',
            'purchase_date' => 'nullable|date',
            'notes'         => 'nullable|string|max:1000',
            'file'          => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
        ], Ar::messages(), Ar::attributes());

        if ($r->hasFile('file')) {
            if ($purchase->file_path) {
                Storage::disk('public')->delete($purchase->file_path);
            }
            $d['file_path'] = $r->file('file')->store('invoices', 'public');
        }
        unset($d['file']);
        $purchase->update($d);

        return back()->with('success', 'تم حفظ بيانات الفاتورة.');
    }
}
