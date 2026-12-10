<?php

namespace Database\Seeders;

use App\Models\Mesa;
use Illuminate\Database\Seeder;

class MesaSeeder extends Seeder
{
    public function run(): void
    {
        $mesas = [
            // Cocina Abierta & Barra (3 mesas, 12 asientos)
            [
                'codigoinventario' => 'AMB-M03',
                'nombremesa' => 'Mesa 3',
                'descripcionmesa' => 'Mesa para 2 personas frente a la barra de cocina abierta.',
                'ubicacionmesa' => 'Cocina Abierta & Barra',
                'cantidadsillas' => 2,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M06',
                'nombremesa' => 'Mesa 6',
                'descripcionmesa' => 'Mesa para 4 personas junto a la estación de fermentos y barra.',
                'ubicacionmesa' => 'Cocina Abierta & Barra',
                'cantidadsillas' => 4,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M04',
                'nombremesa' => 'Mesa 4',
                'descripcionmesa' => 'Mesa amplia para 6 personas con vista directa a los fuegos.',
                'ubicacionmesa' => 'Cocina Abierta & Barra',
                'cantidadsillas' => 6,
                'estado' => 'activa',
            ],

            // Salón Principal (4 mesas, 16 asientos)
            [
                'codigoinventario' => 'AMB-M01',
                'nombremesa' => 'Mesa 1',
                'descripcionmesa' => 'Mesa íntima para 2 personas bajo luz cenital.',
                'ubicacionmesa' => 'Salón Principal',
                'cantidadsillas' => 2,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M05',
                'nombremesa' => 'Mesa 5',
                'descripcionmesa' => 'Mesa central para 4 personas en el salón principal.',
                'ubicacionmesa' => 'Salón Principal',
                'cantidadsillas' => 4,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M08',
                'nombremesa' => 'Mesa 8',
                'descripcionmesa' => 'Mesa para 4 personas en zona tranquila del salón principal.',
                'ubicacionmesa' => 'Salón Principal',
                'cantidadsillas' => 4,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M09',
                'nombremesa' => 'Mesa 9',
                'descripcionmesa' => 'Mesa imperial para 6 personas en el salón principal.',
                'ubicacionmesa' => 'Salón Principal',
                'cantidadsillas' => 6,
                'estado' => 'activa',
            ],

            // Terraza Botánica (3 mesas, 12 asientos)
            [
                'codigoinventario' => 'AMB-M02',
                'nombremesa' => 'Mesa 2',
                'descripcionmesa' => 'Mesa para 2 personas rodeada de jardín botánico nativo.',
                'ubicacionmesa' => 'Terraza Botánica',
                'cantidadsillas' => 2,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M07',
                'nombremesa' => 'Mesa 7',
                'descripcionmesa' => 'Mesa para 4 personas bajo pérgola en la terraza botánica.',
                'ubicacionmesa' => 'Terraza Botánica',
                'cantidadsillas' => 4,
                'estado' => 'activa',
            ],
            [
                'codigoinventario' => 'AMB-M10',
                'nombremesa' => 'Mesa 10',
                'descripcionmesa' => 'Mesa para 6 personas en la terraza botánica al aire libre.',
                'ubicacionmesa' => 'Terraza Botánica',
                'cantidadsillas' => 6,
                'estado' => 'activa',
            ],
        ];

        foreach ($mesas as $mesa) {
            Mesa::updateOrCreate(
                ['codigoinventario' => $mesa['codigoinventario']],
                $mesa
            );
        }
    }
}
