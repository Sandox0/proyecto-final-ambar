# Ámbar: API del Back End

API REST hecha con **Laravel 12** y **MySQL** para la aplicación de reservas de Ámbar, un restaurante de cocina experimental en Barranco, Lima. Es la parte de back end del examen final de Desarrollo de Interfaces 2 (IDAT). El front end en React está en la raíz de este repositorio.

## Requisitos

- PHP 8.2 o superior y Composer
- MySQL (por ejemplo con XAMPP)

## Instalación

1. Enciende MySQL en XAMPP.
2. Crea una base de datos llamada `idatrestaurant2026` en phpMyAdmin (cotejamiento `utf8mb4_unicode_ci`).
3. En esta carpeta (`backend/`) corre:

```bash
composer install
copy .env.example .env        # en Mac o Linux: cp .env.example .env
php artisan key:generate
```

4. Revisa que el archivo `.env` tenga estos datos:

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=idatrestaurant2026
DB_USERNAME=root
DB_PASSWORD=
```

5. Crea las tablas y carga los datos iniciales:

```bash
php artisan migrate --seed
```

6. Enciende el servidor y déjalo abierto:

```bash
php artisan serve
```

La API queda en `http://127.0.0.1:8000/api`.

## Base de datos

| Tabla | Qué guarda |
| :--- | :--- |
| `mesa` | Las 10 mesas del salón (40 asientos) en 3 zonas |
| `platos` | Los 20 platos de la carta |
| `cliente` | Datos de quien reserva |
| `reserva` | Fecha, hora, comensales, mesa, estado y pago |
| `reserva_plato` | Platos del pre-pedido de cada reserva (cantidad y precio) |

El seeder carga las mesas y los platos. Las tablas `cliente` y `reserva` empiezan vacías hasta que se haga una reserva.

## Endpoints

| Método | Ruta | Qué hace |
| :--- | :--- | :--- |
| GET | `/api/test` | Comprueba que la API funciona |
| GET, POST | `/api/mesas` | Lista o crea mesas |
| GET, PUT, DELETE | `/api/mesas/{id}` | Ver, editar o eliminar una mesa |
| GET, POST | `/api/platos` | Lista o crea platos |
| GET, PUT, DELETE | `/api/platos/{id}` | Ver, editar o eliminar un plato |
| GET, POST | `/api/clientes` | Lista o crea clientes |
| GET, PUT, DELETE | `/api/clientes/{id}` | Ver, editar o eliminar un cliente |
| GET, POST | `/api/reservas` | Lista o crea reservas |
| GET, PUT, DELETE | `/api/reservas/{id}` | Ver, editar o eliminar una reserva |
| GET | `/api/disponibilidad` | Mesas libres según `fecha`, `hora` y `comensales` |

Las respuestas son JSON con estos códigos: `200` (correcto), `201` (creado), `404` (no existe) y `422` (datos no válidos).

## Reglas de negocio

- **Mesa según el grupo:** 1 o 2 personas van en mesa de 2, 3 o 4 en mesa de 4, y 5 o 6 en mesa de 6. Máximo 6 comensales por reserva.
- **Turnos permitidos:** 13:00, 13:30, 14:00, 14:30, 19:30, 20:00, 20:30, 21:00 y 21:30.
- **Mesa ocupada:** no se puede reservar una mesa que ya tiene otra reserva en el mismo turno. La API responde `422`.
- **Pago simulado:** el backend calcula el subtotal con los precios reales de los platos. Se paga ahora el 50 % del subtotal más S/ 50 por comensal, y el otro 50 % queda pendiente en el local.
- **Métodos de pago:** tarjeta, Yape, Plin o transferencia.

## Pruebas rápidas

Con el servidor encendido, abre en el navegador:

- `http://127.0.0.1:8000/api/mesas` → debe mostrar las mesas en JSON
- `http://127.0.0.1:8000/api/platos` → debe mostrar los 20 platos
- `http://127.0.0.1:8000/api/test` → debe mostrar "api funcionando"

## Problemas frecuentes

- **`SQLSTATE[HY000] [2002]` o "Connection refused":** MySQL está apagado o `php artisan serve` no está corriendo. Enciéndelos y vuelve a intentar.
- **La base de datos no existe:** créala en phpMyAdmin con el mismo nombre que `DB_DATABASE` en el `.env` y repite `php artisan migrate --seed`.
- **La página de React muestra "API no disponible, usando datos locales":** el backend está apagado. Corre `php artisan serve` y recarga la página.
- **Error de CORS en el navegador:** el front debe abrirse en `localhost:5173`, `5174` o `5175`, que son los orígenes que permite `config/cors.php`.

- **`Your lock file does not contain a compatible set of packages` al correr `composer install`:** el `composer.lock` es más viejo que tu versión de PHP. Corre `composer update nette/schema nette/utils` y vuelve a probar.
- **Falta la carpeta `vendor`:** no se ha corrido `composer install`; el ZIP de GitHub no la incluye.

## Limitaciones conocidas

- La API **no tiene autenticación**, por eso está pensada para usarse solo en local.
- Los horarios y ajustes del restaurante se guardan en el navegador del front, no en la base de datos.
- Si se agrega un turno nuevo desde el panel de administración, también hay que sumarlo a `TURNOS_PERMITIDOS` en `ReservaController`.

## Enlaces

- Repositorio: https://github.com/Sandox0/proyecto-final-ambar
- Diseño en Figma: https://www.figma.com/design/Y7S8eOYfa9fWAogjwI4bPl/ambar-restaurante
