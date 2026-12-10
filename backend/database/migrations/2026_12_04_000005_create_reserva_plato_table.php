<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reserva_plato', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('idreserva');
            $table->unsignedBigInteger('idplato');
            $table->unsignedInteger('cantidad')->default(1);
            $table->decimal('precio_unitario', 10, 2);
            $table->timestamps();

            $table->foreign('idreserva')
                ->references('idreserva')
                ->on('reserva')
                ->onDelete('cascade');

            $table->foreign('idplato')
                ->references('idplato')
                ->on('platos')
                ->onDelete('restrict');

            $table->unique(['idreserva', 'idplato']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reserva_plato');
    }
};
