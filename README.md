# Ámbar — Cocina Experimental
### Sistema de Gestión de Reservas de Alta Cocina (React + Laravel API)

**Curso:** Desarrollo de Interfaces 2  
**Ciclo:** 3 — IDAT  
**Examen:** Evaluación Final  
**Integrantes:** Felip Moisés Gamboa Vivenes, Ronny Humberto Herrera Sanchez y Andrea Paola Carhuas Cabrera  
**Repositorio de GitHub:** https://github.com/Sandox0/proyecto-final-ambar  
**Diseño en Figma:** https://www.figma.com/design/Y7S8eOYfa9fWAogjwI4bPl/ambar-restaurante  
**Prototipo interactivo:** https://www.figma.com/proto/Y7S8eOYfa9fWAogjwI4bPl/ambar-restaurante?node-id=126-20&p=f&t=cXcRWoLwnFHMHNtX-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=126%3A20&show-proto-sidebar=1  
**Enfoque:** Single Page Application (SPA) desarrollada con React 18, Vite, Tailwind CSS, React Router DOM y Lucide React.

---

## 1. Identidad Visual y Sistema de Diseño

La interfaz se diseñó primero en Figma (wireframes y prototipo interactivo, enlaces arriba) y luego se implementó en React, bajo una dirección visual **editorial, sobria y de alto contraste** inspirada en la gastronomía de investigación y el territorio peruano:

### Paleta de Colores (Hexadecimales Literales)
* **Burdeos (`#6F1D1B`):** Color de acento principal para llamadas a la acción (CTA), indicadores de paso activo, bordes de foco, estados seleccionados y gradiente del mapa de calor en el calendario administrativo.
* **Negro (`#101010`):** Bloques oscuros monolíticos (barra de navegación, sidebar administrativo, paneles de resumen, pie de página) y color de texto principal sobre superficies claras.
* **Blanco Hueso (`#F3F3F3`):** Superficie principal de lectura en páginas públicas y panel administrativo, así como color de texto primario sobre fondos oscuros.
* **Gris (`#919191`):** Reservado exclusivamente para textos secundarios, subtítulos técnicos y metadatos sobre fondo oscuro (`#101010`).

### Sistema Tipográfico
* **Titulares y Encabezados:** *Old Standard TT* (serif editorial de alto contraste).
* **Texto Corrido e Interfaz:** *Golos Text* (sans-serif contemporánea de alta legibilidad).
* **Métricas, Horas y Códigos:** Fuente monoespaciada (`font-mono`) para horarios de turno, contadores de aforo, precios en soles (`S/`) e identificadores de reserva (`#res-101`).

### Videos Decorativos y Movimiento Reducido
* La vista de inicio (`Home.jsx`) incorpora un video de fondo decorativo (`aria-hidden="true"`) con reproducción automática silenciada (`autoPlay`, `muted`, `loop`, `playsInline`), velo oscuro de contraste y respaldo visual (`poster` / imagen estática) ante fallos de red o `(prefers-reduced-motion: reduce)`.

---

## 2. Stack Tecnológico Real

### Frontend
* **Core:** React 18 (`react` y `react-dom` v18.3.1) con Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, `useContext`, `useRef`).
* **Build Tool:** Vite v5.4.11.
* **Estilos:** Tailwind CSS v3.4.15 + PostCSS + Autoprefixer.
* **Enrutamiento:** React Router DOM v6.28.0.
* **Iconografía:** Lucide React (`lucide-react` v0.460.0).
* **Pruebas Automatizadas:** Vitest (`vitest` v2.1.9, runner compatible con Jest para Vite, cumpliendo el criterio de Jest / Testing Library) + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom`.

### Backend (Local)
* **Framework y Lenguaje:** Laravel 12 (`laravel/framework` `^12.0`) + PHP 8.2 (`^8.2`).
* **Base de Datos:** MySQL (`idatrestaurant2026` en XAMPP, `127.0.0.1:3306`).
* **CORS:** `config/cors.php` habilitado únicamente para `http://localhost:5173` y `http://localhost:5174` sobre `api/*`.
* **Estado actual:** El backend Laravel corre en local (`php artisan serve`, carpeta `backend/`). El front consume la API con `VITE_API_URL=http://127.0.0.1:8000/api` (mesas, platos, disponibilidad y reservas) y, si el servidor está apagado, cae a datos locales (`localStorage`) con el aviso *"API no disponible, usando datos locales"*. El panel admin usa un acceso simulado (un solo administrador); la API todavía no exige autenticación, por eso no está publicada en internet.

---

## 3. Mapa de Navegación y Flujo de Rutas

### Módulo Cliente (Rutas Públicas bajo `ClientLayout`)
* `/` — **Inicio (`Home.jsx`):** Manifiesto de cocina experimental, video hero con velo oscuro, galería, pilares conceptuales, vista previa por categoría de la carta editable (`useEditableMenu`) con enlace a `/carta` y bloque de ubicación y horarios.
* `/carta` — **Carta Experimental (`Menu.jsx`):** Muestra los platos activos de la carta editable (20 platos iniciales: 4 entradas, 6 platos de fondo, 4 postres y 6 bebidas) con foto, descripción, precio en soles (`S/`), alérgenos y filtro por categoría.
* `/reservar` — **Asistente de Reservas en 6 Pasos (`BookingWizard.jsx`):**
  1. **Paso 1 (`DateSelector.jsx`):** Selección de fecha (respetando fechas bloqueadas desde el admin) y horario configurado en `useRestaurantSettings`.
  2. **Paso 2 (`TableStep.jsx` + `TableSelector.jsx`):** Selección de comensales (por defecto `1–6`), zona (`Cocina Abierta & Barra`, `Salón Principal (Luz Cenital)`, `Terraza Botánica`) y mesa en un **plano visual del salón** (como los asientos de un cine). Las mesas ocupadas o que no corresponden al tamaño del grupo aparecen deshabilitadas.
  3. **Paso 3 (`PreOrderSelector.jsx`):** Carta / Pre-pedido opcional con botones `+` / `-`, subtotal en vivo y posibilidad de avanzar con `S/ 0` (*"Sin pre-pedido"*).
  4. **Paso 4 (`ReservationForm.jsx`):** Datos del titular, restricciones/alergias y resumen lateral.
  5. **Paso 5 (`PaymentStep.jsx`):** Pago simulado según la fórmula configurada (por defecto `50%` de platos + `S/ 50 × comensales` ahora, `50%` de platos pendiente en el local) y 4 métodos (`tarjeta`, `yape`, `plin`, `transferencia`).
  6. **Paso 6 (`BookingSuccess.jsx`):** Indicador final que redirige a `/reserva-exitosa`.
* `/reserva-exitosa` — **Voucher Digital (`BookingSuccess.jsx`):** Comprobante oficial con código de reserva, fecha, hora, comensales, zona, mesa, pre-pedido, resumen de pago simulado e impresión (`window.print()`). Redirige a `/reservar` si falta `location.state.reservation`.

### Módulo Administrador (Protegido por login simulado de un solo administrador)
*(Nota: todas las rutas `/admin/*` requieren iniciar sesión. Es un acceso simulado para el prototipo, no autenticación real.)*

* `/admin/login` — **Acceso Administrativo (`AdminLogin.jsx`):** Login para un único administrador (`admin@ambar.pe`, contraseña inicial `admin123`, sin otros usuarios ni roles) con el aviso visible *"Acceso simulado para prototipo, no es autenticación real"*. Si ya está autenticado, redirige a `/admin/dashboard`.
* `/admin/dashboard` — **Dashboard Operativo (`AdminDashboard.jsx`):** 4 tarjetas KPI (`StatCard.jsx`), lista de reservas prioritarias y bloque de reglas operativas.
* `/admin/calendario` — **Calendario de Ocupación (`AdminCalendar.jsx` + `CalendarGrid.jsx`):** Grilla mensual con mapa de calor en `#6F1D1B` y panel lateral de inspección diaria.
* `/admin/reservas` — **Gestor CRUD (`AdminReservations.jsx` + `DataTable.jsx`):** Búsqueda, filtros por estado, cambio de estado con validación de aforo al reactivar (`role="alert"`), edición en una ventana modal (que sugiere una mesa libre), eliminación con confirmación y botón `+ Reserva Rápida`.
* `/admin/reportes` — **Reportes (`AdminReports.jsx`):** Indicadores por período (hoy, 7 y 30 días, mes, historial o rango personalizado): reservas por estado, tasa de confirmación y cancelación, comensales y anticipos cobrados.
* `/admin/carta` — **Gestión de Carta (`AdminMenu.jsx` + `DishForm.jsx`):** Lista de platos con filtro por categoría, añadir, editar, activar/desactivar y eliminar con confirmación.
* `/admin/mesas` — **Gestión de Mesas (`AdminTables.jsx` + `TableForm.jsx`):** Lista de mesas con filtro por zona, añadir, editar, activar/desactivar y eliminar (protegiendo la cobertura mínima por zona y bloqueando el borrado si hay reservas activas).
* `/admin/ajustes` — **Ajustes del Restaurante (`AdminRestaurantSettings.jsx`):** Edición de horarios de atención, fórmula de pago simulado, datos del restaurante (correo, teléfono, dirección, máximo de comensales) y bloqueo de fechas.
* `/admin/historial` — **Historial de cambios (`AdminHistory.jsx`):** Registro de las acciones hechas en el panel.
* `/admin/configuracion` — **Cambiar Contraseña (`AdminSettings.jsx`):** Valida contraseña actual, nueva de mínimo 8 caracteres y confirmación coincidente; guarda en `localStorage` y cierra sesión para volver a entrar.

---

## 4. Reglas de Negocio, Persistencia y Claves de Almacenamiento

### Reglas de Mesas, Capacidad y Estados
1. **Salón Inicial de 10 Mesas y 40 Asientos (`src/data/tables.js`, editable desde `/admin/mesas`):**

| Zona | Mesas de 2p | Mesas de 4p | Mesas de 6p | Total mesas | Total asientos |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Cocina Abierta & Barra** | `Mesa 3` | `Mesa 6` | `Mesa 4` | 3 | 12 |
| **Salón Principal (Luz Cenital)** | `Mesa 1` | `Mesa 5`, `Mesa 8` | `Mesa 9` | 4 | 16 |
| **Terraza Botánica** | `Mesa 2` | `Mesa 7` | `Mesa 10` | 3 | 12 |
| **Total** | **3** | **4** | **3** | **10** | **40** |

2. **Rango de comensales y tramo exacto:**
   * Por defecto `1–6` comensales (configurable de `1` a `10` en `/admin/ajustes`), con el aviso: *"Para grupos mayores a 6 personas o eventos cerrados, contactar directamente a reservas@ambar.pe"*.
   * **Tramo exacto:** `1–2` comensales → mesas de `2p`; `3–4` comensales → mesas de `4p`; `5–6` comensales → mesas de `6p`.
3. **Impacto por estado y reactivación:**
   * `confirmed` y `pending` ocupan su `tableId`; `cancelled` liberan mesa inmediatamente.
   * Reactivar una cancelada valida que su mesa asignada y el turno sigan libres; si no, bloquea con `role="alert"`: *"Sin aforo disponible en ese turno"*.
4. **Pago simulado (`paymentStatus: "pagado_simulado"`):**
   * Fórmula configurable en `/admin/ajustes` (por defecto `50%` de platos + `S/ 50 × comensales` ahora, `50%` de platos pendiente en local).

### Claves de Almacenamiento en el Navegador
* **`localStorage`:**
  * `ambar_reservations_data_v7`: lista de reservas (semilla de 9 reservas en `src/data/mockReservations.js`).
  * `ambar_menu_data_v1`: carta editable (semilla de 20 platos en `src/data/menu.js`).
  * `ambar_tables_data_v1`: mesas editables del salón (semilla de 10 mesas en `src/data/tables.js`).
  * `ambar_settings_data_v1`: horarios, fórmula de pago, datos del restaurante y fechas bloqueadas.
  * `ambar_admin_password`: contraseña actualizada del administrador único.
* **`sessionStorage`:**
  * `ambar_admin_session`: estado de sesión autenticada (`'authenticated'`) del administrador.

---

## 5. Accesibilidad Aplicada (WCAG AA)

* `<label htmlFor="...">` vinculado a cada `id`, `<fieldset>` y `<legend>` en grupos de selección, `aria-pressed`, `aria-label` descriptivos, `role="tablist"` / `role="tab"` / `aria-selected`, `role="alert"` y `role="status"` para errores/confirmaciones sin `window.alert()`, foco visible `focus:ring-2 focus:ring-[#6F1D1B]` y `autoComplete` en formularios.

---

## 6. Estructura Real del Proyecto

```text
proyecto-final-ambar/
 ├── index.html
 ├── package.json
 ├── vercel.json
 ├── backend/                (API Laravel 12 + MySQL)
 ├── docs/
 ├── .github/workflows/ci.yml
 ├── tailwind.config.js / postcss.config.js / vite.config.js
 ├── README.md
 └── src/
      ├── main.jsx / App.jsx / index.css
      ├── context/
      │    ├── AdminAuthContext.jsx
      │    └── ReservationContext.jsx
      ├── data/
      │    ├── menu.js
      │    ├── tables.js
      │    └── mockReservations.js
      ├── hooks/
      │    ├── useAdminAuth.js
      │    ├── useEditableMenu.js
      │    ├── useEditableTables.js
      │    ├── useReservations.js
      │    └── useRestaurantSettings.js
      ├── components/
      │    ├── common/ (ClientLayout.jsx, AdminLayout.jsx, StatusBadge.jsx)
      │    ├── client/ (DateSelector.jsx, TableStep.jsx, TableSelector.jsx, PreOrderSelector.jsx, ReservationForm.jsx, PaymentStep.jsx)
      │    └── admin/  (StatCard.jsx, CalendarGrid.jsx, DataTable.jsx, DishForm.jsx, TableForm.jsx)
      └── pages/
           ├── Home.jsx / Menu.jsx / BookingWizard.jsx / BookingSuccess.jsx
           └── AdminLogin.jsx / AdminDashboard.jsx / AdminCalendar.jsx / AdminReservations.jsx / AdminReports.jsx / AdminHistory.jsx / AdminMenu.jsx / AdminTables.jsx / AdminRestaurantSettings.jsx / AdminSettings.jsx
```

---

## 7. Optimización de Rendimiento y Bundle

* **`React.memo`:** `MenuCard` (`Menu.jsx`), `TableButton` (`TableSelector.jsx`) y `PreOrderDishRow` (`PreOrderSelector.jsx`).
* **`useCallback`:** Manejadores de mesa, zona, comensales, pre-pedido, fecha, horario y pago en `BookingWizard.jsx`, y `getNextAvailableSlot` en `DateSelector.jsx`.
* **`useMemo`:** `zoneTables`, `lunchSlots`/`dinnerSlots`, `occupiedTableIds`, `preOrderSubtotal`, `paymentBreakdown`, `sections` y `visibleSections`.
* **`React.lazy` + `Suspense` (`src/App.jsx`):** Carga diferida de las 14 páginas de cliente y admin, lo que reduce el JavaScript que se descarga al entrar. Las **`38/38` pruebas** pasan con `npm test`.

---

## 8. Resultados de Pruebas de Usabilidad

**Participantes:** 3 personas de 25, 20 y 15 años.  
**Tareas:** reservar una mesa para 4 personas, agregar un plato y pagar (con datos inventados), y entrar como administrador para cambiar los comensales de una reserva y revisar los reportes.

| Usuario | Hallazgo | Resultado |
| :--- | :--- | :--- |
| Gabriel (25 años, unos 3 min) | Elegir la mesa solo por número no permitía ver su ubicación. | **Aplicado:** plano visual de mesas tipo cine. |
| Sebastián (20 años, unos 5 min) | La carta del pre-pedido es una lista larga que obliga a bajar mucho. | Mejora futura: carrusel de 5 platos con flechas. |
| Miguel (15 años) | Faltan animaciones y un tema oscuro. | Mejora futura. |

**Conclusión:** se aplicó la mejora que más afectaba al cliente (el plano de mesas). Las otras dos quedaron como trabajo futuro por falta de tiempo.

---

## 9. Mantenimiento y CI/CD

![Estado de CI](https://github.com/Sandox0/proyecto-final-ambar/actions/workflows/ci.yml/badge.svg)

* **Workflow de Integración Continua (`.github/workflows/ci.yml`):** Se ejecuta automáticamente en cada `push` y `pull_request` hacia la rama `main` utilizando **Node.js 24**. Instala dependencias limpias (`npm ci`), ejecuta las pruebas (`npm test`) y valida la compilación de producción (`npm run build`). Si falla cualquier prueba o el build, el workflow falla y bloquea la integración.
* **Comandos en local:**
  * `npm test`: ejecuta las pruebas unitarias y de componentes con Vitest.
  * `npm run test:coverage`: genera el reporte de cobertura.
  * `npm run build`: genera la carpeta `dist/` lista para despliegue.
* **Si falla un test o el build:**
  1. Revisa el detalle del error en la salida de `npm test` o `npm run build` en local (o en la pestaña **Actions** de GitHub).
  2. Corrige el código o la prueba afectada y vuelve a ejecutar `npm test` y `npm run build` hasta obtener `0` fallos antes de hacer push a `main`.
* **Monitoreo local:** `src/reportWebVitals.js` registra las métricas de rendimiento (`CLS`, `INP`, `LCP`, `FCP`, `TTFB`) en la consola del navegador sin enviar datos a servicios externos, y `ErrorBoundary.jsx` captura errores de renderizado mostrando un aviso con botón para volver al inicio.

---

## 10. Integración Backend Laravel 12 + MySQL (Partes A, B y C)

### Parte A — Base de datos, migraciones, modelos y seeders
* **Base de datos MySQL (`idatrestaurant2026` en XAMPP):**
  * Migraciones `2026_12_04_000001`–`000005`: `mesa`, `platos`, `cliente`, `reserva` y tabla pivote `reserva_plato` (`cantidad`, `precio_unitario`).
  * Modelos en `app/Models`: `Mesa`, `Plato`, `Cliente` y `Reserva` con `$primaryKey` (`idmesa`, `idplato`, `idcliente`, `idreserva`), `$timestamps = true`, `$fillable`, `$casts` y relaciones Eloquent (`hasMany`, `belongsTo`, `belongsToMany`).
  * Seeders (`MesaSeeder`, `PlatoSeeder`): **10 mesas / 40 asientos** en 3 zonas y **20 platos reales** en 4 categorías, sin datos ficticios de clientes ni reservas.

### Parte B — Controladores, validación y rutas API
* Controladores en `app/Http/Controllers`: `MesaController`, `PlatoController`, `ClienteController`, `ReservaController` con CRUD completo (`index`, `show`, `store`, `update`, `destroy`) y respuestas JSON `200`, `201`, `404` y `422`.
* Validación centralizada por recurso y verificación de disponibilidad + tramo exacto (`1–2 → 2`, `3–4 → 4`, `5–6 → 6`) en `ReservaController`.
* Cálculo del pago en el backend (`calculatePaymentSummary()`): `subtotal_prepedido` usando precios reales de `platos`, `monto_pagado = 50% del subtotal + S/ 50 × comensales` y `monto_pendiente = 50% del subtotal`.
* Rutas en `routes/api.php`: `Route::apiResource` para `mesas`, `platos`, `clientes` y `reservas`, más `GET /api/disponibilidad` y `GET /api/test`.
* **Pruebas verificadas con `php artisan serve`:**
  * `GET /api/mesas` → `200` (10 mesas).
  * `GET /api/platos` → `200` (20 platos).
  * `POST /api/reservas` válido → `201` (`subtotal_prepedido: 116.00`, `monto_pagado: 158.00`, `monto_pendiente: 58.00`).
  * `POST /api/reservas` en mesa ocupada → `422`.
  * `POST /api/reservas` en tramo incorrecto → `422`.

### Parte C — Consumo desde React (`src/services/api.js` y hooks)
* Servicio único en `src/services/api.js` (`getMesas`, `getPlatos`, `getDisponibilidad` con `AbortController`, `createReserva` con `ApiError`) usando `VITE_API_URL=http://127.0.0.1:8000/api` (`.env` y `.env.example`).
* Hooks por recurso: `useApiMenu.js`, `useApiTables.js` y `useApiDisponibilidad.js` (actualización en vivo al cambiar fecha, hora o comensales).
* Fallback automático al mock local (`menu.js`, `tables.js`, `ReservationContext`) con el aviso *"API no disponible, usando datos locales"* si el backend está apagado; si Laravel responde `422`, se muestra en `role="alert"` y no se crea reserva local.

---

## 11. Instrucciones de Instalación y Ejecución

### Backend Laravel (carpeta `backend/`, con XAMPP y MySQL encendidos)
```bash
cd backend
composer install
copy .env.example .env      # en Linux/Mac: cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```
La base de datos debe existir en MySQL con el mismo nombre que `DB_DATABASE` en `backend/.env`.

### Frontend React (en la raíz del repositorio)
```bash
npm install
copy .env.example .env      # en Linux/Mac: cp .env.example .env
npm run dev
npm test
npm run build
npm run preview
```

Acceso al panel: `/admin/login` con `admin@ambar.pe` / `admin123` (acceso simulado).

### Limitaciones conocidas
* La API no tiene autenticación: está pensada para usarse en local.
* Los horarios y ajustes del restaurante se guardan en `localStorage`, no en la base de datos.
* Cancelar una reserva todavía no pide confirmación.
* Pendientes por pruebas de usabilidad: carrusel en la carta, animaciones y tema oscuro.
