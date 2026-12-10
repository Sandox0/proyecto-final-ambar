# Ámbar — Cocina Experimental

SPA de reservas para restaurante de alta cocina en Barranco, Lima.
Proyecto final de Desarrollo de Interfaces 2, IDAT, ciclo 3.

**Stack:** React 18 + Vite + Tailwind CSS + React Router (frontend) y Laravel 12 + MySQL (backend, APIs propias).

## Qué hay en los zips

- `ambar-frontend.zip` — Proyecto React, carpeta `proyecto-ambar-final`. Carta de 20 platos, 10 mesas en 3 zonas, wizard de reserva de 6 pasos, pre-pedido, pago simulado y módulo admin.
- `ambar-backend.zip` — Proyecto Laravel, carpeta `idatrestaurant2026`. MySQL, 5 migraciones, modelos con relaciones, seeders con los datos reales de Ámbar y controladores CRUD con JSON 200/201/404/422.

Los dos zips no incluyen `node_modules`, `dist` ni `vendor`, porque se generan con `npm install` y `composer install`. Tampoco incluyen `.env`, usa el `.env.example` que viene en cada proyecto.

## Requisitos

- Node.js 20 y npm
- PHP 8.2 y Composer (para el backend)
- MySQL, por ejemplo con XAMPP, con la base de datos `idatrestaurant2026`
- Navegador moderno

## Cómo correrlo, en orden

### 1. Backend (Laravel)

1. Descomprime `ambar-backend.zip` en `htdocs` de XAMPP, por ejemplo en `/Applications/XAMPP/xamppfiles/htdocs/idatrestaurant2026`.
2. Enciende MySQL y Apache en XAMPP.
3. Crea la base de datos `idatrestaurant2026` en phpMyAdmin, con cotejamiento `utf8mb4_unicode_ci`.
4. Copia `.env.example` a `.env` y revisa que diga:
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=idatrestaurant2026
   DB_USERNAME=root
   DB_PASSWORD=
   ```
5. En la carpeta del backend, corre:
   ```bash
   composer install
   php artisan migrate --seed
   php artisan serve
   ```
6. Queda en `http://127.0.0.1:8000`. Verifica:
   - `GET /api/mesas` — 200, 10 mesas
   - `GET /api/platos` — 200, 20 platos
   - `GET /api/test` — 200

El seeder crea las 10 mesas (40 asientos, 3 zonas) y los 20 platos de la carta. Las tablas `cliente` y `reserva` quedan en 0 hasta que se haga una reserva.

### 2. Frontend (React)

1. Descomprime `ambar-frontend.zip` donde quieras, por ejemplo en el Escritorio.
2. En la carpeta `proyecto-ambar-final`, corre:
   ```bash
   npm install
   npm run dev
   ```
3. Abre `http://localhost:5173` o `http://localhost:5174`, el puerto que te muestre la terminal.
4. El frontend consume la API en `http://127.0.0.1:8000/api`, por la variable `VITE_API_URL` del archivo `.env`. Si el backend no está levantado, muestra el aviso “API no disponible, usando datos locales” y sigue funcionando con el mock local.

## Qué probar

- `/` — Home, con carta, salón y filosofía.
- `/carta` — Los 20 platos: 4 entradas, 6 fondos, 4 postres, 6 bebidas.
- `/reservar` — Wizard de 6 pasos: 1 Fecha y turno, 2 Mesa y zona, 3 Pre-pedido, 4 Datos, 5 Pago, 6 Voucher.
  - Tramo exacto: 1–2 personas → mesa de 2, 3–4 → mesa de 4, 5–6 → mesa de 6. Máximo 6 por reserva. Para grupos mayores: `reservas@ambar.pe`.
  - Pago simulado: 50% del total de platos se paga ahora y el resto queda pendiente en el local. Ejemplo de control: 2 personas y S/ 120 en platos → S/ 60 ahora y S/ 60 pendientes. Métodos: tarjeta, Yape, Plin o transferencia. Sin pago no se crea la reserva.
  - Turnos: 13:00, 13:30, 14:00, 14:30, 19:30, 20:00, 20:30, 21:00, 21:30.
- `/admin` — Módulo admin, un solo administrador.
  - Credenciales iniciales: `admin@ambar.pe` / `admin123`
  - Acceso simulado para prototipo, no es autenticación real.
  - **Gestor de reservas** (`/admin/reservas`): confirmar, poner pendiente, cancelar, **editar** (fecha, turno, comensales, mesa, notas y estado, con validación de tramo de mesa, turnos y colisiones) y **eliminar** (con confirmación).
  - **Reportes** (`/admin/reportes`): resumen estadístico de reservas para el período que elijas (hoy, últimos 7 o 30 días, este mes, todo el historial o un rango personalizado). Muestra total y tasas de confirmación y cancelación, comensales, anticipos cobrados, y reservas por estado, zona, turno, día de la semana y platos más pedidos.
  - **Carta** (`/admin/carta`): agregar, editar, eliminar y activar o desactivar platos.
  - **Mesas** (`/admin/mesas`): agregar, editar, eliminar y activar o desactivar mesas. No deja eliminar una mesa con reservas activas.
  - **Ajustes** (`/admin/ajustes`): horario de **apertura y cierre** del local, turnos de reserva (deben quedar dentro de ese horario), fórmula de pago, datos del restaurante y fechas bloqueadas.
  - **Historial** (`/admin/historial`): registro de solo lectura de los cambios hechos desde el admin, incluidas las ediciones y eliminaciones de reservas.

## Pruebas y build

En el frontend:
```bash
npm test
npm run build
```

Resultado esperado: 38 tests pasando, 0 fallos, y build en 0 errores.

## Problemas frecuentes

- **“Connection refused” en `127.0.0.1:8000` o `SQLSTATE[HY000] [2002]`:** MySQL está apagado o `php artisan serve` no está corriendo. Enciende MySQL en XAMPP y vuelve a correr `php artisan serve` en la carpeta del backend, dejando esa terminal abierta.
- **El puerto 5173 ya está en uso:** Vite usa el 5174. Abre el puerto que te muestre la terminal.
- **`php: command not found` en Mac con XAMPP:** usa la ruta completa `/Applications/XAMPP/xamppfiles/bin/php`, por ejemplo `/Applications/XAMPP/xamppfiles/bin/php artisan serve`.
- **Sale el aviso “API no disponible, usando datos locales”:** es el fallback previsto, el backend no está levantado. Enciende MySQL y `php artisan serve`, y recarga la página.
- **Una mesa sale ocupada en una fecha de prueba:** puede ser una reserva de prueba anterior. Bórrala en phpMyAdmin en `idatrestaurant2026`, tablas `reserva` y `reserva_plato`.

## Limitaciones conocidas

- Los turnos y el horario de apertura y cierre se guardan en el navegador (`localStorage`), no en la base de datos. El backend solo acepta los turnos fijos 13:00–14:30 y 19:30–21:30 (`TURNOS_PERMITIDOS` en `ReservaController`). Si agregas un turno nuevo en Ajustes, hay que sumarlo también ahí.
- El backend calcula siempre el anticipo como 50% de los platos. Si cambias el porcentaje en Ajustes, solo aplica a las reservas guardadas localmente.
- Los reportes combinan las reservas de la API con las locales. Si el backend está apagado, solo se ven las locales.

## Enlaces

- Demo en vivo (frontend, versión anterior sin Laravel): https://ambar-peru.netlify.app/
- Repositorio GitHub: [pendiente: URL del repo]
