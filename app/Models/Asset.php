<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Asset extends Model
{
    protected $guarded = [];

    protected $casts = [
        'warranty_until' => 'date:Y-m-d',
        'unit_price'     => 'decimal:2',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function holder()
    {
        return $this->belongsTo(Employee::class, 'holder_id');
    }

    public function purchase()
    {
        return $this->belongsTo(Purchase::class);
    }

    public function movements()
    {
        return $this->hasMany(Movement::class);
    }

    /** Next free inventory tag for a category, e.g. LAP-0007 */
    public static function nextTag(Category $category): string
    {
        $n = static::where('category_id', $category->id)->count();
        do {
            $n++;
            $tag = $category->prefix . '-' . str_pad((string) $n, 4, '0', STR_PAD_LEFT);
        } while (static::where('tag', $tag)->exists());

        return $tag;
    }
}
