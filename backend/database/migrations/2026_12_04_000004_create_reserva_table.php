<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reserva', function (Blueprint $table) {
            $table->id('idreserva');
            $table->unsignedBigInteger('idcliente');
            $table->unsignedBigInteger('idmesa');
            $table->date('fecha');
            $table->time('hora');
            $table->unsignedTinyInteger('comensales');
            $table->enum('estado', ['confirmed', 'pending', 'cancelled'])->default('pending');
            $table->decimal('subtotal_prepedido', 10, 2)->default(0);
            $table->decimal('monto_pagado', 10, 2)->default(0);
            $table->decimal('monto_pendiente', 10, 2)->default(0);
            $table->string('metodo_pago', 50)->nullable();
            $table->timestamps();

            $table->foreign('idcliente')
                ->references('idcliente')
                ->on('cliente')
                ->onDelete('cascade');

            $table->foreign('idmesa')
                ->references('idmesa')
                ->on('mesa')
                ->onDelete('restrict');

            $table->index(['idmesa', 'fecha', 'hora']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reserva');
    }
};
