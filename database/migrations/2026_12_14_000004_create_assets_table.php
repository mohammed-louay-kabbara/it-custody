<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assets', function (Blueprint $t) {
            $t->id();
            $t->string('tag')->unique();
            $t->foreignId('category_id')->constrained();
            $t->string('name');
            $t->string('brand')->nullable();
            $t->string('model')->nullable();
            $t->string('serial_no')->nullable()->index();
            $t->text('specs')->nullable();
            $t->foreignId('purchase_id')->nullable()->constrained()->nullOnDelete();
            $t->decimal('unit_price', 12, 2)->nullable();
            $t->date('warranty_until')->nullable();
            $t->string('status', 20)->default('in_stock')->index();
            $t->string('condition', 20)->default('good');
            $t->foreignId('holder_id')->nullable()->constrained('employees')->nullOnDelete();
            $t->text('notes')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assets');
    }
};
