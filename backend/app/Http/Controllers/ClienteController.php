<?php

namespace App\Http\Controllers;

use App\Models\Cliente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClienteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Cliente::query()->orderBy('idcliente');

        if ($request->filled('per_page')) {
            return response()->json($query->paginate((int) $request->input('per_page')), 200);
        }

        return response()->json($query->get(), 200);
    }

    public function show(string $id): JsonResponse
    {
        $cliente = Cliente::with('reservas')->find($id);

        if (!$cliente) {
            return response()->json(['message' => 'Cliente no encontrado.'], 404);
        }

        return response()->json($cliente, 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validateCliente($request);
        $cliente = Cliente::create($validated);

        return response()->json($cliente, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $cliente = Cliente::find($id);

        if (!$cliente) {
            return response()->json(['message' => 'Cliente no encontrado.'], 404);
        }

        $validated = $this->validateCliente($request, $cliente->idcliente);
        $cliente->update($validated);

        return response()->json($cliente->fresh(), 200);
    }

    public function destroy(string $id): JsonResponse
    {
        $cliente = Cliente::find($id);

        if (!$cliente) {
            return response()->json(['message' => 'Cliente no encontrado.'], 404);
        }

        $cliente->delete();

        return response()->json(['message' => 'Cliente eliminado correctamente.'], 200);
    }

    private function validateCliente(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'nombre_completo' => ['required', 'string', 'max:150'],
            'correo' => [
                'required',
                'email',
                'max:150',
                Rule::unique('cliente', 'correo')->ignore($ignoreId, 'idcliente'),
            ],
            'telefono' => ['required', 'string', 'max:30', 'regex:/^[0-9+\s()-]{7,20}$/'],
        ]);
    }
}
