<?php

namespace App\Http\Controllers;

use App\Models\Plato;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PlatoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Plato::query()->orderBy('idplato');

        if ($request->filled('per_page')) {
            return response()->json($query->paginate((int) $request->input('per_page')), 200);
        }

        return response()->json($query->get(), 200);
    }

    public function show(string $id): JsonResponse
    {
        $plato = Plato::with('reservas')->find($id);

        if (!$plato) {
            return response()->json(['message' => 'Plato no encontrado.'], 404);
        }

        return response()->json($plato, 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePlato($request);
        $plato = Plato::create($validated);

        return response()->json($plato, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $plato = Plato::find($id);

        if (!$plato) {
            return response()->json(['message' => 'Plato no encontrado.'], 404);
        }

        $validated = $this->validatePlato($request);
        $plato->update($validated);

        return response()->json($plato->fresh(), 200);
    }

    public function destroy(string $id): JsonResponse
    {
        $plato = Plato::find($id);

        if (!$plato) {
            return response()->json(['message' => 'Plato no encontrado.'], 404);
        }

        if ($plato->reservas()->exists()) {
            return response()->json([
                'message' => 'No se puede eliminar el plato porque está asociado a reservas existentes.',
            ], 422);
        }

        $plato->delete();

        return response()->json(['message' => 'Plato eliminado correctamente.'], 200);
    }

    private function validatePlato(Request $request): array
    {
        return $request->validate([
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string'],
            'precio' => ['required', 'numeric', 'gt:0'],
            'categoria' => ['required', Rule::in(['Entradas', 'Platos', 'Postres', 'Bebidas'])],
            'imagen_url' => ['nullable', 'string', 'max:500', 'url:http,https'],
            'disponible' => ['required', 'boolean'],
        ]);
    }
}
