<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Reserva extends Model
{
    protected $table = 'reserva';

    protected $primaryKey = 'idreserva';

    public $timestamps = true;

    protected $fillable = [
        'idcliente',
        'idmesa',
        'fecha',
        'hora',
        'comensales',
        'estado',
        'subtotal_prepedido',
        'monto_pagado',
        'monto_pendiente',
        'metodo_pago',
        'notas',
    ];

    protected $casts = [
        'comensales' => 'integer',
        'subtotal_prepedido' => 'decimal:2',
        'monto_pagado' => 'decimal:2',
        'monto_pendiente' => 'decimal:2',
    ];

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(Cliente::class, 'idcliente', 'idcliente');
    }

    public function mesa(): BelongsTo
    {
        return $this->belongsTo(Mesa::class, 'idmesa', 'idmesa');
    }

    public function platos(): BelongsToMany
    {
        return $this->belongsToMany(Plato::class, 'reserva_plato', 'idreserva', 'idplato')
            ->withPivot(['cantidad', 'precio_unitario'])
            ->withTimestamps();
    }
}
