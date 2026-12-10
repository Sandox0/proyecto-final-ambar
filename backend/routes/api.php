<?php

use App\Http\Controllers\ClienteController;
use App\Http\Controllers\MesaController;
use App\Http\Controllers\PlatoController;
use App\Http\Controllers\ReservaController;
use Illuminate\Support\Facades\Route;

Route::apiResource('mesas', MesaController::class);
Route::apiResource('platos', PlatoController::class);
Route::apiResource('clientes', ClienteController::class);
Route::apiResource('reservas', ReservaController::class);

Route::get('/disponibilidad', [ReservaController::class, 'disponibilidad']);

Route::get('/test', function () {
    return 'api funcionando';
});
