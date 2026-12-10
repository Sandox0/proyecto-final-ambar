<?php

namespace Database\Seeders;

use App\Models\Plato;
use Illuminate\Database\Seeder;

class PlatoSeeder extends Seeder
{
    public function run(): void
    {
        $platos = [
            // Entradas (4)
            [
                'nombre' => 'Tiradito de Conchas en Fermento de Tumbo',
                'descripcion' => 'Conchas de abanico de Paracas curadas en sal de Maras, leche de tigre de tumbo fermentado 14 días y aceite de huacatay.',
                'precio' => 58.00,
                'categoria' => 'Entradas',
                'imagen_url' => 'https://images.unsplash.com/photo-1761314037182-8ea3363cf3a3?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Tartar de Trucha Andina & Ceniza de Poro',
                'descripcion' => 'Trucha arcoíris de altura madurada en frío, emulsión de ají amarillo ahumado, alcaparras de saúco y crujiente de quinua negra.',
                'precio' => 54.00,
                'categoria' => 'Entradas',
                'imagen_url' => 'https://images.unsplash.com/photo-1731703373396-55416a91f2f3?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Oca Asada en Barro & Miso de Kiwicha',
                'descripcion' => 'Tubérculos andinos cocidos a la brasa sobre arcilla, glaseados con miso de kiwicha de 9 meses y praliné salado de tarwi.',
                'precio' => 46.00,
                'categoria' => 'Entradas',
                'imagen_url' => 'https://images.unsplash.com/photo-1534441596-341c8d7d0e51?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Crudo de Erizo & Yuyo de Humboldt',
                'descripcion' => 'Lenguas de erizo fresco sobre gelatina de dashi de algas peruanas, rábano encurtido y crema ácida de castaña amazónica.',
                'precio' => 66.00,
                'categoria' => 'Entradas',
                'imagen_url' => 'https://images.unsplash.com/photo-1713620305225-aab6b77317e7?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],

            // Platos (6)
            [
                'nombre' => 'Pesca de Anzuelo Madurada 7 Días',
                'descripcion' => 'Charela de costa tratada en cámara seca, piel crocante al carbón, garum de conchas, ollucos confitados y beurre blanc de chicha de jora.',
                'precio' => 112.00,
                'categoria' => 'Platos',
                'imagen_url' => 'https://images.unsplash.com/photo-1515669097368-22e68427d265?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Pato Criollo en Costra de Cacao Chuncho',
                'descripcion' => 'Pechuga sellada a la leña de algarrobo, mole experimental de cacao de Quillabamba, puré de mashua negra y reducción de sauco.',
                'precio' => 118.00,
                'categoria' => 'Platos',
                'imagen_url' => 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Arroz Meloso de Hongos de Marayhuaca',
                'descripcion' => 'Arroz arbóreo cocido en caldo tostado de hongos silvestres de pino, yema curada en shoyu de quinua y mantequilla avellanada.',
                'precio' => 94.00,
                'categoria' => 'Platos',
                'imagen_url' => 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Cordero de Altura & Fermento de Airampo',
                'descripcion' => 'Paleta braseada 18 horas a baja temperatura, jus especiado con airampo fermentado, papas nativas prensadas y hierbas de puna.',
                'precio' => 126.00,
                'categoria' => 'Platos',
                'imagen_url' => 'https://images.unsplash.com/photo-1768849352371-24837caf2179?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Pulpo a la Brasa & Emulsión de Ají Panca',
                'descripcion' => 'Tentáculo lacado en miel de caña y ají panca ahumado, crema tibia de pallares de Ica y polvo de aceituna botija deshidratada.',
                'precio' => 108.00,
                'categoria' => 'Platos',
                'imagen_url' => 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Coliflor Ahumada & Mole de Sacha Inchi',
                'descripcion' => 'Coliflor entera asada en hoja de bijao, salsa emulsionada de sacha inchi tostado, granos de choclo charapita y brotes de muña.',
                'precio' => 86.00,
                'categoria' => 'Platos',
                'imagen_url' => 'https://images.unsplash.com/photo-1510629954389-c1e0da47d414?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],

            // Postres (4)
            [
                'nombre' => 'Lúcuma Fermentada & Helado de Cabra',
                'descripcion' => 'Crema sedosa de lúcuma de seda en maduración controlada, helado de leche fresca de cabra, garrapiñado de kiwicha y aceite de oliva.',
                'precio' => 42.00,
                'categoria' => 'Postres',
                'imagen_url' => 'https://images.unsplash.com/photo-1757521431392-27d1fcb36c56?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Texturas de Cacao Nativo 75% & Sal de Maras',
                'descripcion' => 'Ganache aireada de cacao blanco de Piura, bizcocho húmedo sin harina, sorbete de mucílago de cacao y cristales de sal rosada.',
                'precio' => 46.00,
                'categoria' => 'Postres',
                'imagen_url' => 'https://images.unsplash.com/photo-1762631176805-7ce30a56b85e?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Chirimoya Quemada & Kombucha de Cedrón',
                'descripcion' => 'Gajos de chirimoya caramelizados al soplete, granita de kombucha de cedrón, merengue seco de cañihua y polvo cítrico de camu camu.',
                'precio' => 38.00,
                'categoria' => 'Postres',
                'imagen_url' => 'https://images.unsplash.com/photo-1759277513213-4863304e6dd4?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Miel de Abeja Nativa & Maíz Morado',
                'descripcion' => 'Mousse ligera de mazamorra experimental sin espesantes, panal de abeja melipona amazónica y crujiente de maíz chullpi.',
                'precio' => 40.00,
                'categoria' => 'Postres',
                'imagen_url' => 'https://images.unsplash.com/photo-1695505486752-6b3982425ce0?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],

            // Bebidas (6)
            [
                'nombre' => 'Kombucha de Hierba Luisa & Jengibre Amazónico',
                'descripcion' => 'Fermentación viva de 21 días con té verde andino, infusión fría de hierba luisa y kión orgánico de Chanchamayo (sin alcohol).',
                'precio' => 26.00,
                'categoria' => 'Bebidas',
                'imagen_url' => 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Hidromiel Botánica de Muña & Eucalipto',
                'descripcion' => 'Fermento ancestral de miel multifloral de Cusco con destilado suave de muña silvestre y notas resinosas de altura (6.5% alc.).',
                'precio' => 44.00,
                'categoria' => 'Bebidas',
                'imagen_url' => 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Negroni Experimental de Copoazú & Vermut Andino',
                'descripcion' => 'Gin botánico peruano macerado en corteza de quina, vermut rojo artesanal de Ica y bitter infusionado con pulpa de copoazú.',
                'precio' => 52.00,
                'categoria' => 'Bebidas',
                'imagen_url' => 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Chicha Morada Clarificada & Destilado de Caña',
                'descripcion' => 'Clarificación por centrifugado de maíz morado, piña asada y clavo, servida con cañazo puro de Apurímac y hielo tallado.',
                'precio' => 48.00,
                'categoria' => 'Bebidas',
                'imagen_url' => 'https://images.unsplash.com/photo-1676898488279-e4462642959c?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Tepache de Piña Golden & Ají Limo',
                'descripcion' => 'Bebida probiótica ligeramente efervescente fermentada en barro con cáscara de piña, chancaca y aroma sutil de ají limo (sin alcohol).',
                'precio' => 24.00,
                'categoria' => 'Bebidas',
                'imagen_url' => 'https://images.unsplash.com/photo-1586424413434-0eba0cd2d2d5?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
            [
                'nombre' => 'Vino de Altura — Syrah Valle de Majes (Copa)',
                'descripcion' => 'Selección de parcela en Arequipa a 1,400 m s. n. m., crianza en ánfora de barro, taninos minerales y fruta negra madura.',
                'precio' => 56.00,
                'categoria' => 'Bebidas',
                'imagen_url' => 'https://images.unsplash.com/photo-1474722883778-792e7990302f?auto=format&fit=crop&w=800&q=80',
                'disponible' => true,
            ],
        ];

        foreach ($platos as $plato) {
            Plato::updateOrCreate(
                ['nombre' => $plato['nombre']],
                $plato
            );
        }
    }
}
