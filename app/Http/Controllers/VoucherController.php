<?php

namespace App\Http\Controllers;

use App\Models\Voucher;
use Inertia\Inertia;

class VoucherController extends Controller
{
    public function show(Voucher $voucher)
    {
        $voucher->load([
            'employee:id,name,department',
            'movements.asset.category:id,name',
            'movements.employee:id,name',
            'movements.fromEmployee:id,name',
        ]);

        return Inertia::render('Vouchers/Show', [
            'voucher' => $voucher,
            'appName' => config('app.name'),
        ]);
    }
}
