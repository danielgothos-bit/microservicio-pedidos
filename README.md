# Microservicio de Pedidos (Orders)

Microservicio backend independiente encargado de registrar y gestionar el
ciclo de vida de los pedidos dentro de una arquitectura de microservicios.
Expone una API REST propia, define su propio modelo de datos y persiste la
información en una base de datos SQLite exclusiva del servicio, sin
depender de que otros microservicios del sistema estén activos.

## Tabla de contenido

- [Descripción del servicio](#descripción-del-servicio)
- [Diagrama de arquitectura](#diagrama-de-arquitectura)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Modelo de datos](#modelo-de-datos)
- [Endpoints de la API](#endpoints-de-la-api)
- [Códigos de estado HTTP](#códigos-de-estado-http)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Evidencia de funcionamiento](#evidencia-de-funcionamiento)
- [Despliegue en Render](#despliegue-en-render)

## Descripción del servicio

El **Servicio de Pedidos** es responsable únicamente del dominio de
pedidos (principio de responsabilidad única). Permite:

- Registrar un nuevo pedido con sus productos (ítems), calculando el total
  automáticamente.
- Consultar un pedido específico por su id.
- Listar los pedidos de un usuario (o todos los pedidos si no se filtra).
- Actualizar el estado de un pedido siguiendo un flujo de transición
  controlado (`pendiente → confirmado → enviado → entregado`, con la
  posibilidad de `cancelado` desde `pendiente` o `confirmado`).

El servicio se comunica con el resto del sistema exclusivamente a través de
su API REST (comunicación desacoplada), puede desplegarse de forma
independiente y mantiene su propia base de datos, sin compartir tablas ni
esquemas con otros microservicios.

## Diagrama de arquitectura

![Arquitectura del Microservicio de Pedidos](docs/architecture.png)

El diagrama (también disponible en formato vectorial en
[`docs/architecture.svg`](docs/architecture.svg)) muestra:

- Las **3 capas internas** del servicio: API/Controladores, Lógica de
  Negocio y Acceso a Datos.
- La **base de datos propia** (SQLite) y las tablas que administra.
- Los **endpoints principales** expuestos hacia el exterior.
- La **integración conceptual** con otros microservicios del sistema
  (Usuarios, Productos/Inventario, Pagos, Notificaciones) — esta
  integración no está implementada en código, es solo representativa del
  punto de conexión dentro de la arquitectura general.

## Tecnologías utilizadas

| Categoría          | Tecnología                                   |
|---------------------|-----------------------------------------------|
| Lenguaje / Runtime  | Node.js (v22.5+)                               |
| Framework HTTP      | Express 4                                      |
| Base de datos       | SQLite (módulo nativo `node:sqlite`, sin dependencias que compilar) |
| Middlewares         | `cors`, `morgan`, validación propia            |
| Variables de entorno| `dotenv`                                       |
| Control de versiones| Git / GitHub                                   |
| Despliegue sugerido | Render (Web Service)                           |

## Modelo de datos

El pedido se persiste en dos tablas relacionadas (normalización de los
ítems del pedido):

```
pedidos
  id               INTEGER  PK autoincremental
  usuario_id       INTEGER  obligatorio
  estado           TEXT     pendiente | confirmado | enviado | entregado | cancelado
  total            REAL     calculado a partir de los items
  fecha            TEXT     fecha de creación (ISO, generada por la BD)

pedido_items
  id               INTEGER  PK autoincremental
  pedido_id        INTEGER  FK -> pedidos.id
  producto_id      INTEGER  obligatorio
  cantidad         INTEGER  obligatorio, > 0
  precio_unitario  REAL     obligatorio, > 0
```

La representación JSON que consume/devuelve la API sigue el modelo de la
ficha técnica:

```json
{
  "id": 1,
  "usuario_id": 1,
  "items": [
    { "producto_id": 101, "cantidad": 2, "precio_unitario": 25000 }
  ],
  "estado": "pendiente",
  "total": 50000,
  "fecha": "2026-08-20 02:43:39"
}
```

## Endpoints de la API

Base URL local: `http://localhost:3000`

### `POST /pedidos` — crear un pedido

Crea un pedido en estado `pendiente` y calcula el `total` a partir de los
`items` enviados.

**Request**

```http
POST /pedidos
Content-Type: application/json

{
  "usuario_id": 1,
  "items": [
    { "producto_id": 101, "cantidad": 2, "precio_unitario": 25000 },
    { "producto_id": 202, "cantidad": 1, "precio_unitario": 15000 }
  ]
}
```

**Response `201 Created`**

```json
{
  "id": 1,
  "usuario_id": 1,
  "estado": "pendiente",
  "total": 65000,
  "fecha": "2026-08-20 02:43:39",
  "items": [
    { "producto_id": 101, "cantidad": 2, "precio_unitario": 25000 },
    { "producto_id": 202, "cantidad": 1, "precio_unitario": 15000 }
  ]
}
```

**Errores posibles**: `400 Bad Request` si `usuario_id` o `items` faltan,
`items` está vacío, o algún ítem tiene tipos de dato inválidos.

```json
{
  "error": "Error de validación en el cuerpo de la petición",
  "detalles": ["usuario_id es obligatorio"]
}
```

### `GET /pedidos/{id}` — obtener un pedido por id

**Request**

```http
GET /pedidos/1
```

**Response `200 OK`**

```json
{
  "id": 1,
  "usuario_id": 1,
  "estado": "pendiente",
  "total": 65000,
  "fecha": "2026-08-20 02:43:39",
  "items": [
    { "producto_id": 101, "cantidad": 2, "precio_unitario": 25000 },
    { "producto_id": 202, "cantidad": 1, "precio_unitario": 15000 }
  ]
}
```

**Errores posibles**: `404 Not Found` si el pedido no existe, `400 Bad
Request` si `id` no es un entero válido.

### `GET /pedidos?usuario_id=X` — listar pedidos de un usuario

Si se omite `usuario_id`, se listan todos los pedidos registrados.

**Request**

```http
GET /pedidos?usuario_id=1
```

**Response `200 OK`**

```json
[
  {
    "id": 2,
    "usuario_id": 1,
    "estado": "pendiente",
    "total": 15000,
    "fecha": "2026-08-20 02:43:50",
    "items": [{ "producto_id": 303, "cantidad": 3, "precio_unitario": 5000 }]
  },
  {
    "id": 1,
    "usuario_id": 1,
    "estado": "pendiente",
    "total": 65000,
    "fecha": "2026-08-20 02:43:39",
    "items": [
      { "producto_id": 101, "cantidad": 2, "precio_unitario": 25000 },
      { "producto_id": 202, "cantidad": 1, "precio_unitario": 15000 }
    ]
  }
]
```

### `PATCH /pedidos/{id}/estado` — actualizar el estado de un pedido

Transiciones válidas: `pendiente → confirmado | cancelado`,
`confirmado → enviado | cancelado`, `enviado → entregado`. Cualquier otra
transición se rechaza con `409 Conflict`.

**Request**

```http
PATCH /pedidos/1/estado
Content-Type: application/json

{ "estado": "confirmado" }
```

**Response `200 OK`**

```json
{
  "id": 1,
  "usuario_id": 1,
  "estado": "confirmado",
  "total": 65000,
  "fecha": "2026-08-20 02:43:39",
  "items": [
    { "producto_id": 101, "cantidad": 2, "precio_unitario": 25000 },
    { "producto_id": 202, "cantidad": 1, "precio_unitario": 15000 }
  ]
}
```

**Errores posibles**:
- `400 Bad Request` — el campo `estado` falta o no es un valor reconocido.
- `404 Not Found` — el pedido no existe.
- `409 Conflict` — la transición de estado solicitada no es válida desde
  el estado actual (por ejemplo, pasar de `confirmado` directo a
  `entregado`).

```json
{
  "error": "No se puede pasar de 'confirmado' a 'entregado'. Transiciones válidas desde 'confirmado': enviado, cancelado"
}
```

### `GET /health` — verificación de disponibilidad

Endpoint auxiliar usado para *health checks* (por ejemplo por Render).

```json
{ "status": "ok", "servicio": "microservicio-pedidos" }
```

## Códigos de estado HTTP

| Código | Cuándo se usa                                                        |
|--------|------------------------------------------------------------------------|
| 200    | Consulta o actualización exitosa                                       |
| 201    | Pedido creado exitosamente                                             |
| 400    | Error de validación de entrada (tipos de dato, campos obligatorios)    |
| 404    | Pedido no encontrado / ruta no encontrada                              |
| 409    | Conflicto de reglas de negocio (transición de estado inválida, etc.)   |
| 500    | Error interno no controlado                                            |

## Instalación y ejecución local

Requisitos: Node.js 22.5 o superior (incluye el módulo nativo `node:sqlite`) y npm.

```bash
# 1. Clonar el repositorio
git clone https://github.com/<tu-usuario>/microservicio-pedidos.git
cd microservicio-pedidos

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Ejecutar en modo desarrollo (con recarga automática)
npm run dev

# 4b. O ejecutar en modo producción
npm start
```

El servicio quedará disponible en `http://localhost:3000`. La base de
datos SQLite se crea automáticamente (junto con sus tablas) la primera vez
que se levanta el servidor, en la ruta indicada por `DB_PATH` (por defecto
`./database/pedidos.db`).

### Probar la API rápidamente

```bash
curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{"usuario_id":1,"items":[{"producto_id":101,"cantidad":2,"precio_unitario":25000}]}'
```

También se incluye una colección lista para importar en Postman/Insomnia:
[`docs/postman_collection.json`](docs/postman_collection.json).

## Estructura del proyecto

```
microservicio-pedidos/
├── src/
│   ├── config/
│   │   └── db.js                  # Conexión SQLite, creación de esquema
│   ├── controllers/
│   │   └── pedidos.controller.js  # Capa de API: recibe req/res
│   ├── middlewares/
│   │   ├── validate.js            # Validaciones de entrada
│   │   └── errorHandler.js        # Manejo centralizado de errores
│   ├── models/
│   │   └── pedido.model.js        # Capa de acceso a datos (SQL)
│   ├── routes/
│   │   ├── pedidos.routes.js      # Definición de rutas /pedidos
│   │   └── health.routes.js
│   ├── services/
│   │   └── pedidos.service.js     # Capa de lógica de negocio
│   ├── utils/
│   │   └── ApiError.js
│   └── app.js                     # Configuración de la app Express
├── docs/
│   ├── architecture.svg / .png    # Diagrama de arquitectura
│   ├── postman_collection.json    # Colección de pruebas
│   └── EVIDENCIA.md               # Evidencia de funcionamiento
├── database/                      # Archivo SQLite (ignorado por git)
├── server.js                      # Punto de entrada
├── package.json
├── .env.example
└── .gitignore
```

## Evidencia de funcionamiento

En [`docs/EVIDENCIA.md`](docs/EVIDENCIA.md) se documentan peticiones
reales (con `curl`) y sus respuestas para cada endpoint, incluyendo casos
exitosos (`200`/`201`) y casos de error (`400`, `404`, `409`). También se
incluye la colección de Postman exportada en
[`docs/postman_collection.json`](docs/postman_collection.json).

## Despliegue en Render

1. Sube este proyecto a un repositorio de GitHub (ver instrucciones
   entregadas junto con el .zip).
2. En [render.com](https://render.com), crea un **New Web Service** y
   conéctalo a tu repositorio de GitHub.
3. Configuración sugerida:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
   - Variable de entorno opcional `DB_PATH=./database/pedidos.db`
     (Render asigna `PORT` automáticamente, el servicio ya lo respeta).
4. Ten en cuenta que el disco de una instancia gratuita de Render **no es
   persistente entre despliegues**: los datos en SQLite se perderán si el
   servicio se reinicia o redespliega. Para un entorno productivo real se
   recomienda añadir un *disk* persistente de Render o migrar a una base
   de datos gestionada (PostgreSQL de Render, por ejemplo). Para efectos
   de esta actividad académica, SQLite es suficiente.

## Licencia

MIT
