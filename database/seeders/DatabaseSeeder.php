<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@school.local'],
            ['name' => 'مسؤول تقنية المعلومات', 'password' => Hash::make('ChangeMe@123')]
        );

        $cats = [
            'LAP' => 'لابتوب',
            'PC'  => 'حاسوب مكتبي',
            'MON' => 'شاشة',
            'PRN' => 'طابعة',
            'PRJ' => 'جهاز عرض (بروجكتر)',
            'NET' => 'أجهزة شبكة (راوتر / سويتش)',
            'TAB' => 'تابلت / هاتف',
            'ACC' => 'ملحقات (كيبورد / ماوس / كابلات)',
            'OTH' => 'أخرى',
        ];
        foreach ($cats as $prefix => $name) {
            Category::firstOrCreate(['prefix' => $prefix], ['name' => $name]);
        }
    }
}
