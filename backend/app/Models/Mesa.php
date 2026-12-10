<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Mesa extends Model
{
    protected $table = 'mesa';

    protected $primaryKey = 'idmesa';

    public $timestamps = true;

    protected $fillable = [
        'codigoinventario',
        'nombremesa',
        'descripcionmesa',
        'ubicacionmesa',
        'cantidadsillas',
        'estado',
    ];

    protected $casts = [
        'cantidadsillas' => 'integer',
    ];

    public function reservas(): HasMany
    {
        return $this->hasMany(Reserva::class, 'idmesa', 'idmesa');
    }

    public static function requiredCapacityFor(int $comensales): int
    {
        return match (true) {
            $comensales <= 2 => 2,
            $comensales <= 4 => 4,
            default => 6,
        };
    }

    public function scopeAvailableFor(Builder $query, string $fecha, string $hora, int $comensales, ?int $ignoreReservaId = null): Builder
    {
        $requiredCapacity = self::requiredCapacityFor($comensales);
        $normalizedTime = strlen($hora) === 5 ? "{$hora}:00" : $hora;

        return $query->where('estado', 'activa')
            ->where('cantidadsillas', $requiredCapacity)
            ->whereDoesntHave('reservas', function (Builder $q) use ($fecha, $normalizedTime, $ignoreReservaId) {
                $q->whereDate('fecha', $fecha)
                    ->where('hora', $normalizedTime)
                    ->whereIn('estado', ['confirmed', 'pending']);

                if ($ignoreReservaId !== null) {
                    $q->where('idreserva', '!=', $ignoreReservaId);
                }
            });
    }
}
