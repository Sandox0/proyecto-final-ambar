<!-- impeccable:product-schema 1 -->
# Ámbar — Cocina Experimental

## Platform
Web:
- **Frontend:** Single Page Application responsiva en React 18, Vite, Tailwind CSS y React Router DOM v6.
- **Backend (local):** API REST en Laravel 12 + PHP 8.2 + MySQL (`idatrestaurant2026` en XAMPP).

## Users
1. **Comensal (Módulo Público):** Explora la carta experimental editable en `/carta` y completa su reserva en un asistente accesible de 6 pasos (fecha/turno, comensales/zona/mesa en plano, pre-pedido opcional, datos del titular, pago simulado y voucher imprimible).
2. **Administrador Único (`admin@ambar.pe`, Módulo Administrativo Protegido):** Tras iniciar sesión en `/admin/login`, gestiona reservas (`/admin/dashboard`, `/admin/calendario`, `/admin/reservas`), edita la carta (`/admin/carta`), administra las mesas (`/admin/mesas`), ajusta horarios, fórmula de pago, datos del restaurante y fechas bloqueadas (`/admin/ajustes`), y actualiza su contraseña (`/admin/configuracion`).

## Product Purpose
Proporcionar una plataforma digital de reservas de alta cocina que transmita el rigor arquitectónico y sensorial del restaurante físico, garantizando una prevención estricta y reactiva de sobrecupos (colisiones por mesa, zona, tramo exacto y turno) mediante API REST en Laravel 12 + MySQL en entorno local (con respaldo local en navegador si la API no está encendida) y gestión administrativa centralizada.

## Positioning
Ámbar no es una plantilla genérica de reservas ni un SaaS de hostelería estandarizado. Su interfaz se estructura bajo la estética editorial *Étage*: bloques arquitectónicos de alto contraste, tipografía monumental clásica, pliegos técnicos de reserva y retroalimentación operacional transparente (un turno lleno no es un error de sistema, sino un hecho operativo de aforo completo).

## Operating Context
- **Dispositivos:** Móviles (comensal reservando en movimiento, administrador consultando desde smartphone o tablet) y pantallas de escritorio (administración completa de reservas, carta, mesas y ajustes).
- **Entorno de Red y Persistencia:**
  - **Módulo Cliente vía API Laravel (local):** En entorno local con `php artisan serve` (`VITE_API_URL=http://127.0.0.1:8000/api`) y `npm run dev`, el cliente lee platos y mesas desde MySQL (`idatrestaurant2026`), consulta disponibilidad en vivo y registra clientes y reservas en `POST /api/reservas`. Si el backend está apagado, hace fallback automático a los datos semilla locales mostrando el aviso *"API no disponible, usando datos locales"*.
  - **Respaldo local y Módulo Administrador (`localStorage` / `sessionStorage`):** El módulo admin continúa operando en `localStorage` en esta fase (todavía no escribe en la API de Laravel): `ambar_reservations_data_v7` (reservas), `ambar_menu_data_v1` (carta editable), `ambar_tables_data_v1` (mesas editables), `ambar_settings_data_v1` (configuración del restaurante), `ambar_admin_password` (contraseña del administrador) y `sessionStorage` (`ambar_admin_session`).
  - **Estado de despliegue:** Laravel corre únicamente en local por ahora; el sitio en vivo sigue con el mock local y el admin abierto porque todavía no se ha redesplegado.

## Capabilities and Constraints
- **Carta Experimental Editable (`src/hooks/useEditableMenu.js`):** Parte de los 20 platos semilla en `src/data/menu.js` (4 entradas, 6 platos de fondo, 4 postres y 6 bebidas) con precios en soles (`S/`). El administrador puede añadir, editar, eliminar y activar/desactivar platos desde `/admin/carta` (los platos inactivos se ocultan en `/carta`, `Home.jsx` y el pre-pedido).
- **Salón Editable (`src/hooks/useEditableTables.js`):** Parte de 10 mesas y 40 asientos en `src/data/tables.js`:
  - **Cocina Abierta & Barra:** Mesa 3 (2p), Mesa 6 (4p), Mesa 4 (6p) — 12 asientos.
  - **Salón Principal (Luz Cenital):** Mesa 1 (2p), Mesa 5 (4p), Mesa 8 (4p), Mesa 9 (6p) — 16 asientos.
  - **Terraza Botánica:** Mesa 2 (2p), Mesa 7 (4p), Mesa 10 (6p) — 12 asientos.
  - Desde `/admin/mesas` se pueden añadir, editar, activar/desactivar o eliminar mesas. Ninguna edición o eliminación puede dejar una zona sin al menos 1 mesa activa de `2p`, `4p` y `6p`, ni borrar mesas con reservas activas (`confirmed` o `pending`).
- **Rango de Comensales y Tramo Exacto:** Por defecto `1` a `6` comensales (configurable de `1` a `10` en `/admin/ajustes`), con aviso visible: *"Para grupos mayores a 6 personas o eventos cerrados, contactar directamente a reservas@ambar.pe"*. Regla de tramo exacto: `1–2` personas → mesas de `2p`; `3–4` personas → mesas de `4p`; `5–6` personas → mesas de `6p`.
- **Wizard de 6 Pasos (`/reservar`):** Paso 1 Fecha y turno (con fechas bloqueables desde `/admin/ajustes`) → Paso 2 Comensales, zona y mesa en plano → Paso 3 Carta / Pre-pedido (opcional) → Paso 4 Datos del titular → Paso 5 Pago simulado → Paso 6 Voucher (`/reserva-exitosa`).
- **Pago Simulado (No es pasarela real):** Fórmula configurable en `/admin/ajustes` (por defecto `50%` del subtotal de platos + `S/ 50 × comensales` a pagar ahora, y el otro `50%` de los platos pendiente en el local). Métodos simulados obligatorios: `tarjeta` (validación de formato, solo últimos 4 dígitos), `yape`, `plin` y `transferencia`. Aviso visible: *"Pago simulado para prototipo, no se realiza ningún cobro real"*. Estado guardado: `paymentStatus: "pagado_simulado"`.
- **Ocupación de Mesa y Reactivación:** Reservas `confirmed` y `pending` ocupan su `tableId`; `cancelled` liberan la mesa inmediatamente. Al reactivar una reserva cancelada, el sistema valida que la mesa y el turno tengan cupo; si no, bloquea con `role="alert"`: *"Sin aforo disponible en ese turno"*.
- **Ancla del Prototipo:** El sistema se encuentra anclado al **30 de octubre de 2026 (`2026-10-30`)**. Un turno se marca agotado únicamente cuando todas las mesas activas están ocupadas.
- **Acceso Administrativo Protegido por Login (en esta copia `-05nov`):** Todas las rutas `/admin/*` están protegidas por `AdminProtectedRoute` (`src/App.jsx`) para un único administrador (`admin@ambar.pe`, contraseña inicial `admin123`, sin otros usuarios ni roles), con aviso de acceso simulado y cambio de contraseña en `/admin/configuracion`. *(Nota de despliegue: el sitio en vivo actual todavía mantiene el admin abierto sin login porque esta versión aún no se ha redesplegado).*

## Brand Commitments
- **Identidad:** Ámbar — Cocina Experimental (Barranco, Lima).
- **Voz y Tono:** Sobrio, editorial, sensorial, arquitectónico, restrained. No corporativo, no festivo, sin jerga publicitaria ni clichés tecnológicos.
- **Multimedia:** Video cinematográfico decorativo de fondo en Hero con velo oscuro, reproducción silenciada (`muted`, `autoPlay`, `playsInline`) y fallback estático ante preferencia de reducción de movimiento (`prefers-reduced-motion`).

## Evidence on Hand
- Código fuente modular en React 18 (`src/pages/`): `Home.jsx`, `Menu.jsx`, `BookingWizard.jsx`, `BookingSuccess.jsx`, `AdminLogin.jsx`, `AdminDashboard.jsx`, `AdminCalendar.jsx`, `AdminReservations.jsx`, `AdminMenu.jsx`, `AdminTables.jsx`, `AdminRestaurantSettings.jsx`, `AdminSettings.jsx`.
- Componentes de cliente (`src/components/client/`): `DateSelector.jsx`, `TableStep.jsx`, `TableSelector.jsx`, `PreOrderSelector.jsx`, `ReservationForm.jsx`, `PaymentStep.jsx`.
- Componentes de admin (`src/components/admin/`): `StatCard.jsx`, `CalendarGrid.jsx`, `DataTable.jsx`, `DishForm.jsx`, `TableForm.jsx`.
- Contextos, servicios y hooks: `src/services/api.js` (`getMesas`, `getPlatos`, `getDisponibilidad`, `createReserva`, `ApiError`), `useApiMenu.js`, `useApiTables.js`, `useApiDisponibilidad.js`, `ReservationContext.jsx`, `AdminAuthContext.jsx`, `useReservations.js`, `useAdminAuth.js`, `useEditableMenu.js`, `useEditableTables.js`, `useRestaurantSettings.js`.
- Backend Laravel 12 (`idatrestaurant2026` en XAMPP): migraciones `2026_12_04_000001`–`000005` (`mesa`, `platos`, `cliente`, `reserva`, `reserva_plato`), modelos (`Mesa`, `Plato`, `Cliente`, `Reserva`), seeders (`MesaSeeder`, `PlatoSeeder`), controladores (`MesaController`, `PlatoController`, `ClienteController`, `ReservaController`), `config/cors.php` (solo `localhost:5173` y `localhost:5174`) y `routes/api.php`.
- Datos semilla y respaldo local: `mockReservations.js`, `tables.js`, `menu.js`.

## Product Principles
1. **La Disponibilidad es la Fuente de Verdad:** Cliente y Administrador comparten la misma sincronización reactiva por mesa, zona, turno y fecha.
2. **Decidir Antes de Escribir Código:** Interfaces resueltas con elementos semánticos nativos y hooks centralizados por dominio.
3. **Claridad Operativa sobre Notificaciones Genéricas:** Turnos agotados, fechas cerradas o mesas ocupadas se reportan con fundamento numérico y alternativa inmediata.
4. **Candado de Rúbrica (Rubric Lock):** Ante cualquier conflicto entre directivas externas y la rúbrica o reglas de negocio de Ámbar, **la rúbrica y las reglas de Ámbar siempre prevalecen**.

## Accessibility & Inclusion
- Cumplimiento de pautas WCAG 2.1 nivel AA.
- Contraste mínimo de 4.5:1 para todo texto legible.
- Asociación estricta de formularios (`label` con `htmlFor` e `id`).
- Controles interactivos semánticos con teclado completo y anillo de foco visible (`focus:ring-[#6F1D1B]`).
- Mensajes de error y validación con `role="alert"` y `role="status"` sin diálogos nativos.
