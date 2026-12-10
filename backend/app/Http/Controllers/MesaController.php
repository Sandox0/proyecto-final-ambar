<?php

namespace App\Http\Controllers;

use App\Models\Mesa;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MesaController extends Controller
{
    private const ZONAS = [
        'Cocina Abierta & Barra',
        'Salón Principal',
        'Terraza Botánica',
    ];

    private const CAPACIDADES = [2, 4, 6];

    public function index(Request $request): JsonResponse
    {
        $query = Mesa::query()->orderBy('idmesa');

        if ($request->filled('per_page')) {
            return response()->json($query->paginate((int) $request->input('per_page')), 200);
        }

        return response()->json($query->get(), 200);
    }

    public function show(string $id): JsonResponse
    {
        $mesa = Mesa::with('reservas')->find($id);

        if (!$mesa) {
            return response()->json(['message' => 'Mesa no encontrada.'], 404);
        }

        return response()->json($mesa, 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateMesa($request);

        if (empty($validated['codigoinventario'])) {
            $validated['codigoinventario'] = 'AMB-' . strtoupper(substr(md5($validated['nombremesa'] . microtime(true)), 0, 6));
        }

        $mesa = Mesa::create($validated);

        return response()->json($mesa, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $mesa = Mesa::find($id);

        if (!$mesa) {
            return response()->json(['message' => 'Mesa no encontrada.'], 404);
        }

        $validated = $this->validateMesa($request, $mesa->idmesa);
        if (empty($validated['codigoinventario'])) {
            $validated['codigoinventario'] = $mesa->codigoinventario;
        }

        $coverageError = $this->validateZonesMinimumCoverage($mesa, $validated);
        if ($coverageError !== null) {
            return response()->json([
                'message' => $coverageError,
                'errors' => ['estado' => [$coverageError]],
            ], 422);
        }

        $mesa->update($validated);

        return response()->json($mesa->fresh(), 200);
    }

    public function destroy(string $id): JsonResponse
    {
        $mesa = Mesa::find($id);

        if (!$mesa) {
            return response()->json(['message' => 'Mesa no encontrada.'], 404);
        }

        $coverageError = $this->validateZonesMinimumCoverage($mesa, null);
        if ($coverageError !== null) {
            return response()->json([
                'message' => $coverageError,
                'errors' => ['idmesa' => [$coverageError]],
            ], 422);
        }

        if ($mesa->reservas()->exists()) {
            return response()->json([
                'message' => 'No se puede eliminar la mesa porque tiene reservas asociadas.',
            ], 422);
        }

        $mesa->delete();

        return response()->json(['message' => 'Mesa eliminada correctamente.'], 200);
    }

    private function validateMesa(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'codigoinventario' => [
                'nullable',
                'string',
                'max:20',
                Rule::unique('mesa', 'codigoinventario')->ignore($ignoreId, 'idmesa'),
            ],
            'nombremesa' => [
                'required',
                'string',
                'max:50',
                Rule::unique('mesa', 'nombremesa')->ignore($ignoreId, 'idmesa'),
            ],
            'descripcionmesa' => ['nullable', 'string', 'max:255'],
            'ubicacionmesa' => [
                'required',
                Rule::in(self::ZONAS),
            ],
            'cantidadsillas' => ['required', 'integer', Rule::in(self::CAPACIDADES)],
            'estado' => ['required', Rule::in(['activa', 'inactiva'])],
        ]);
    }

    private function validateZonesMinimumCoverage(Mesa $targetMesa, ?array $nextAttributes = null): ?string
    {
        $candidateTables = Mesa::all()
            ->reject(fn (Mesa $item) => $item->idmesa === $targetMesa->idmesa)
            ->values();

        if ($nextAttributes !== null) {
            $updated = $targetMesa->replicate();
            $updated->idmesa = $targetMesa->idmesa;
            $updated->fill($nextAttributes);
            $candidateTables->push($updated);
        }

        $activeTables = $candidateTables->filter(fn (Mesa $item) => $item->estado === 'activa');

        foreach (self::ZONAS as $zona) {
            $zoneTables = $activeTables->filter(fn (Mesa $item) => $item->ubicacionmesa === $zona);
            foreach (self::CAPACIDADES as $capacidad) {
                $hasCapacity = $zoneTables->contains(fn (Mesa $item) => (int) $item->cantidadsillas === $capacidad);
                if (!$hasCapacity) {
                    return "La zona \"{$zona}\" debe conservar al menos 1 mesa activa de {$capacidad} personas.";
                }
            }
        }

        return null;
    }
}
