# 🧪 Guía de Pruebas Técnicas - Rimac Appointment API

## 🎯 Tests Recomendados para Reclutadores

### ✅ Test Suite Básico (15 minutos)

#### 1. Test de Conectividad
```bash
# Verificar que la API está activa
curl -X GET "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments/test" 
# Debería retornar: 200 OK con data.appointments = []
```

#### 2. Test de Creación de Citas - Perú
```powershell
$body = @{
    appointmentId = "recruiter-test-pe-$(Get-Date -Format 'HHmmss')"
    insuredId = "REC01"
    scheduleId = 1001
    countryISO = "PE"
} | ConvertTo-Json

$response = Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"
Write-Host "Status: $($response.StatusCode)" 
Write-Host "Response: $($response.Content)"
```

#### 3. Test de Creación de Citas - Chile
```powershell
$body = @{
    appointmentId = "recruiter-test-cl-$(Get-Date -Format 'HHmmss')"
    insuredId = "REC02"
    scheduleId = 2001
    countryISO = "CL"
} | ConvertTo-Json

Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"
```

#### 4. Test de Consulta
```powershell
# Esperar procesamiento asíncrono
Start-Sleep -Seconds 20

# Consultar citas de PE
Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments/REC01" -Method GET

# Consultar citas de CL  
Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments/REC02" -Method GET
```

---

### 🔬 Test Suite Avanzado (30 minutos)

#### 1. Validación de Errores
```powershell
# Test 1: País inválido
$badCountry = @{
    appointmentId = "error-test-1"
    insuredId = "ERR01"
    scheduleId = 1001
    countryISO = "XX"
} | ConvertTo-Json

try {
    Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $badCountry -ContentType "application/json"
} catch {
    Write-Host "✅ Error esperado para país inválido: $($_.Exception.Message)"
}

# Test 2: Datos faltantes
$incomplete = @{
    appointmentId = "error-test-2"
    insuredId = "ERR02"
    # Falta scheduleId y countryISO
} | ConvertTo-Json

try {
    Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $incomplete -ContentType "application/json"
} catch {
    Write-Host "✅ Error esperado para datos incompletos: $($_.Exception.Message)"
}
```

#### 2. Test de Carga Básica
```powershell
# Crear múltiples citas para el mismo usuario
for ($i = 1; $i -le 5; $i++) {
    $body = @{
        appointmentId = "load-test-$i-$(Get-Date -Format 'HHmmss')"
        insuredId = "LOAD01"
        scheduleId = (1000 + $i)
        countryISO = "PE"
    } | ConvertTo-Json
    
    $response = Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"
    Write-Host "Cita $i creada: Status $($response.StatusCode)"
    Start-Sleep -Seconds 2
}

# Verificar que se guardaron todas
Start-Sleep -Seconds 30
$allAppointments = Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments/LOAD01" -Method GET
Write-Host "Total de citas encontradas: $($allAppointments.Content)"
```

#### 3. Test de Países Simultáneos
```powershell
# Crear citas simultáneas para ambos países
$jobs = @()

$jobs += Start-Job -ScriptBlock {
    $body = @{
        appointmentId = "concurrent-pe-$(Get-Date -Format 'HHmmss')"
        insuredId = "CONC01"
        scheduleId = 3001
        countryISO = "PE"
    } | ConvertTo-Json
    
    Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"
}

$jobs += Start-Job -ScriptBlock {
    $body = @{
        appointmentId = "concurrent-cl-$(Get-Date -Format 'HHmmss')"
        insuredId = "CONC02"
        scheduleId = 3002
        countryISO = "CL"
    } | ConvertTo-Json
    
    Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"
}

# Esperar resultados
$jobs | Wait-Job | Receive-Job
$jobs | Remove-Job

Write-Host "✅ Prueba de concurrencia completada"
```

---

### 📊 Test de Performance

#### Medición de Latencia
```powershell
$times = @()

for ($i = 1; $i -le 10; $i++) {
    $startTime = Get-Date
    
    $body = @{
        appointmentId = "perf-test-$i-$(Get-Date -Format 'HHmmss')"
        insuredId = "PERF01"
        scheduleId = (4000 + $i)
        countryISO = "PE"
    } | ConvertTo-Json
    
    Invoke-WebRequest -Uri "https://srzn4rm3gf.execute-api.us-east-1.amazonaws.com/prod/appointments" -Method POST -Body $body -ContentType "application/json"
    
    $endTime = Get-Date
    $elapsed = ($endTime - $startTime).TotalMilliseconds
    $times += $elapsed
    
    Write-Host "Request $i: $elapsed ms"
}

$avgTime = ($times | Measure-Object -Average).Average
Write-Host "⏱️ Tiempo promedio: $avgTime ms"
Write-Host "⏱️ Tiempo máximo: $(($times | Measure-Object -Maximum).Maximum) ms"
Write-Host "⏱️ Tiempo mínimo: $(($times | Measure-Object -Minimum).Minimum) ms"
```

---

### 🔍 Checklist de Evaluación Técnica

#### Arquitectura y Diseño ✅
- [ ] API RESTful bien diseñada
- [ ] Respuestas HTTP apropiadas (201, 200, 400, etc.)
- [ ] Separación de responsabilidades por país
- [ ] Procesamiento asíncrono implementado
- [ ] Manejo de errores robusto

#### Calidad del Código ✅
- [ ] TypeScript con tipado fuerte
- [ ] Clean Architecture implementada
- [ ] Principios SOLID aplicados
- [ ] Separación clara de capas (Domain, Application, Infrastructure)
- [ ] Dependency Injection utilizada

#### Infraestructura y DevOps ✅
- [ ] Infrastructure as Code (Serverless Framework)
- [ ] Ambientes separados (dev/prod)
- [ ] Configuración dinámica por ambiente
- [ ] VPC y seguridad implementada
- [ ] Base de datos relacionales (MySQL RDS)

#### Escalabilidad ✅
- [ ] Arquitectura serverless auto-escalable
- [ ] Event-driven architecture (SNS/SQS)
- [ ] Separación de bases de datos por país
- [ ] Tolerancia a fallos con reintentos

#### Monitoreo y Observabilidad ✅
- [ ] Logs estructurados en CloudWatch
- [ ] Trazabilidad de requests
- [ ] Métricas de performance
- [ ] Manejo de errores y debugging

---

### 🏆 Puntos Destacados para Reclutadores

1. **Complejidad Técnica**: Sistema distribuido completo con microservicios
2. **Escalabilidad**: Arquitectura serverless que maneja cualquier carga
3. **Separación Multi-País**: Lógica de negocio específica por región
4. **Event-Driven**: Procesamiento asíncrono y resiliente
5. **Clean Code**: Arquitectura limpia y principios de diseño sólidos
6. **Production-Ready**: Configuraciones específicas para producción
7. **Documentación**: APIs bien documentadas con ejemplos

---

### 📞 Sugerencias de Preguntas Técnicas

1. **Arquitectura**: "¿Por qué elegiste event-driven architecture?"
2. **Escalabilidad**: "¿Cómo manejarías 10,000 requests simultáneos?"
3. **Persistencia**: "¿Por qué bases de datos separadas por país?"
4. **Monitoreo**: "¿Cómo debugearías un fallo en producción?"
5. **Seguridad**: "¿Qué medidas implementaste para proteger los datos?"
6. **Performance**: "¿Cómo optimizarías la latencia aún más?"

---

**Tiempo estimado de evaluación**: 45-60 minutos para pruebas completas  
**Nivel técnico demostrado**: Senior/Lead Backend Developer  
**Stack tecnológico**: AWS, TypeScript, Serverless, MySQL, Event-Driven Architecture