# Documentación Integral del Proyecto: Ámbar — Cocina Experimental

**Curso:** Desarrollo de Interfaces 2  
**Institución:** IDAT (Ciclo 03)  
**Evaluación:** Proyecto Parcial  
**Modalidad:** Individual  
**Integrante:** [pendiente: nombre del integrante]  
**Repositorio de GitHub:** [pendiente: enlace de GitHub]  
**Stack Real:** Frontend: React 18, Vite, Tailwind CSS, React Router DOM v6, Lucide React | Backend (local): Laravel 12, PHP 8.2, MySQL (XAMPP)  

---

## 1. Visión General del Proyecto y Enfoque de Diseño en Código

**Ámbar — Cocina Experimental** es una Single Page Application (SPA) concebida para gestionar reservas de un restaurante de alta gastronomía e investigación culinaria en Barranco, Lima. El sistema conecta en tiempo real dos módulos complementarios:

1. **Módulo Cliente (Público):** Presentación editorial de la propuesta culinaria, carta en `/carta` (20 platos reales desde la API de Laravel con respaldo en `menu.js`) y un asistente de reserva en **6 pasos** (`/reservar`) que consulta disponibilidad en vivo (`GET /api/disponibilidad`), valida fechas bloqueadas, horarios configurables, zona, mesa por tramo exacto, pre-pedido opcional y pago simulado, registrando cliente y reserva en MySQL vía `POST /api/reservas` (con respaldo local si el backend está apagado) y culminando en un voucher digital imprimible (`/reserva-exitosa`).
2. **Módulo Administrador (Protegido por Login Único en esta copia local):** Panel protegido mediante autenticación simulada de un único administrador (`admin@ambar.pe`) para operar reservas (`/admin/dashboard`, `/admin/calendario`, `/admin/reservas`), editar la carta (`/admin/carta`), administrar las mesas del salón (`/admin/mesas`), configurar horarios, fórmula de pago, datos del restaurante y fechas bloqueadas (`/admin/ajustes`), y cambiar la contraseña (`/admin/configuracion`).
   *(Limitación y despliegue: el módulo admin sigue operando en `localStorage` en esta fase y todavía no escribe en la API de Laravel. Asimismo, Laravel es solo en local por ahora; el sitio en vivo sigue con el mock y el admin abierto porque todavía no se ha redesplegado).*

---

## 2. Sistema Visual Actual y Multimedia

* **Paleta literal:** Burdeos (`#6F1D1B`), Negro (`#101010`), Blanco Hueso (`#F3F3F3`) y Gris (`#919191`, solo sobre `#101010`).
* **Tipografía:** *Old Standard TT* (titulares), *Golos Text* (cuerpo y formularios) y `font-mono` (horarios, códigos, precios en `S/`).
* **Video Decorativo (`Home.jsx`):** `<video>` con `aria-hidden="true"`, `autoPlay`, `muted`, `loop`, `playsInline`, velo oscuro `bg-black/65`, `poster` de respaldo y soporte a `prefers-reduced-motion`.

---

## 3. Stack Tecnológico y Estructura de Archivos

### Stack Verificado en el Código Fuente
* **Frontend:** **React 18.3.1**, **Vite 5.4.11**, **Tailwind CSS 3.4.15**, **PostCSS 8.4.49**, **Autoprefixer 10.4.20**, **React Router DOM 6.28.0**, **Lucide React 0.460.0**.
* **Backend (local):** **Laravel 12** (`laravel/framework ^12.0`), **PHP 8.2** (`^8.2`), **MySQL** (`idatrestaurant2026` en XAMPP), **CORS** restringido a `http://localhost:5173` y `http://localhost:5174`.
* **Pruebas Automatizadas:** **Vitest 2.1.9** (el runner compatible con Jest para Vite, cumpliendo el criterio de Jest / Testing Library) junto con `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event` y `jsdom`.

### Árbol Real del Proyecto
*(39 archivos fuente en `src/`, ~9,011 líneas totales).*

```text
proyecto-parcial-ambar/
├── index.html
├── package.json
├── public/_redirects                    # Regla SPA para Netlify (/* /index.html 200)
├── tailwind.config.js / postcss.config.js / vite.config.js
├── PRODUCT.md / README.md / DOCUMENTACION_PROYECTO.md / CARACTERISTICAS_DEL_PROYECTO.md
└── src/
    ├── main.jsx / App.jsx / index.css
    ├── context/
    │   ├── AdminAuthContext.jsx         # Proveedor de sesión única de administrador
    │   └── ReservationContext.jsx       # Proveedor global de reservas
    ├── data/
    │   ├── menu.js                      # Semilla de 20 platos (4 entradas, 6 fondos, 4 postres, 6 bebidas)
    │   ├── tables.js                    # Semilla de 10 mesas (40 asientos), 3 zonas y tramo exacto
    │   └── mockReservations.js          # Semilla de 9 reservas con mesa, items y pago simulado
    ├── services/
    │   └── api.js                       # Capa HTTP única (getMesas, getPlatos, getDisponibilidad, createReserva, ApiError)
    ├── hooks/
    │   ├── useApiMenu.js                # Platos desde API Laravel con AbortController y fallback a menu.js
    │   ├── useApiTables.js              # Mesas desde API Laravel con AbortController y fallback a tables.js
    │   ├── useApiDisponibilidad.js      # Disponibilidad en vivo por fecha, hora y comensales con AbortController
    │   ├── useAdminAuth.js              # Login único, logout, cambio de contraseña y sessionStorage/localStorage
    │   ├── useEditableMenu.js           # Fuente única editable de la carta (ambar_menu_data_v1)
    │   ├── useEditableTables.js         # Fuente única editable de mesas (ambar_tables_data_v1)
    │   ├── useRestaurantSettings.js     # Horarios, fórmula de pago, datos y fechas bloqueadas (ambar_settings_data_v1)
    │   └── useReservations.js           # Reservas, disponibilidad por mesa y validaciones (ambar_reservations_data_v7)
    ├── components/
    │   ├── common/
    │   │   ├── ClientLayout.jsx         # Header negro #101010, enlace Carta y footer dinámico
    │   │   ├── AdminLayout.jsx          # Sidebar administrativo con enlaces protegidos y Cerrar Sesión
    │   │   └── StatusBadge.jsx          # Insignia de estado (Confirmada, Pendiente, Cancelada)
    │   ├── client/
    │   │   ├── DateSelector.jsx         # Paso 1: franja de 10 días, fechas cerradas y turnos configurables
    │   │   ├── TableStep.jsx            # Paso 2: comensales configurables, zona y plano del salón
    │   │   ├── TableSelector.jsx        # Plano rectangular filtrado por zona y tramo exacto
    │   │   ├── PreOrderSelector.jsx     # Paso 3: carta editable opcional con cantidades y subtotal
    │   │   ├── ReservationForm.jsx      # Paso 4: datos del titular y restricciones alimentarias
    │   │   └── PaymentStep.jsx          # Paso 5: pago simulado con fórmula configurable y 4 métodos
    │   └── admin/
    │       ├── StatCard.jsx             # Tarjeta analítica de métricas operativas
    │       ├── CalendarGrid.jsx         # Cuadrícula mensual con mapa de calor en burdeos (#6F1D1B)
    │       ├── DataTable.jsx            # Tabla de reservas con buscador, pestañas y acciones
    │       ├── DishForm.jsx             # Formulario reutilizable para crear/editar platos
    │       └── TableForm.jsx            # Formulario reutilizable para crear/editar mesas
    └── pages/
        ├── Home.jsx                     # Landing editorial con vista previa viva de la carta
        ├── Menu.jsx                     # Ruta /carta consumiendo useEditableMenu
        ├── BookingWizard.jsx            # Orquestador del asistente de reservas en 6 pasos
        ├── BookingSuccess.jsx           # Voucher digital oficial imprimible
        ├── AdminLogin.jsx               # Login único del administrador (admin@ambar.pe)
        ├── AdminDashboard.jsx           # Dashboard operativo del Maitre
        ├── AdminCalendar.jsx            # Calendario de ocupación e inspección por día
        ├── AdminReservations.jsx        # Gestor CRUD de reservas
        ├── AdminMenu.jsx                # /admin/carta: CRUD de platos y disponibilidad
        ├── AdminTables.jsx              # /admin/mesas: CRUD de mesas y estado activa/inactiva
        ├── AdminRestaurantSettings.jsx  # /admin/ajustes: horarios, pago, datos y fechas bloqueadas
        └── AdminSettings.jsx            # /admin/configuracion: cambio de contraseña del admin
```

---

## 4. Rutas y Flujo de Navegación

### Módulo Cliente (`ClientLayout`)
* **`/` (`Home.jsx`):** Video hero, manifiesto, galería, pilares, vista previa de la carta editable (`availableMenuItems`) con botón a `/carta`, cierre y pie de página.
* **`/carta` (`Menu.jsx`):** Muestra únicamente los platos activos (`available !== false`) de `useEditableMenu`, filtrables por categoría (`Todas`, `Entradas`, `Platos`, `Postres`, `Bebidas`).
* **`/reservar` (`BookingWizard.jsx`):** Asistente en **6 pasos**:
  1. **Paso 1 (`DateSelector.jsx`):** Fecha y turno. Bloquea fechas cerradas en `settings.blockedDates` y lee `settings.timeSlots`.
  2. **Paso 2 (`TableStep.jsx` + `TableSelector.jsx`):** Comensales (hasta `settings.maxGuestsPerReservation`, por defecto 6), zona del salón y mesa activa del plano según tramo exacto.
  3. **Paso 3 (`PreOrderSelector.jsx`):** Pre-pedido opcional con platos activos de `useEditableMenu` y subtotal en vivo (`S/ 0` y `"Sin pre-pedido"` si está vacío).
  4. **Paso 4 (`ReservationForm.jsx`):** Datos del titular y restricciones.
  5. **Paso 5 (`PaymentStep.jsx`):** Pago simulado usando `calculatePaymentBreakdown` y 4 métodos (`tarjeta`, `yape`, `plin`, `transferencia`).
  6. **Paso 6 (`BookingSuccess.jsx`):** Indicador final que lleva a `/reserva-exitosa`.
* **`/reserva-exitosa` (`BookingSuccess.jsx`):** Voucher digital con código, fecha, hora, comensales, zona, mesa, pre-pedido, método de pago, montos pagado/pendiente, aviso de pago simulado y dirección del restaurante.

### Módulo Administrador (Protegido por `AdminProtectedRoute` en esta copia `-05nov`)
Todas las rutas `/admin/*` (excepto `/admin/login`) exigen sesión activa en `sessionStorage` (`ambar_admin_session`). Si no hay sesión, redirigen a `/admin/login`.
* **`/admin/login` (`AdminLogin.jsx`):** Login de un solo administrador (`admin@ambar.pe` / `admin123` inicial, sin otros usuarios ni roles) con el aviso *"Acceso simulado para prototipo, no es autenticación real"*. Si ya hay sesión, redirige a `/admin/dashboard`.
* **`/admin/dashboard` (`AdminDashboard.jsx`):** 4 KPIs, 5 reservas prioritarias y bloque de reglas operativas.
* **`/admin/calendario` (`AdminCalendar.jsx`):** Mapa de calor mensual y detalle diario separado en activas y canceladas.
* **`/admin/reservas` (`AdminReservations.jsx`):** Tabla CRUD (`DataTable.jsx`), `+ Reserva Rápida` y alerta `role="alert"` si falla una reactivación o creación por falta de cupo.
* **`/admin/carta` (`AdminMenu.jsx`):** CRUD de platos con `DishForm.jsx`, filtro por categoría y confirmación antes de eliminar.
* **`/admin/mesas` (`AdminTables.jsx`):** CRUD de mesas con `TableForm.jsx`, filtro por zona, protección de cobertura mínima por zona y bloqueo de borrado si hay reservas activas.
* **`/admin/ajustes` (`AdminRestaurantSettings.jsx`):** Gestión de horarios (`HH:MM`), fórmula de pago (`%` platos y `S/` por persona), datos del restaurante (`correo`, `teléfono`, `dirección`, `máx. personas`) y fechas bloqueadas.
* **`/admin/configuracion` (`AdminSettings.jsx`):** Cambio de contraseña del administrador (valida actual, mínimo 8 caracteres y confirmación, guarda en `ambar_admin_password` y cierra sesión).

---

## 5. Reglas de Negocio, Persistencia y Claves

1. **Autenticación Única (`useAdminAuth.js`):**
   * Un solo administrador (`admin@ambar.pe`), sin otros usuarios ni roles.
   * Sesión en `sessionStorage`: **`ambar_admin_session`**.
   * Contraseña personalizada en `localStorage`: **`ambar_admin_password`**.
2. **Carta Editable (`useEditableMenu.js`):**
   * Clave en `localStorage`: **`ambar_menu_data_v1`**.
   * Platos con `available === false` permanecen visibles en `/admin/carta`, pero se ocultan en `/carta`, `Home.jsx` y `PreOrderSelector.jsx`.
3. **Mesas Editables (`useEditableTables.js`):**
   * Clave en `localStorage`: **`ambar_tables_data_v1`**.
   * Capacidad permitida: `2`, `4` o `6`. Tramo exacto: `1–2→2p`, `3–4→4p`, `5–6→6p`.
   * Cada zona (`Cocina Abierta & Barra`, `Salón Principal (Luz Cenital)`, `Terraza Botánica`) debe mantener al menos 1 mesa activa de `2p`, `4p` y `6p`. No se puede eliminar una mesa con reservas activas.
4. **Configuración del Restaurante (`useRestaurantSettings.js`):**
   * Clave en `localStorage`: **`ambar_settings_data_v1`**.
   * Valores semilla: 9 turnos (`13:00`–`21:30`), fórmula `50%` platos + `S/ 50` por persona, máximo `6` personas, correo `reservas@ambar.pe`, fechas bloqueadas `[]`.
5. **Reservas y Fecha Ancla (`useReservations.js`):**
   * Clave en `localStorage`: **`ambar_reservations_data_v7`**.
   * Semilla de 9 reservas centrada en `2026-10-30`.
   * Para restaurar todo el estado inicial de la copia, eliminar las claves `ambar_reservations_data_v7`, `ambar_menu_data_v1`, `ambar_tables_data_v1`, `ambar_settings_data_v1` y `ambar_admin_password` de `localStorage` y `ambar_admin_session` de `sessionStorage`.

---

## 6. Accesibilidad Aplicada en la Interfaz

* `<label htmlFor="...">` en todos los inputs, `<fieldset>`/`<legend>` en selectores, `aria-pressed`, `aria-label`, `role="tablist"`/`role="tab"`, `role="alert"` y `role="status"` sin `window.alert()`, `focus:ring-2 focus:ring-[#6F1D1B]` y `autoComplete`.

---

## 7. Optimización y División de Código (Criterio 5)

* **`React.memo`:** Aplicado a los ítems repetitivos de listas y grillas con props estables: `MenuCard` (`src/pages/Menu.jsx`), `TableButton` (`src/components/client/TableSelector.jsx`) y `PreOrderDishRow` (`src/components/client/PreOrderSelector.jsx`).
* **`useCallback`:** Aplicado a los manejadores pasados a hijos en `BookingWizard.jsx` (`handleDateChange`, `handleTimeChange`, `handleGuestsChange`, `handleZoneChange`, `handleSelectTable`, `handleUpdateItemQuantity`, `handleSelectPaymentMethod`, `handleFieldChange`) y en `DateSelector.jsx` (`getNextAvailableSlot`).
* **`useMemo`:** Aplicado a cálculos derivados repetidos: `zoneTables` (`TableSelector.jsx`), `lunchSlots`/`dinnerSlots` (`DateSelector.jsx`), `occupiedTableIds` y `preOrderSubtotal` (`BookingWizard.jsx`), `paymentBreakdown` (`PaymentStep.jsx`), `quantityById`/`subtotal`/`sections` (`PreOrderSelector.jsx`) y `visibleSections` (`Menu.jsx`).
* **`React.lazy` + `Suspense`:** Aplicado por ruta en `src/App.jsx` para las 12 páginas (`Home`, `Menu`, `BookingWizard`, `BookingSuccess`, `AdminLogin`, `AdminDashboard`, `AdminCalendar`, `AdminReservations`, `AdminMenu`, `AdminTables`, `AdminRestaurantSettings`, `AdminSettings`) con fallback `PageFallback`.

### Comparativa Real de Build y Tests (`npm run build` / `npm test`)
| Métrica | Antes (bundle único) | Después (`React.lazy` + memoización) |
| :--- | :---: | :---: |
| Módulos transformados | 1617 | 1618 |
| Tiempo de build | 1.21 s | 1.21 s |
| Bundle JS principal | `408.33 kB` (`101.31 kB` gzip) | `223.98 kB` (`70.31 kB` gzip) |
| Chunks separados por ruta | No | Sí (`Home` 22.35 kB, `BookingWizard` 61.86 kB, `Admin*` 3.65–14.34 kB) |
| `npm test` | 12/12 pasaron (0 fallos) | 12/12 pasaron (0 fallos) |

---

## 8. Resultados de Pruebas de Usabilidad

Participantes: [pendiente, 1 a 2 personas]  
Tareas: [pendiente]  
Problema 1: [qué dudó, dónde, qué se cambió]  
Problema 2: [qué dudó, dónde, qué se cambió]  
Problema 3: [si aplica]  
Conclusión: [pendiente]

---

## 9. Integración Backend Laravel 12 + MySQL (Local)

* **Parte A (Base de datos, migraciones, modelos y seeders):** Base MySQL `idatrestaurant2026` en XAMPP; migraciones `2026_12_04_000001`–`000005` (`mesa`, `platos`, `cliente`, `reserva`, `reserva_plato`); modelos `Mesa`, `Plato`, `Cliente`, `Reserva` con `$primaryKey`, `$timestamps = true`, `$fillable` y relaciones Eloquent; seeders `MesaSeeder` (**10 mesas / 40 asientos**) y `PlatoSeeder` (**20 platos reales**), sin datos ficticios de clientes ni reservas.
* **Parte B (Controladores, validación y rutas API):** `MesaController`, `PlatoController`, `ClienteController` y `ReservaController` con CRUD JSON (`200`, `201`, `404`, `422`), validación centralizada, disponibilidad y tramo exacto, cálculo del pago en backend (`50%` del subtotal + `S/ 50 × comensales`, y `50%` pendiente) y rutas `Route::apiResource` para `mesas`, `platos`, `clientes`, `reservas`, más `GET /api/disponibilidad` y `GET /api/test`. Pruebas verificadas: `GET /api/mesas` → `10`, `GET /api/platos` → `20`, `POST /api/reservas` válido → `201` (`subtotal_prepedido: 116.00`, `monto_pagado: 158.00`, `monto_pendiente: 58.00`), y `422` tanto en mesa ocupada como en tramo incorrecto.
* **Parte C (Consumo desde React):** `.env` y `.env.example` con `VITE_API_URL=http://127.0.0.1:8000/api`; `config/cors.php` permitido solo para `localhost:5173` y `localhost:5174`; `src/services/api.js` y hooks `useApiMenu`, `useApiTables` y `useApiDisponibilidad` con fallback automático al mock local y aviso *"API no disponible, usando datos locales"* si el servidor Laravel está apagado.

---

## 10. Guía de Ejecución y Despliegue

### Backend Laravel (local, carpeta `idatrestaurant2026` en XAMPP)
```bash
php artisan migrate:fresh --seed
php artisan serve
```

### Frontend React (local, esta carpeta)
```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

Para desplegar el frontend en Netlify, el proyecto incluye `public/_redirects` (`/* /index.html 200`), copiado automáticamente a `dist/_redirects`. El despliegue en vivo actual todavía utiliza el mock local y el admin abierto porque aún no se ha redesplegado con estos cambios.
