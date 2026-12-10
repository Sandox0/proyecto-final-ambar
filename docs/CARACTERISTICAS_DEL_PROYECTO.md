# Características del Proyecto: Ámbar — Cocina Experimental

Documentación técnica verificada directamente sobre el código fuente, configuración y archivos existentes en esta carpeta.

---

## 1. `package.json`

Archivo verificado: `package.json`

- **Nombre:** `proyecto-parcial-ambar`
- **Versión:** `1.0.0`
- **Privado:** `true`
- **Tipo de módulo:** `module`

### Scripts
| Script | Comando | Propósito |
| :--- | :--- | :--- |
| `dev` | `vite` | Inicia el servidor de desarrollo de Vite |
| `build` | `vite build` | Genera el bundle de producción en `dist/` |
| `preview` | `vite preview` | Previsualiza localmente el build de producción |

### Dependencias (`dependencies`)
| Paquete | Versión exacta |
| :--- | :--- |
| `lucide-react` | `^0.460.0` |
| `react` | `^18.3.1` |
| `react-dom` | `^18.3.1` |
| `react-router-dom` | `^6.28.0` |

### Dependencias de desarrollo (`devDependencies`)
| Paquete | Versión exacta |
| :--- | :--- |
| `@types/react` | `^18.3.12` |
| `@types/react-dom` | `^18.3.1` |
| `@vitejs/plugin-react` | `^4.3.3` |
| `autoprefixer` | `^10.4.20` |
| `postcss` | `^8.4.49` |
| `tailwindcss` | `^3.4.15` |
| `vite` | `^5.4.11` |

---

## 2. Estructura completa de carpetas y archivos

### Raíz y carpetas auxiliares
- `package.json`, `package-lock.json`
- `index.html`
- `public/_redirects`
- `vite.config.js`, `tailwind.config.js`, `postcss.config.js`
- `DESIGN.md`, `DOCUMENTACION_PROYECTO.md`, `PRODUCT.md`, `README.md`, `CARACTERISTICAS_DEL_PROYECTO.md`
- `.impeccable/config.json`
- `.agents/skills/ambar-accessibility-check/SKILL.md`, `.agents/skills/frontend-design-ambar/SKILL.md`
- `dist/` (compilado de producción incluyendo `dist/_redirects`)
- `node_modules/`
- `src/`

### Carpeta `src/`
Incluye la capa de servicios HTTP (`src/services/api.js`), los hooks de consumo API (`src/hooks/useApiMenu.js`, `src/hooks/useApiTables.js`, `src/hooks/useApiDisponibilidad.js`), además de los módulos de cliente, administrador, contextos, hooks locales y datos semilla.

| Archivo | Líneas |
| :--- | :---: |
| `src/main.jsx` | 10 |
| `src/index.css` | 15 |
| `src/context/AdminAuthContext.jsx` | 28 |
| `src/context/ReservationContext.jsx` | 32 |
| `src/components/common/StatusBadge.jsx` | 46 |
| `src/components/admin/StatCard.jsx` | 51 |
| `src/App.jsx` | 94 |
| `src/data/tables.js` | 101 |
| `src/hooks/useAdminAuth.js` | 111 |
| `src/pages/AdminSettings.jsx` | 136 |
| `src/pages/AdminLogin.jsx` | 149 |
| `src/components/client/TableStep.jsx` | 175 |
| `src/hooks/useEditableMenu.js` | 183 |
| `src/components/admin/TableForm.jsx` | 184 |
| `src/pages/AdminReservations.jsx` | 190 |
| `src/pages/Menu.jsx` | 221 |
| `src/components/admin/DishForm.jsx` | 222 |
| `src/components/client/TableSelector.jsx` | 222 |
| `src/hooks/useEditableTables.js` | 230 |
| `src/components/admin/DataTable.jsx` | 246 |
| `src/components/common/AdminLayout.jsx` | 246 |
| `src/data/mockReservations.js` | 250 |
| `src/components/admin/CalendarGrid.jsx` | 253 |
| `src/data/menu.js` | 254 |
| `src/pages/BookingSuccess.jsx` | 263 |
| `src/components/client/PreOrderSelector.jsx` | 271 |
| `src/pages/AdminDashboard.jsx` | 275 |
| `src/hooks/useRestaurantSettings.js` | 277 |
| `src/components/common/ClientLayout.jsx` | 282 |
| `src/pages/AdminMenu.jsx` | 292 |
| `src/pages/AdminTables.jsx` | 294 |
| `src/components/client/ReservationForm.jsx` | 323 |
| `src/components/client/DateSelector.jsx` | 328 |
| `src/pages/AdminCalendar.jsx` | 333 |
| `src/hooks/useReservations.js` | 392 |
| `src/components/client/PaymentStep.jsx` | 451 |
| `src/pages/AdminRestaurantSettings.jsx` | 469 |
| `src/pages/BookingWizard.jsx` | 502 |
| `src/pages/Home.jsx` | 610 |

---

## 3. Configuración

- **`vite.config.js`**: `defineConfig({ plugins: [react()] })`.
- **`tailwind.config.js`**: `content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]`, fuentes `Old Standard TT` y `Golos Text`.
- **`postcss.config.js`**: `tailwindcss` y `autoprefixer`.
- **`index.html`**: `lang="es"`, título `Ámbar — Cocina Experimental`, Google Fonts (`Golos Text` y `Old Standard TT`).
- **`public/_redirects`**: `/* /index.html 200` para rutas SPA en Netlify.
- **`.env` / `.env.example`**: `VITE_API_URL=http://127.0.0.1:8000/api` (`.env` excluido del repositorio vía `.gitignore`).
- **Backend Laravel (`idatrestaurant2026` en XAMPP)**: Laravel 12 + PHP 8.2 + MySQL (`127.0.0.1:3306`), CORS en `config/cors.php` para `http://localhost:5173` y `http://localhost:5174`.

---

## 4. Rutas de React Router en `src/App.jsx`

En esta copia (`-05nov`), todas las rutas `/admin/*` están protegidas por `AdminProtectedRoute` (requieren login). El sitio en vivo actual sigue con el admin sin protección porque aún no se ha redesplegado.

| Ruta | Layout | Componente / Acción | Acceso |
| :--- | :--- | :--- | :--- |
| `/` | `ClientLayout` | `Home` | Pública |
| `/carta` | `ClientLayout` | `Menu` | Pública |
| `/reservar` | `ClientLayout` | `BookingWizard` | Pública |
| `/reserva-exitosa` | `ClientLayout` | `BookingSuccess` | Pública (redirige a `/reservar` si falta `location.state.reservation`) |
| `/admin/login` | — | `AdminLogin` | Pública (si ya está autenticado redirige a `/admin/dashboard`) |
| `/admin` (index) | `AdminLayout` | `<Navigate to="/admin/dashboard" replace />` | Protegida (`AdminProtectedRoute`) |
| `/admin/dashboard` | `AdminLayout` | `AdminDashboard` | Protegida (`AdminProtectedRoute`) |
| `/admin/calendario` | `AdminLayout` | `AdminCalendar` | Protegida (`AdminProtectedRoute`) |
| `/admin/reservas` | `AdminLayout` | `AdminReservations` | Protegida (`AdminProtectedRoute`) |
| `/admin/carta` | `AdminLayout` | `AdminMenu` | Protegida (`AdminProtectedRoute`) |
| `/admin/mesas` | `AdminLayout` | `AdminTables` | Protegida (`AdminProtectedRoute`) |
| `/admin/ajustes` | `AdminLayout` | `AdminRestaurantSettings` | Protegida (`AdminProtectedRoute`) |
| `/admin/configuracion` | `AdminLayout` | `AdminSettings` | Protegida (`AdminProtectedRoute`) |
| `*` | — | `<Navigate to="/" replace />` | Fallback 404 |

---

## 5. Páginas y componentes

### Páginas (`src/pages/`)
| Página | Archivo | Función principal |
| :--- | :--- | :--- |
| `Home` | `src/pages/Home.jsx` | Hero con video/poster, manifiesto, galería, pilares y vista previa de `useApiMenu()` (con fallback a `menu.js`) y botón a `/carta` |
| `Menu` | `src/pages/Menu.jsx` | Carta pública (`/carta`) consumiendo `useApiMenu()` (`GET /api/platos`) con filtro por categoría y fallback local |
| `BookingWizard` | `src/pages/BookingWizard.jsx` | Asistente en 6 pasos sincronizado con `useApiMenu`, `useApiTables`, `useApiDisponibilidad` (`GET /api/disponibilidad`), `createReserva` (`POST /api/reservas`), `useRestaurantSettings` y respaldo local |
| `BookingSuccess` | `src/pages/BookingSuccess.jsx` | Voucher digital imprimible con mesa, zona, pre-pedido, método de pago, montos, aviso simulado y dirección del restaurante |
| `AdminLogin` | `src/pages/AdminLogin.jsx` | Login de administrador único (`admin@ambar.pe` / `admin123` inicial) con aviso de acceso simulado |
| `AdminDashboard` | `src/pages/AdminDashboard.jsx` | 4 `StatCard`, lista de 5 reservas prioritarias y reglas operativas |
| `AdminCalendar` | `src/pages/AdminCalendar.jsx` | Mapa de calor mensual y panel lateral de detalle diario (activas vs. canceladas) |
| `AdminReservations` | `src/pages/AdminReservations.jsx` | Contadores, `+ Reserva Rápida`, alerta `role="alert"` por falta de cupo y `DataTable` |
| `AdminMenu` | `src/pages/AdminMenu.jsx` | CRUD de platos (`/admin/carta`) con filtro por categoría, `DishForm` y confirmación de borrado |
| `AdminTables` | `src/pages/AdminTables.jsx` | CRUD de mesas (`/admin/mesas`) con filtro por zona, `TableForm`, cobertura mínima por zona y bloqueo de borrado |
| `AdminRestaurantSettings` | `src/pages/AdminRestaurantSettings.jsx` | Edición de turnos, fórmula de pago, datos del restaurante y fechas bloqueadas (`/admin/ajustes`) |
| `AdminSettings` | `src/pages/AdminSettings.jsx` | Cambio de contraseña del administrador único (`/admin/configuracion`) |

### Componentes (`src/components/`)
- `common/`: `ClientLayout.jsx`, `AdminLayout.jsx`, `StatusBadge.jsx`.
- `client/`: `DateSelector.jsx`, `TableStep.jsx`, `TableSelector.jsx`, `PreOrderSelector.jsx`, `ReservationForm.jsx`, `PaymentStep.jsx`.
- `admin/`: `StatCard.jsx`, `CalendarGrid.jsx`, `DataTable.jsx`, `DishForm.jsx`, `TableForm.jsx`.

---

## 6. Estado, lógica y almacenamiento en navegador

| Dominio | Hook / Servicio | Fuente primaria (local) | Respaldo / Navegador |
| :--- | :--- | :--- | :--- |
| Carta pública | `useApiMenu.js` / `src/services/api.js` | `GET /api/platos` (Laravel + MySQL) | `menu.js` / `ambar_menu_data_v1` |
| Mesas públicas | `useApiTables.js` / `src/services/api.js` | `GET /api/mesas` (Laravel + MySQL) | `tables.js` / `ambar_tables_data_v1` |
| Disponibilidad en vivo | `useApiDisponibilidad.js` / `src/services/api.js` | `GET /api/disponibilidad` (Laravel + MySQL) | `ReservationContext.jsx` |
| Crear reserva cliente | `createReserva()` en `src/services/api.js` | `POST /api/clientes` + `POST /api/reservas` | `ReservationContext.jsx` (solo si API apagada; `422` bloquea) |
| Autenticación admin | `useAdminAuth.js` / `AdminAuthContext.jsx` | `sessionStorage` (`ambar_admin_session`) | `ambar_admin_password` (`localStorage`) |
| Reservas admin | `useReservations.js` / `ReservationContext.jsx` | `localStorage` (`ambar_reservations_data_v7`) | — |
| Carta editable admin | `useEditableMenu.js` (`MenuProvider`) | `localStorage` (`ambar_menu_data_v1`) | — |
| Mesas editables admin | `useEditableTables.js` (`TablesProvider`) | `localStorage` (`ambar_tables_data_v1`) | — |
| Configuración | `useRestaurantSettings.js` (`SettingsProvider`) | `localStorage` (`ambar_settings_data_v1`) | — |

---

## 6B. Fase Laravel 12 + MySQL (Local)

* **Parte A (Base de datos y modelos):** MySQL `idatrestaurant2026` en XAMPP; migraciones `2026_12_04_000001`–`000005` (`mesa`, `platos`, `cliente`, `reserva`, `reserva_plato`); modelos `Mesa`, `Plato`, `Cliente` y `Reserva` con `$primaryKey`, `$fillable` y relaciones; seeders con **10 mesas / 40 asientos** y **20 platos reales** (sin clientes ni reservas ficticias).
* **Parte B (API REST):** `MesaController`, `PlatoController`, `ClienteController` y `ReservaController` con CRUD JSON (`200`, `201`, `404`, `422`), validación centralizada, disponibilidad y tramo exacto, cálculo de pago en backend (`50%` del subtotal + `S/ 50 × comensales`, `50%` pendiente) y rutas `apiResource` + `GET /api/disponibilidad` + `GET /api/test`. Pruebas: `GET /api/mesas` → `10`, `GET /api/platos` → `20`, `POST /api/reservas` válido → `201` (`subtotal: 116`, `pagado: 158`, `pendiente: 58`), y `422` en mesa ocupada y tramo incorrecto.
* **Parte C (Integración React):** `src/services/api.js` (`AbortController`, `ApiError`), hooks `useApiMenu`, `useApiTables` y `useApiDisponibilidad`, CORS solo para `localhost:5173` y `5174`, fallback con aviso *"API no disponible, usando datos locales"*.
* **Limitaciones y estado de despliegue:** Laravel corre solo en local (`php artisan serve` + `npm run dev`). El módulo admin sigue usando `localStorage` en esta fase (no escribe en la API). El sitio en vivo sigue con el mock y el admin abierto porque todavía no se ha redesplegado.

---

## 7. Datos semilla y maestros

- **`src/data/menu.js`:** **20 platos** (4 entradas, 6 platos de fondo, 4 postres, 6 bebidas) con `id`, `name`, `description`, `price`, `category`, `allergens` e `image`.
- **`src/data/tables.js`:** **10 mesas, 40 asientos** en 3 zonas (`Cocina Abierta & Barra`: Mesa 3/2p, Mesa 6/4p, Mesa 4/6p; `Salón Principal (Luz Cenital)`: Mesa 1/2p, Mesa 5/4p, Mesa 8/4p, Mesa 9/6p; `Terraza Botánica`: Mesa 2/2p, Mesa 7/4p, Mesa 10/6p).
- **`src/data/mockReservations.js`:** **9 reservas iniciales** (6 `confirmed`, 3 `pending`) centradas en `2026-10-30`, con `tableId`, `tableName`, `zone`, `items`, `preOrderSubtotal`, `paymentMethod`, `amountPaid`, `amountPending` y `paymentStatus: 'pagado_simulado'`.

---

## 8. Reglas de negocio verificadas en el código

- **Login único:** `admin@ambar.pe` (`admin123` inicial o `ambar_admin_password`), sin otros usuarios ni roles; cambio de contraseña en `/admin/configuracion` cierra la sesión.
- **Carta editable:** Platos desactivados se ocultan al cliente pero siguen visibles en `/admin/carta`.
- **Mesas editables y tramo exacto:** Capacidad `2`, `4` o `6` (`1–2→2p`, `3–4→4p`, `5–6→6p`); cada zona conserva al menos 1 mesa activa de cada capacidad; no se borran mesas con reservas activas.
- **Ajustes y pago simulado:** Turnos `HH:MM`, fechas bloqueadas (`blockedDates`), máximo de comensales configurable (`1–10`, por defecto `6`), y fórmula configurable (por defecto `50%` platos + `S/ 50 × comensales` ahora, `50%` platos pendiente en local; `paymentStatus: "pagado_simulado"`).
- **Reactivación de reservas:** Valida mesa libre y aforo; si no hay cupo devuelve `'Sin aforo disponible en ese turno'`.

---

## 9. Resumen en 10 líneas

1. **Ámbar — Cocina Experimental** (`proyecto-parcial-ambar` v1.0.0) cuenta con frontend en **React 18 + Vite 5 + Tailwind CSS 3 + React Router v6** y backend local en **Laravel 12 + PHP 8.2 + MySQL (`idatrestaurant2026`)**.
2. El módulo cliente consume la API de Laravel (`src/services/api.js`, `useApiMenu`, `useApiTables`, `useApiDisponibilidad`) con actualización en vivo y fallback automático al mock local (*"API no disponible, usando datos locales"*) si el backend está apagado.
3. El módulo cliente ofrece **carta editable** en `/carta` y un **wizard de 6 pasos** en `/reservar` con voucher imprimible en `/reserva-exitosa`.
4. La carta (`ambar_menu_data_v1`), mesas (`ambar_tables_data_v1`) y configuración (`ambar_settings_data_v1`) son editables desde el admin y se reflejan en vivo en el cliente.
5. Las reservas (`ambar_reservations_data_v7`) aplican **tramo exacto** (`1–2→2p`, `3–4→4p`, `5–6→6p`), bloquean fechas cerradas y validan aforo al reactivar canceladas.
6. El **pago simulado** calcula por defecto `50% de platos + S/ 50 × comensales` ahora y `50%` pendiente en el local (`paymentStatus: "pagado_simulado"`).
7. En esta copia `-05nov`, todas las rutas `/admin/*` están **protegidas por login único** (`admin@ambar.pe`, sesión en `ambar_admin_session`), con cambio de contraseña en `/admin/configuracion` (`ambar_admin_password`).
8. El sitio desplegado en vivo actual sigue con el admin sin login porque esta copia aún no se ha redesplegado.
9. La interfaz mantiene el sistema editorial Étage (`#F3F3F3`, `#101010`, `#6F1D1B`, `Old Standard TT`, `Golos Text`) y accesibilidad WCAG AA.
10. Se compila a `dist/` con `npm run build` e incluye `public/_redirects` (`/* /index.html 200`) para despliegue en Netlify.
