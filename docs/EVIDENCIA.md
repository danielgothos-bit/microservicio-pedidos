# Evidencia de funcionamiento — Microservicio de Pedidos

Pruebas ejecutadas localmente con `curl` contra el servicio corriendo en
`http://localhost:3000`, una petición exitosa (y casos de error relevantes)
por cada endpoint. Fecha de ejecución: 2026-08-20.

## 1. `GET /` — información del servicio

```
$ curl -X GET http://localhost:3000/
```

```json
{"servicio":"Microservicio de Pedidos (Orders)","version":"1.0.0","endpoints":["POST /pedidos","GET /pedidos/:id","GET /pedidos?usuario_id=X","PATCH /pedidos/:id/estado","GET /health"]}
```

## 2. `GET /health` — chequeo de disponibilidad

```
$ curl -X GET http://localhost:3000/health
```

```json
{"status":"ok","servicio":"microservicio-pedidos"}
```

## 3. `POST /pedidos` — crear pedido (201 Created)

```
$ curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{
        "usuario_id": 1,
        "items": [
          {"producto_id": 101, "cantidad": 2, "precio_unitario": 25000},
          {"producto_id": 202, "cantidad": 1, "precio_unitario": 15000}
        ]
      }'
```

`HTTP 201`
```json
{"id":1,"usuario_id":1,"estado":"pendiente","total":65000,"fecha":"2026-08-20 02:43:39","items":[{"producto_id":101,"cantidad":2,"precio_unitario":25000},{"producto_id":202,"cantidad":1,"precio_unitario":15000}]}
```

### 3.1 Error de validación — `usuario_id` faltante (400 Bad Request)

```
$ curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{"items":[{"producto_id":1,"cantidad":1,"precio_unitario":10}]}'
```

`HTTP 400`
```json
{"error":"Error de validación en el cuerpo de la petición","detalles":["usuario_id es obligatorio"]}
```

### 3.2 Error de validación — `items` vacío (400 Bad Request)

```
$ curl -X POST http://localhost:3000/pedidos \
  -H "Content-Type: application/json" \
  -d '{"usuario_id":1,"items":[]}'
```

`HTTP 400`
```json
{"error":"Error de validación en el cuerpo de la petición","detalles":["items debe contener al menos un elemento"]}
```

## 4. `GET /pedidos/:id` — obtener pedido por id (200 OK)

```
$ curl -X GET http://localhost:3000/pedidos/1
```

`HTTP 200`
```json
{"id":1,"usuario_id":1,"estado":"pendiente","total":65000,"fecha":"2026-08-20 02:43:39","items":[{"producto_id":101,"cantidad":2,"precio_unitario":25000},{"producto_id":202,"cantidad":1,"precio_unitario":15000}]}
```

### 4.1 Pedido inexistente (404 Not Found)

```
$ curl -X GET http://localhost:3000/pedidos/999
```

`HTTP 404`
```json
{"error":"No se encontró el pedido con id 999"}
```

### 4.2 Id inválido (400 Bad Request)

```
$ curl -X GET http://localhost:3000/pedidos/abc
```

`HTTP 400`
```json
{"error":"El id 'abc' no es válido, debe ser un número entero positivo"}
```

## 5. `GET /pedidos?usuario_id=X` — listar pedidos de un usuario (200 OK)

```
$ curl -X GET "http://localhost:3000/pedidos?usuario_id=1"
```

`HTTP 200`
```json
[{"id":2,"usuario_id":1,"estado":"pendiente","total":15000,"fecha":"2026-08-20 02:43:50","items":[{"producto_id":303,"cantidad":3,"precio_unitario":5000}]},{"id":1,"usuario_id":1,"estado":"pendiente","total":65000,"fecha":"2026-08-20 02:43:39","items":[{"producto_id":101,"cantidad":2,"precio_unitario":25000},{"producto_id":202,"cantidad":1,"precio_unitario":15000}]}]
```

## 6. `PATCH /pedidos/:id/estado` — actualizar estado (200 OK)

```
$ curl -X PATCH http://localhost:3000/pedidos/1/estado \
  -H "Content-Type: application/json" \
  -d '{"estado":"confirmado"}'
```

`HTTP 200`
```json
{"id":1,"usuario_id":1,"estado":"confirmado","total":65000,"fecha":"2026-08-20 02:43:39","items":[{"producto_id":101,"cantidad":2,"precio_unitario":25000},{"producto_id":202,"cantidad":1,"precio_unitario":15000}]}
```

### 6.1 Transición de estado inválida (409 Conflict)

```
$ curl -X PATCH http://localhost:3000/pedidos/1/estado \
  -H "Content-Type: application/json" \
  -d '{"estado":"entregado"}'
```

`HTTP 409` (el pedido está en `confirmado`, no puede saltar directo a `entregado`)
```json
{"error":"No se puede pasar de 'confirmado' a 'entregado'. Transiciones válidas desde 'confirmado': enviado, cancelado"}
```

### 6.2 Estado no reconocido (400 Bad Request)

```
$ curl -X PATCH http://localhost:3000/pedidos/1/estado \
  -H "Content-Type: application/json" \
  -d '{"estado":"volando"}'
```

`HTTP 400`
```json
{"error":"Estado inválido: 'volando'. Estados permitidos: pendiente, confirmado, enviado, entregado, cancelado"}
```

## Registro del servidor durante las pruebas (morgan)

```
Microservicio de Pedidos escuchando en el puerto 3000
GET / 200 2.150 ms - 185
GET /health 200 0.489 ms - 50
POST /pedidos 201 1.371 ms - 212
POST /pedidos 201 0.807 ms - 154
POST /pedidos 201 0.534 ms - 155
GET /pedidos/1 200 0.785 ms - 212
GET /pedidos?usuario_id=1 200 0.484 ms - 369
PATCH /pedidos/1/estado 200 0.964 ms - 213
GET /pedidos/999 404 0.669 ms - 48
POST /pedidos 400 0.305 ms - 102
POST /pedidos 400 0.266 ms - 117
PATCH /pedidos/1/estado 409 0.534 ms - 121
PATCH /pedidos/1/estado 400 0.517 ms - 113
GET /pedidos/abc 400 0.236 ms - 74
```

## Colección de Postman

También se incluye la colección exportada `docs/postman_collection.json`,
lista para importar en Postman o Insomnia, con un request de ejemplo por
cada endpoint del servicio.
