# 🏥 API de Agendamiento de Citas Médicas - Rimac Seguros

## 📋 Información General

**Sistema**: Backend de agendamiento de citas médicas para asegurados de Rimac  
**Ambiente**: Producción  
**Tecnologías**: AWS Serverless (Lambda, API Gateway, RDS MySQL, SNS/SQS, EventBridge)  
**Arquitectura**: Event-driven microservices con separación por países  

---

## 🌐 Endpoints de Producción

**Base URL**: `https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod`

### 1. Crear Cita Médica
**POST** `/appointments`

**Descripción**: Crea una nueva cita médica y la procesa de forma asíncrona según el país del asegurado.

**Headers**:
```
Content-Type: application/json
```

**Body**:
```json
{
  "appointmentId": "unique-appointment-id",
  "insuredId": "12345",
  "scheduleId": 1001,
  "countryISO": "PE"
}
```

**Campos**:
- `appointmentId` (string): ID único de la cita
- `insuredId` (string): ID del asegurado (máx. 5 caracteres)
- `scheduleId` (number): ID del horario/médico
- `countryISO` (string): Código de país ("PE" para Perú, "CL" para Chile)

**Respuesta Exitosa (201)**:
```json
{
  "success": true,
  "message": "Appointment scheduled successfully. Processing is in progress.",
  "data": {
    "appointmentId": "generated-uuid",
    "insuredId": "12345",
    "scheduleId": 1001,
    "countryISO": "PE",
    "status": "CONFIRMED",
    "timestamp": "2025-09-03T20:57:15.234Z"
  }
}
```

### 2. Consultar Citas por Asegurado
**GET** `/appointments/{insuredId}`

**Descripción**: Obtiene todas las citas médicas de un asegurado específico.

**Parámetros**:
- `insuredId` (path): ID del asegurado

**Respuesta Exitosa (200)**:
```json
{
  "success": true,
  "message": "Appointments retrieved successfully",
  "data": {
    "insuredId": "12345",
    "appointments": [
      {
        "appointmentId": "4715d5c2-a1db-4112-9943-ecf88aa5495e",
        "insuredId": "12345",
        "scheduleId": 1001,
        "countryISO": "PE",
        "status": "CONFIRMED",
        "createdAt": "2025-09-03T20:57:15.234Z"
      }
    ]
  }
}
```

---

## 🧪 Ejemplos de Pruebas

### PowerShell (Windows)
```powershell
# Crear cita para Perú
$body = @{
    appointmentId = "test-pe-001"
    insuredId = "12345"
    scheduleId = 1001
    countryISO = "PE"
} | ConvertTo-Json

Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"

# Crear cita para Chile
$body = @{
    appointmentId = "test-cl-001"
    insuredId = "67890"
    scheduleId = 2001
    countryISO = "CL"
} | ConvertTo-Json

Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"

# Consultar citas
Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments/12345" -Method GET
```

### cURL (Linux/Mac)
```bash
# Crear cita para Perú
curl -X POST "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" \
  -H "Content-Type: application/json" \
  -d '{
    "appointmentId": "test-pe-001",
    "insuredId": "12345",
    "scheduleId": 1001,
    "countryISO": "PE"
  }'

# Consultar citas
curl -X GET "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments/12345"
```

### Postman
```
POST https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments
Content-Type: application/json

{
  "appointmentId": "postman-test-001",
  "insuredId": "99999",
  "scheduleId": 5001,
  "countryISO": "PE"
}
```

---

## ⚡ Características Técnicas

### 🏗️ Arquitectura
- **Event-Driven**: Procesamiento asíncrono con SNS/SQS
- **Multi-País**: Bases de datos separadas para PE y CL
- **Serverless**: Auto-escalable sin gestión de servidores
- **High Availability**: RDS MultiAZ en producción

### 🔒 Seguridad
- **VPC Privada**: Base de datos en subnets privadas
- **CORS Habilitado**: Para integración frontend
- **Credenciales Seguras**: Passwords diferentes por ambiente

### 📊 Persistencia
- **MySQL RDS**: Bases de datos relacionales para PE y CL
- **DynamoDB**: Cache de citas para consultas rápidas
- **Backup**: Retención de 7 días automática

### 🚀 Performance
- **Tiempo de respuesta**: < 300ms promedio
- **Capacidad**: Auto-escalable según demanda
- **Tolerancia a fallos**: Reintentos automáticos y DLQ

---

## 🎯 Casos de Uso para Pruebas

### Caso 1: Flujo Normal Perú
1. Crear cita con `countryISO: "PE"`
2. Verificar respuesta 201
3. Esperar 10-15 segundos (procesamiento asíncrono)
4. Consultar citas del asegurado
5. Verificar que aparece la cita guardada

### Caso 2: Flujo Normal Chile
1. Crear cita con `countryISO: "CL"`
2. Verificar respuesta 201
3. Consultar citas del asegurado
4. Verificar persistencia en base de datos CL

### Caso 3: Validaciones
- **ID duplicado**: Intentar crear cita con mismo `appointmentId`
- **País inválido**: Usar `countryISO: "XX"`
- **Datos faltantes**: Enviar request sin campos requeridos

### Caso 4: Múltiples Citas
1. Crear varias citas para el mismo asegurado
2. Verificar que el GET retorna todas las citas
3. Probar con diferentes países

---

## 📈 Monitoreo

- **CloudWatch Logs**: Disponibles para debugging
- **Métricas**: Latencia, errores, throughput
- **Alertas**: Configuradas para fallos críticos

---

## 👨‍💻 Información del Desarrollador

**Desarrollado por**: Equipo Backend Rimac  
**Fecha**: Septiembre 2025  
**Versión**: 1.0.0  

**Contacto para soporte técnico**: [Incluir información de contacto]

---

## ⚠️ Notas Importantes

1. **Procesamiento Asíncrono**: Las citas se procesan en segundo plano después de la respuesta 201
2. **Separación por País**: Cada país tiene su propia base de datos y procesamiento
3. **IDs Únicos**: Asegurar que `appointmentId` sea único globalmente
4. **Códigos de País**: Solo "PE" y "CL" son válidos actualmente
5. **Rate Limiting**: AWS API Gateway maneja automaticamente el throttling