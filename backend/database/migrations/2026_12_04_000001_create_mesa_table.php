<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mesa', function (Blueprint $table) {
            $table->id('idmesa');
            $table->string('codigoinventario', 20)->unique();
            $table->string('nombremesa', 50)->unique();
            $table->string('descripcionmesa', 255)->nullable();
            $table->enum('ubicacionmesa', [
                'Cocina Abierta & Barra',
                'Salón Principal',
                'Terraza Botánica',
            ]);
            $table->unsignedTinyInteger('cantidadsillas');
            $table->enum('estado', ['activa', 'inactiva'])->default('activa');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mesa');
    }
};
