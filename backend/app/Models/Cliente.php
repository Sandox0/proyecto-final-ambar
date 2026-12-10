<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cliente extends Model
{
    protected $table = 'cliente';

    protected $primaryKey = 'idcliente';

    public $timestamps = true;

    protected $fillable = [
        'nombre_completo',
        'correo',
        'telefono',
    ];

    public function reservas(): HasMany
    {
        return $this->hasMany(Reserva::class, 'idcliente', 'idcliente');
    }
}
