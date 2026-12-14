<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Purchase extends Model
{
    protected $guarded = [];

    protected $casts = ['purchase_date' => 'date:Y-m-d'];

    protected $appends = ['file_url'];

    public function assets()
    {
        return $this->hasMany(Asset::class);
    }

    public function getFileUrlAttribute(): ?string
    {
        return $this->file_path ? Storage::url($this->file_path) : null;
    }
}
