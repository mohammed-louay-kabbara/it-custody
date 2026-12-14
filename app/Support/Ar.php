<?php

namespace App\Support;

class Ar
{
    public static function messages(): array
    {
        return [
            'required'       => 'حقل :attribute مطلوب.',
            'required_if'    => 'حقل :attribute مطلوب.',
            'exists'         => 'قيمة :attribute غير صحيحة.',
            'unique'         => 'قيمة :attribute مستخدمة مسبقاً.',
            'date'           => 'قيمة :attribute ليست تاريخاً صحيحاً.',
            'integer'        => 'حقل :attribute يجب أن يكون رقماً صحيحاً.',
            'numeric'        => 'حقل :attribute يجب أن يكون رقماً.',
            'min'            => 'قيمة :attribute أقل من المسموح.',
            'max'            => 'قيمة :attribute أكبر من المسموح.',
            'in'             => 'قيمة :attribute غير صحيحة.',
            'array'          => 'حقل :attribute غير صحيح.',
            'file'           => 'حقل :attribute يجب أن يكون ملفاً.',
            'mimes'          => 'نوع ملف :attribute غير مسموح (PDF أو صورة فقط).',
            'regex'          => 'صيغة :attribute غير صحيحة.',
            'string'         => 'حقل :attribute غير صحيح.',
        ];
    }

    public static function attributes(): array
    {
        return [
            'name' => 'الاسم', 'category_id' => 'الفئة', 'brand' => 'الماركة', 'model' => 'الموديل',
            'quantity' => 'العدد', 'serials' => 'الأرقام التسلسلية', 'serial_no' => 'الرقم التسلسلي',
            'condition' => 'الحالة', 'moved_at' => 'التاريخ', 'supplier' => 'المورّد',
            'invoice_no' => 'رقم الفاتورة', 'purchase_date' => 'تاريخ الشراء',
            'invoice_file' => 'ملف الفاتورة', 'file' => 'ملف الفاتورة', 'unit_price' => 'السعر',
            'warranty_until' => 'نهاية الكفالة', 'specs' => 'المواصفات', 'notes' => 'الملاحظات',
            'type' => 'نوع العملية', 'employee_id' => 'الموظف', 'asset_ids' => 'الأجهزة',
            'department' => 'القسم', 'phone' => 'الهاتف', 'prefix' => 'الرمز',
        ];
    }
}
