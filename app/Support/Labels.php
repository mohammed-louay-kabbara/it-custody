<?php

namespace App\Support;

class Labels
{
    const STATUS = [
        'in_stock'    => 'متوفر في المخزن',
        'assigned'    => 'مُسلَّم لموظف',
        'maintenance' => 'في الصيانة',
        'written_off' => 'مشطوب',
    ];

    const CONDITION = [
        'new'     => 'جديد',
        'good'    => 'جيد',
        'fair'    => 'مقبول',
        'poor'    => 'سيئ',
        'damaged' => 'تالف',
    ];

    const TYPE = [
        'receive'         => 'استلام (إدخال)',
        'issue'           => 'تسليم',
        'transfer'        => 'نقل بين موظفين',
        'return'          => 'إرجاع',
        'maintenance_out' => 'إرسال للصيانة',
        'maintenance_in'  => 'عودة من الصيانة',
        'write_off'       => 'شطب',
    ];
}
