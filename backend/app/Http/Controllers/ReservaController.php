<?php

namespace App\Http\Controllers;

use App\Models\Mesa;
use App\Models\Plato;
use App\Models\Reserva;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ReservaController extends Controller
{
    private const TURNOS_PERMITIDOS = [
        '13:00',
        '13:30',
        '14:00',
        '14:30',
        '19:30',
        '20:00',
        '20:30',
        '21:00',
        '21:30',
    ];

    public function index(Request $request): JsonResponse
    {
        $query = Reserva::with(['cliente', 'mesa', 'platos'])
            ->orderByDesc('fecha')
            ->orderByDesc('hora');

        if ($request->filled('per_page')) {
            return response()->json($query->paginate((int) $request->input('per_page')), 200);
        }

        return response()->json($query->get(), 200);
    }

    public function show(string $id): JsonResponse
    {
        $reserva = Reserva::with(['cliente', 'mesa', 'platos'])->find($id);

        if (!$reserva) {
            return response()->json(['message' => 'Reserva no encontrada.'], 404);
        }

        return response()->json($reserva, 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateReserva($request);
        $this->ensureMesaAvailable($validated);

        $payment = $this->calculatePaymentSummary(
            $validated['platos'] ?? [],
            (int) $validated['comensales']
        );

        $reserva = DB::transaction(function () use ($validated, $payment) {
            $reserva = Reserva::create([
                'idcliente' => $validated['idcliente'],
                'idmesa' => $validated['idmesa'],
                'fecha' => $validated['fecha'],
                'hora' => $validated['hora'],
                'comensales' => $validated['comensales'],
                'estado' => 'pending',
                'subtotal_prepedido' => $payment['subtotal_prepedido'],
                'monto_pagado' => $payment['monto_pagado'],
                'monto_pendiente' => $payment['monto_pendiente'],
                'metodo_pago' => $validated['metodo_pago'] ?? null,
                'notas' => $validated['notas'] ?? null,
            ]);

            if (!empty($payment['pivot_sync'])) {
                $reserva->platos()->sync($payment['pivot_sync']);
            }

            return $reserva->load(['cliente', 'mesa', 'platos']);
        });

        return response()->json($reserva, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $reserva = Reserva::find($id);

        if (!$reserva) {
            return response()->json(['message' => 'Reserva no encontrada.'], 404);
        }

        if ($this->isStatusOnlyUpdate($request, $reserva)) {
            $validated = $request->validate([
                'estado' => ['required', Rule::in(['pending', 'confirmed', 'cancelled'])],
            ]);

            $targetEstado = $validated['estado'];
            if ($reserva->estado === 'cancelled' && $targetEstado !== 'cancelled') {
                $this->ensureMesaAvailable([
                    'idmesa' => $reserva->idmesa,
                    'fecha' => $reserva->fecha,
                    'hora' => substr((string) $reserva->hora, 0, 5),
                    'comensales' => $reserva->comensales,
                ], $reserva->idreserva);
            }

            $reserva->update(['estado' => $targetEstado]);

            return response()->json($reserva->fresh()->load(['cliente', 'mesa', 'platos']), 200);
        }

        $validated = $this->validateReserva($request, true, $reserva);
        $targetEstado = $validated['estado'] ?? $reserva->estado;

        if ($targetEstado !== 'cancelled') {
            $this->ensureMesaAvailable($validated, $reserva->idreserva);
        }

        $platosInput = $request->has('platos')
            ? ($validated['platos'] ?? [])
            : $reserva->platos->map(fn ($plato) => [
                'idplato' => $plato->idplato,
                'cantidad' => $plato->pivot->cantidad,
            ])->all();

        $payment = $this->calculatePaymentSummary($platosInput, (int) $validated['comensales']);

        $reserva = DB::transaction(function () use ($reserva, $validated, $payment, $request, $targetEstado) {
            $reserva->update([
                'idcliente' => $validated['idcliente'],
                'idmesa' => $validated['idmesa'],
                'fecha' => $validated['fecha'],
                'hora' => $validated['hora'],
                'comensales' => $validated['comensales'],
                'estado' => $targetEstado,
                'subtotal_prepedido' => $payment['subtotal_prepedido'],
                'monto_pagado' => $payment['monto_pagado'],
                'monto_pendiente' => $payment['monto_pendiente'],
                'metodo_pago' => $validated['metodo_pago'] ?? $reserva->metodo_pago,
                'notas' => array_key_exists('notas', $validated) ? $validated['notas'] : $reserva->notas,
            ]);

            if ($request->has('platos')) {
                $reserva->platos()->sync($payment['pivot_sync']);
            }

            return $reserva->load(['cliente', 'mesa', 'platos']);
        });

        return response()->json($reserva, 200);
    }

    public function destroy(string $id): JsonResponse
    {
        $reserva = Reserva::find($id);

        if (!$reserva) {
            return response()->json(['message' => 'Reserva no encontrada.'], 404);
        }

        $reserva->delete();

        return response()->json(['message' => 'Reserva eliminada correctamente.'], 200);
    }

    public function disponibilidad(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fecha' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'hora' => ['required', 'date_format:H:i'],
            'comensales' => ['required', 'integer', 'between:1,6'],
        ]);

        $comensales = (int) $validated['comensales'];
        $mesas = Mesa::availableFor($validated['fecha'], $validated['hora'], $comensales)
            ->orderBy('idmesa')
            ->get();

        return response()->json([
            'fecha' => $validated['fecha'],
            'hora' => $validated['hora'],
            'comensales' => $comensales,
            'capacidad_requerida' => Mesa::requiredCapacityFor($comensales),
            'mesas' => $mesas,
        ], 200);
    }

    private function isStatusOnlyUpdate(Request $request, Reserva $reserva): bool
    {
        if (!$request->has('estado') || $request->has('platos')) {
            return false;
        }

        if ($request->filled('fecha') && (string) $request->input('fecha') !== (string) $reserva->fecha) {
            return false;
        }

        if (
            $request->filled('hora') &&
            substr((string) $request->input('hora'), 0, 5) !== substr((string) $reserva->hora, 0, 5)
        ) {
            return false;
        }

        if ($request->filled('idmesa') && (int) $request->input('idmesa') !== (int) $reserva->idmesa) {
            return false;
        }

        if ($request->filled('idcliente') && (int) $request->input('idcliente') !== (int) $reserva->idcliente) {
            return false;
        }

        if ($request->filled('comensales') && (int) $request->input('comensales') !== (int) $reserva->comensales) {
            return false;
        }

        if (
            $request->has('metodo_pago') &&
            ($request->input('metodo_pago') ?: null) !== ($reserva->metodo_pago ?: null)
        ) {
            return false;
        }

        if (
            $request->has('notas') &&
            ($request->input('notas') ?: null) !== ($reserva->notas ?: null)
        ) {
            return false;
        }

        return true;
    }

    private function validateReserva(Request $request, bool $allowEstado = false, ?Reserva $existing = null): array
    {
        // Al editar una reserva sin cambiar fecha ni hora (p. ej. solo notas o estado de una
        // reserva ya pasada) no se exige que el turno sea futuro.
        $slotUnchanged = $existing !== null
            && (string) $request->input('fecha') === (string) $existing->fecha
            && substr((string) $request->input('hora'), 0, 5) === substr((string) $existing->hora, 0, 5);

        $rules = [
            'idcliente' => ['required', 'integer', 'exists:cliente,idcliente'],
            'idmesa' => ['required', 'integer', 'exists:mesa,idmesa'],
            'fecha' => $slotUnchanged
                ? ['required', 'date_format:Y-m-d']
                : ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'hora' => ['required', 'date_format:H:i', Rule::in(self::TURNOS_PERMITIDOS)],
            'comensales' => ['required', 'integer', 'between:1,6'],
            'metodo_pago' => ['nullable', Rule::in(['tarjeta', 'yape', 'plin', 'transferencia'])],
            'notas' => ['nullable', 'string', 'max:500'],
            'platos' => ['nullable', 'array'],
            'platos.*.idplato' => [
                'required_with:platos',
                'integer',
                Rule::exists('platos', 'idplato')->where('disponible', true),
            ],
            'platos.*.cantidad' => ['required_with:platos', 'integer', 'min:1'],
        ];

        if ($allowEstado) {
            $rules['estado'] = ['sometimes', Rule::in(['confirmed', 'pending', 'cancelled'])];
        }

        $validated = $request->validate($rules, [
            'fecha.after_or_equal' => 'No se pueden realizar reservas en fechas pasadas. Selecciona hoy o una fecha posterior.',
            'hora.in' => 'El horario seleccionado no corresponde a un turno permitido (13:00–14:30 o 19:30–21:30).',
            'platos.*.idplato.exists' => 'Uno o más platos seleccionados no existen o no se encuentran disponibles.',
        ]);

        $nowLima = Carbon::now('America/Lima');
        if (!$slotUnchanged && $validated['fecha'] === $nowLima->toDateString()) {
            $slotTimeLima = Carbon::createFromFormat(
                'Y-m-d H:i',
                "{$validated['fecha']} {$validated['hora']}",
                'America/Lima'
            );

            if ($slotTimeLima->lessThanOrEqualTo($nowLima)) {
                throw ValidationException::withMessages([
                    'hora' => ['El horario seleccionado ya pasó para el día de hoy. Selecciona un turno posterior a la hora actual.'],
                ]);
            }
        }

        return $validated;
    }

    private function ensureMesaAvailable(array $validated, ?int $ignoreReservaId = null): void
    {
        $mesa = Mesa::findOrFail($validated['idmesa']);
        $comensales = (int) $validated['comensales'];
        $requiredCapacity = Mesa::requiredCapacityFor($comensales);

        if ($mesa->estado !== 'activa') {
            throw ValidationException::withMessages([
                'idmesa' => ["La mesa {$mesa->nombremesa} no se encuentra activa."],
            ]);
        }

        if ($mesa->cantidadsillas !== $requiredCapacity) {
            throw ValidationException::withMessages([
                'idmesa' => [
                    "La mesa {$mesa->nombremesa} tiene capacidad para {$mesa->cantidadsillas} personas y no corresponde al tramo requerido ({$requiredCapacity} sillas) para {$comensales} comensales.",
                ],
            ]);
        }

        $isAvailable = Mesa::availableFor(
            $validated['fecha'],
            $validated['hora'],
            $comensales,
            $ignoreReservaId
        )->where('idmesa', $mesa->idmesa)->exists();

        if (!$isAvailable) {
            throw ValidationException::withMessages([
                'idmesa' => [
                    "La mesa {$mesa->nombremesa} ya tiene una reserva activa para el {$validated['fecha']} a las {$validated['hora']}.",
                ],
            ]);
        }
    }

    private function calculatePaymentSummary(array $platosInput, int $comensales): array
    {
        $aggregated = [];
        foreach ($platosInput as $item) {
            $idplato = (int) $item['idplato'];
            $aggregated[$idplato] = ($aggregated[$idplato] ?? 0) + (int) $item['cantidad'];
        }

        $subtotal = 0.0;
        $pivotSync = [];

        if (!empty($aggregated)) {
            $platosDb = Plato::whereIn('idplato', array_keys($aggregated))
                ->get()
                ->keyBy('idplato');

            foreach ($aggregated as $idplato => $cantidad) {
                $plato = $platosDb->get($idplato);
                $precioUnitario = (float) $plato->precio;
                $subtotal += $precioUnitario * $cantidad;
                $pivotSync[$idplato] = [
                    'cantidad' => $cantidad,
                    'precio_unitario' => $precioUnitario,
                ];
            }
        }

        $subtotal = round($subtotal, 2);
        $montoPagado = round($subtotal * 0.5, 2);
        $montoPendiente = round($subtotal * 0.5, 2);

        return [
            'subtotal_prepedido' => $subtotal,
            'monto_pagado' => $montoPagado,
            'monto_pendiente' => $montoPendiente,
            'pivot_sync' => $pivotSync,
        ];
    }
}
