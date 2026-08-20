#!/usr/bin/env bash
# Script manual de humo: golpea cada endpoint del microservicio de Pedidos.
# Requiere que el servidor esté corriendo (npm start / npm run dev).
set -e

BASE_URL="${BASE_URL:-http://localhost:3000}"

echo "== GET / =="
curl -s "$BASE_URL/" | jq . || true
echo

echo "== GET /health =="
curl -s "$BASE_URL/health" | jq . || true
echo

echo "== POST /pedidos =="
curl -s -X POST "$BASE_URL/pedidos" \
  -H "Content-Type: application/json" \
  -d '{"usuario_id":1,"items":[{"producto_id":101,"cantidad":2,"precio_unitario":25000}]}' | jq . || true
echo

echo "== GET /pedidos?usuario_id=1 =="
curl -s "$BASE_URL/pedidos?usuario_id=1" | jq . || true
echo

echo "== PATCH /pedidos/1/estado =="
curl -s -X PATCH "$BASE_URL/pedidos/1/estado" \
  -H "Content-Type: application/json" \
  -d '{"estado":"confirmado"}' | jq . || true
echo
