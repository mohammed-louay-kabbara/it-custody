<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Movement extends Model
{
    protected $guarded = [];

    protected $casts = ['moved_at' => 'date:Y-m-d'];

    const WITH = [
        'asset:id,tag,name,serial_no,category_id',
        'asset.category:id,name',
        'employee:id,name',
        'fromEmployee:id,name',
        'voucher:id,number',
    ];

    const GROUPS = [
        'receive'     => ['receive'],
        'issue'       => ['issue', 'transfer'],
        'return'      => ['return'],
        'maintenance' => ['maintenance_out', 'maintenance_in'],
        'write_off'   => ['write_off'],
    ];

    public function asset()
    {
        return $this->belongsTo(Asset::class);
    }

    public function voucher()
    {
        return $this->belongsTo(Voucher::class);
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function fromEmployee()
    {
        return $this->belongsTo(Employee::class, 'from_employee_id');
    }

    public function scopeFilter(Builder $q, array $f): Builder
    {
        if (!empty($f['from'])) {
            $q->whereDate('moved_at', '>=', $f['from']);
        }
        if (!empty($f['to'])) {
            $q->whereDate('moved_at', '<=', $f['to']);
        }
        if (!empty($f['group']) && isset(self::GROUPS[$f['group']])) {
            $q->whereIn('type', self::GROUPS[$f['group']]);
        }
        if (!empty($f['employee_id'])) {
            $e = $f['employee_id'];
            $q->where(fn ($w) => $w->where('employee_id', $e)->orWhere('from_employee_id', $e));
        }
        if (!empty($f['category_id'])) {
            $c = $f['category_id'];
            $q->whereHas('asset', fn ($a) => $a->where('category_id', $c));
        }
        if (!empty($f['search'])) {
            $s = '%' . $f['search'] . '%';
            $q->whereHas('asset', fn ($a) => $a->where(
                fn ($w) => $w->where('tag', 'like', $s)->orWhere('name', 'like', $s)->orWhere('serial_no', 'like', $s)
            ));
        }

        return $q;
    }
}
