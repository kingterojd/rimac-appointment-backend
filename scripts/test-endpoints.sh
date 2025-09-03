#!/bin/bash

# Configuración
API_URL=${1:-"https://your-api-gateway-url"}
STAGE=${2:-"dev"}

echo "🧪 Testing Rimac Appointment Backend Endpoints"
echo "API URL: $API_URL"
echo "Stage: $STAGE"
echo ""

# Test 1: Crear cita para Perú
echo "📝 Test 1: Creating appointment for Peru..."
RESPONSE1=$(curl -s -X POST $API_URL/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE"
  }')

echo "Response: $RESPONSE1"
echo ""

# Test 2: Crear cita para Chile
echo "📝 Test 2: Creating appointment for Chile..."
RESPONSE2=$(curl -s -X POST $API_URL/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "98765",
    "scheduleId": 200,
    "countryISO": "CL"
  }')

echo "Response: $RESPONSE2"
echo ""

# Test 3: Consultar citas del asegurado de Perú
echo "📋 Test 3: Getting appointments for Peru insured..."
RESPONSE3=$(curl -s -X GET $API_URL/appointments/12345)

echo "Response: $RESPONSE3"
echo ""

# Test 4: Consultar citas del asegurado de Chile
echo "📋 Test 4: Getting appointments for Chile insured..."
RESPONSE4=$(curl -s -X GET $API_URL/appointments/98765)

echo "Response: $RESPONSE4"
echo ""

# Test 5: Error - Datos inválidos
echo "❌ Test 5: Testing validation errors..."
RESPONSE5=$(curl -s -X POST $API_URL/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "INVALID",
    "scheduleId": 0,
    "countryISO": "INVALID"
  }')

echo "Response: $RESPONSE5"
echo ""

# Test 6: Error - Asegurado no encontrado
echo "❌ Test 6: Testing non-existent insured..."
RESPONSE6=$(curl -s -X GET $API_URL/appointments/99999)

echo "Response: $RESPONSE6"
echo ""

echo "✅ All endpoint tests completed!"