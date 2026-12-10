/**
 * Carta de Cocina Experimental Peruana — Ámbar
 * 20 propuestas divididas en: 4 Entradas, 6 Platos de Fondo, 4 Postres y 6 Bebidas.
 * Precios expresados en soles peruanos (S/).
 */

export const MENU_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80'

export const MENU_CATEGORIES = [
  { id: 'all', label: 'Todas' },
  { id: 'entradas', label: 'Entradas' },
  { id: 'platos', label: 'Platos' },
  { id: 'postres', label: 'Postres' },
  { id: 'bebidas', label: 'Bebidas' },
]

export const CATEGORY_ORDER = ['entradas', 'platos', 'postres', 'bebidas']

export const CATEGORY_META = {
  entradas: {
    code: '01',
    title: 'Entradas',
    subtitle: 'Curados en frío, fermentos botánicos y tubérculos a la brasa',
  },
  platos: {
    code: '02',
    title: 'Platos de Fondo',
    subtitle: 'Pesca de anzuelo madurada, carnes de altura y fuego vivo',
  },
  postres: {
    code: '03',
    title: 'Postres',
    subtitle: 'Frutas nativas, cacaos de origen y mieles amazónicas',
  },
  bebidas: {
    code: '04',
    title: 'Bebidas',
    subtitle: 'Kombuchas de bodega, destilados botánicos y vinos de altura',
  },
}

export const MENU_ITEMS = [
  // ==========================================
  // ENTRADAS (4)
  // ==========================================
  {
    id: 'ent-01',
    name: 'Tiradito de Conchas en Fermento de Tumbo',
    description:
      'Conchas de abanico de Paracas curadas en sal de Maras, leche de tigre de tumbo fermentado 14 días y aceite de huacatay.',
    price: 58,
    category: 'entradas',
    allergens: 'Moluscos',
    image:
      'https://images.unsplash.com/photo-1761314037182-8ea3363cf3a3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ent-02',
    name: 'Tartar de Trucha Andina & Ceniza de Poro',
    description:
      'Trucha arcoíris de altura madurada en frío, emulsión de ají amarillo ahumado, alcaparras de saúco y crujiente de quinua negra.',
    price: 54,
    category: 'entradas',
    allergens: 'Pescado',
    image:
      'https://images.unsplash.com/photo-1731703373396-55416a91f2f3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ent-03',
    name: 'Oca Asada en Barro & Miso de Kiwicha',
    description:
      'Tubérculos andinos cocidos a la brasa sobre arcilla, glaseados con miso de kiwicha de 9 meses y praliné salado de tarwi.',
    price: 46,
    category: 'entradas',
    allergens: 'Leguminosas (tarwi)',
    image:
      'https://images.unsplash.com/photo-1534441596-341c8d7d0e51?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ent-04',
    name: 'Crudo de Erizo & Yuyo de Humboldt',
    description:
      'Lenguas de erizo fresco sobre gelatina de dashi de algas peruanas, rábano encurtido y crema ácida de castaña amazónica.',
    price: 66,
    category: 'entradas',
    allergens: 'Mariscos, frutos secos (castaña)',
    image:
      'https://images.unsplash.com/photo-1713620305225-aab6b77317e7?auto=format&fit=crop&w=800&q=80',
  },

  // ==========================================
  // PLATOS DE FONDO (6)
  // ==========================================
  {
    id: 'pla-01',
    name: 'Pesca de Anzuelo Madurada 7 Días',
    description:
      'Charela de costa tratada en cámara seca, piel crocante al carbón, garum de conchas, ollucos confitados y beurre blanc de chicha de jora.',
    price: 112,
    category: 'platos',
    allergens: 'Pescado, moluscos, lácteos',
    image:
      'https://images.unsplash.com/photo-1515669097368-22e68427d265?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pla-02',
    name: 'Pato Criollo en Costra de Cacao Chuncho',
    description:
      'Pechuga sellada a la leña de algarrobo, mole experimental de cacao de Quillabamba, puré de mashua negra y reducción de sauco.',
    price: 118,
    category: 'platos',
    allergens: null,
    image:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pla-03',
    name: 'Arroz Meloso de Hongos de Marayhuaca',
    description:
      'Arroz arbóreo cocido en caldo tostado de hongos silvestres de pino, yema curada en shoyu de quinua y mantequilla avellanada.',
    price: 94,
    category: 'platos',
    allergens: 'Huevo, lácteos, soya',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pla-04',
    name: 'Cordero de Altura & Fermento de Airampo',
    description:
      'Paleta braseada 18 horas a baja temperatura, jus especiado con airampo fermentado, papas nativas prensadas y hierbas de puna.',
    price: 126,
    category: 'platos',
    allergens: null,
    image:
      'https://images.unsplash.com/photo-1768849352371-24837caf2179?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pla-05',
    name: 'Pulpo a la Brasa & Emulsión de Ají Panca',
    description:
      'Tentáculo lacado en miel de caña y ají panca ahumado, crema tibia de pallares de Ica y polvo de aceituna botija deshidratada.',
    price: 108,
    category: 'platos',
    allergens: 'Moluscos',
    image:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pla-06',
    name: 'Coliflor Ahumada & Mole de Sacha Inchi',
    description:
      'Coliflor entera asada en hoja de bijao, salsa emulsionada de sacha inchi tostado, granos de choclo charapita y brotes de muña.',
    price: 86,
    category: 'platos',
    allergens: 'Semillas (sacha inchi)',
    image:
      'https://images.unsplash.com/photo-1510629954389-c1e0da47d414?auto=format&fit=crop&w=800&q=80',
  },

  // ==========================================
  // POSTRES (4)
  // ==========================================
  {
    id: 'pos-01',
    name: 'Lúcuma Fermentada & Helado de Cabra',
    description:
      'Crema sedosa de lúcuma de seda en maduración controlada, helado de leche fresca de cabra, garrapiñado de kiwicha y aceite de oliva.',
    price: 42,
    category: 'postres',
    allergens: 'Lácteos',
    image:
      'https://images.unsplash.com/photo-1757521431392-27d1fcb36c56?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pos-02',
    name: 'Texturas de Cacao Nativo 75% & Sal de Maras',
    description:
      'Ganache aireada de cacao blanco de Piura, bizcocho húmedo sin harina, sorbete de mucílago de cacao y cristales de sal rosada.',
    price: 46,
    category: 'postres',
    allergens: 'Huevo, lácteos',
    image:
      'https://images.unsplash.com/photo-1762631176805-7ce30a56b85e?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pos-03',
    name: 'Chirimoya Quemada & Kombucha de Cedrón',
    description:
      'Gajos de chirimoya caramelizados al soplete, granita de kombucha de cedrón, merengue seco de cañihua y polvo cítrico de camu camu.',
    price: 38,
    category: 'postres',
    allergens: 'Huevo',
    image:
      'https://images.unsplash.com/photo-1759277513213-4863304e6dd4?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'pos-04',
    name: 'Miel de Abeja Nativa & Maíz Morado',
    description:
      'Mousse ligera de mazamorra experimental sin espesantes, panal de abeja melipona amazónica y crujiente de maíz chullpi.',
    price: 40,
    category: 'postres',
    allergens: 'Lácteos',
    image:
      'https://images.unsplash.com/photo-1695505486752-6b3982425ce0?auto=format&fit=crop&w=800&q=80',
  },

  // ==========================================
  // BEBIDAS (6)
  // ==========================================
  {
    id: 'beb-01',
    name: 'Kombucha de Hierba Luisa & Jengibre Amazónico',
    description:
      'Fermentación viva de 21 días con té verde andino, infusión fría de hierba luisa y kión orgánico de Chanchamayo (sin alcohol).',
    price: 26,
    category: 'bebidas',
    allergens: null,
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'beb-02',
    name: 'Hidromiel Botánica de Muña & Eucalipto',
    description:
      'Fermento ancestral de miel multifloral de Cusco con destilado suave de muña silvestre y notas resinosas de altura (6.5% alc.).',
    price: 44,
    category: 'bebidas',
    allergens: null,
    image:
      'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'beb-03',
    name: 'Negroni Experimental de Copoazú & Vermut Andino',
    description:
      'Gin botánico peruano macerado en corteza de quina, vermut rojo artesanal de Ica y bitter infusionado con pulpa de copoazú.',
    price: 52,
    category: 'bebidas',
    allergens: 'Sulfitos',
    image:
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'beb-04',
    name: 'Chicha Morada Clarificada & Destilado de Caña',
    description:
      'Clarificación por centrifugado de maíz morado, piña asada y clavo, servida con cañazo puro de Apurímac y hielo tallado.',
    price: 48,
    category: 'bebidas',
    allergens: null,
    image:
      'https://images.unsplash.com/photo-1676898488279-e4462642959c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'beb-05',
    name: 'Tepache de Piña Golden & Ají Limo',
    description:
      'Bebida probiótica ligeramente efervescente fermentada en barro con cáscara de piña, chancaca y aroma sutil de ají limo (sin alcohol).',
    price: 24,
    category: 'bebidas',
    allergens: null,
    image:
      'https://images.unsplash.com/photo-1586424413434-0eba0cd2d2d5?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'beb-06',
    name: 'Vino de Altura — Syrah Valle de Majes (Copa)',
    description:
      'Selección de parcela en Arequipa a 1,400 m s. n. m., crianza en ánfora de barro, taninos minerales y fruta negra madura.',
    price: 56,
    category: 'bebidas',
    allergens: 'Sulfitos',
    image:
      'https://images.unsplash.com/photo-1474722883778-792e7990302f?auto=format&fit=crop&w=800&q=80',
  },
]
