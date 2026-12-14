<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Voucher extends Model
{
    protected $guarded = [];

    protected $casts = ['voucher_date' => 'date:Y-m-d'];

    public function movements()
    {
        return $this->hasMany(Movement::class);
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public static function nextNumber(string $type, string $date): string
    {
        $prefix = [
            'receive' => 'RCV', 'issue' => 'ISS', 'return' => 'RET',
            'maintenance_out' => 'MNO', 'maintenance_in' => 'MNI', 'write_off' => 'WOF',
        ][$type] ?? 'VCH';
        $year = date('Y', strtotime($date));
        $n = static::where('type', $type)->whereYear('voucher_date', $year)->count();
        do {
            $n++;
            $number = "$prefix-$year-" . str_pad((string) $n, 4, '0', STR_PAD_LEFT);
        } while (static::where('number', $number)->exists());

        return $number;
    }
}
