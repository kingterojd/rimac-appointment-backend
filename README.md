# Rimac Appointment Backend

Sistema de agendamiento de citas médicas para asegurados de Rimac, implementado con arquitectura serverless en AWS.

## 📋 Descripción
Esta aplicación permite a los asegurados agendar citas médicas seleccionando centro médico, especialidad, médico y fecha/hora. El sistema funciona tanto para Perú como Chile, con procesamiento específico por país.

### Flujo del Sistema
- **Solicitud inicial:** El asegurado envía una solicitud `POST /appointments`
- **Persistencia:** La aplicación guarda la cita en DynamoDB con estado "pending"
- **Distribución:** Envía mensaje a SNS que distribuye a SQS según el país
- **Procesamiento:** Lambda específico del país procesa y guarda en RDS
- **Confirmación:** Envía confirmación via EventBridge
- **Completitud:** Lambda principal actualiza estado a "completed"

## 🏗️ Arquitectura
### Principios Aplicados
- ✅ Arquitectura Hexagonal: Separación clara entre dominio, aplicación e infraestructura
- ✅ Principios SOLID: Inversión de dependencias, responsabilidad única
- ✅ Clean Code: Código legible y mantenible
- ✅ Patrones de Diseño: Factory, Repository, Command

### Tecnologías
- **Runtime:** Node.js 18.x con TypeScript
- **Framework:** Serverless Framework
- **Servicios AWS:** Lambda, API Gateway, DynamoDB, SNS, SQS, EventBridge
- **Testing:** Jest
- **Documentación:** OpenAPI/Swagger

## 🚀 Instalación y Configuración
### Prerrequisitos
```bash
node >= 18.x
npm >= 9.x
```

### Instalación
```bash
# Clonar el repositorio
git clone <repository-url>
cd rimac-appointment-backend

# Instalar dependencias
npm install

# Instalar Serverless Framework globalmente (opcional)
npm install -g serverless
```

### Variables de Entorno
El sistema configura automáticamente las siguientes variables:
```bash
APPOINTMENTS_TABLE=rimac-appointment-backend-appointments-{stage}
SNS_TOPIC_ARN=arn:aws:sns:{region}:{account}:rimac-appointment-backend-appointments-{stage}
EVENTBRIDGE_BUS=rimac-appointment-backend-eventbus-{stage}
SQS_PE_URL=https://sqs.{region}.amazonaws.com/{account}/rimac-appointment-backend-appointments-pe-{stage}
SQS_CL_URL=https://sqs.{region}.amazonaws.com/{account}/rimac-appointment-backend-appointments-cl-{stage}
SQS_COMPLETION_URL=https://sqs.{region}.amazonaws.com/{account}/rimac-appointment-backend-completion-{stage}
```

## Configuración AWS

```bash
# Configurar credenciales AWS
aws configure
# O usar variables de entorno
export AWS_ACCESS_KEY_ID=your-access-key
export AWS_SECRET_ACCESS_KEY=your-secret-key
export AWS_DEFAULT_REGION=us-east-1
```

## 🛠️ Desarrollo

### Compilación
```bash
# Compilar TypeScript
npm run build

# Compilar en modo watch
npm run build:watch

# Verificar compilación sin generar archivos
npx tsc --noEmit
```

### Pruebas
```bash
# Ejecutar todas las pruebas
npm test

# Ejecutar pruebas en modo watch
npm run test:watch

# Generar reporte de cobertura
npm run test:coverage

# Ejecutar pruebas específicas
npm test -- --testPathPattern=Appointment
```

### Desarrollo Local
```bash
# Ejecutar offline (requiere serverless-offline)
npm run dev

# O usando serverless directamente
sls offline
```

## 🚀 Despliegue

### Despliegue en AWS
```bash
# Desplegar en desarrollo
npm run deploy:dev

# Desplegar en producción
npm run deploy:prod

# O usando serverless directamente
sls deploy --stage dev
sls deploy --stage prod
```

### Verificar Despliegue
```bash
# Listar funciones desplegadas
sls info --stage dev

# Ver logs
sls logs -f appointment --stage dev --tail
```

## 📚 API Reference

### Endpoints Disponibles

#### POST /appointments
Crea una nueva cita médica.

**Request Body:**
```json
{
  "insuredId": "12345",
  "scheduleId": 100,
  "countryISO": "PE"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Appointment scheduled successfully. Processing is in progress.",
  "data": {
    "appointmentId": "123e4567-e89b-12d3-a456-426614174000",
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE",
    "status": "pending",
    "createdAt": "2024-03-15T10:30:00.000Z"
  }
}
```

#### GET /appointments/{insuredId}
Obtiene todas las citas de un asegurado.

**Response:**
```json
{
  "success": true,
  "message": "Appointments retrieved successfully",
  "data": {
    "insuredId": "12345",
    "total": 2,
    "appointments": [
      {
        "appointmentId": "123e4567-e89b-12d3-a456-426614174000",
        "insuredId": "12345",
        "scheduleId": 100,
        "countryISO": "PE",
        "status": "completed",
        "createdAt": "2024-03-15T10:30:00.000Z",
        "completedAt": "2024-03-15T10:35:00.000Z"
      }
    ]
  }
}
```

### Códigos de Error
| Código | Descripción |
|--------|-------------------------------|
| 400    | Error de validación en la solicitud |
| 404    | Endpoint no encontrado |
| 500    | Error interno del servidor |

## 🧪 Testing

### Estructura de Pruebas
```
tests/
├── unit/
│   ├── domain/
│   │   ├── entities/
│   │   └── services/
│   ├── application/
│   │   ├── use-cases/
│   │   └── validators/
│   └── infrastructure/
└── setup.ts
```

### Cobertura de Pruebas
Las pruebas cubren:
- ✅ Entidades del dominio y validaciones
- ✅ Servicios del dominio
- ✅ Casos de uso de aplicación
- ✅ Validadores
- ✅ Mocks de servicios AWS

### Ejecutar Pruebas Específicas
```bash
# Pruebas de entidades
npm test -- tests/unit/domain/entities

# Pruebas de casos de uso
npm test -- tests/unit/application/use-cases

# Pruebas de validadores
npm test -- tests/unit/application/validators
```

## 📖 Documentación API
La documentación completa de la API está disponible en OpenAPI/Swagger:
- **Archivo:** `docs/swagger.yaml`
- **Visualización:** Importar en Swagger Editor

### Ejemplos de Uso

#### Crear Cita - Perú
```bash
curl -X POST https://api-url/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE"
  }'
```

#### Crear Cita - Chile
```bash
curl -X POST https://api-url/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "98765",
    "scheduleId": 200,
    "countryISO": "CL"
  }'
```

#### Consultar Citas
```bash
curl -X GET https://api-url/appointments/12345
```

## 🏛️ Arquitectura del Proyecto

### Estructura de Directorios
```
src/
├── domain/                 # Lógica de negocio pura
│   ├── entities/          # Entidades del dominio
│   ├── repositories/      # Interfaces de repositorios
│   └── services/          # Servicios del dominio
├── application/           # Lógica de aplicación
│   ├── use-cases/        # Casos de uso
│   ├── dto/              # Data Transfer Objects
│   ├── factories/        # Factories para inyección
│   └── validators/       # Validadores de entrada
├── infrastructure/       # Implementaciones técnicas
│   ├── repositories/     # Implementaciones de repositorios
│   ├── messaging/        # Servicios de mensajería
│   └── database/         # Configuraciones de BD
└── handlers/             # Controllers/Handlers de Lambda
```

### Patrones Implementados

#### 1. Repository Pattern
```typescript
// Interface (Domain)
export interface IAppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findByInsuredId(insuredId: string): Promise<Appointment[]>;
}

// Implementation (Infrastructure)
export class DynamoDBAppointmentRepository implements IAppointmentRepository {
  // Implementación específica para DynamoDB
}
```

#### 2. Factory Pattern
```typescript
export class UseCaseFactory {
  static createCreateAppointmentUseCase(): CreateAppointmentUseCase {
    return new CreateAppointmentUseCase(
      new DynamoDBAppointmentRepository(),
      new AWSMessagePublisher(),
      new AppointmentDomainService(),
      new MessageMappingService()
    );
  }
}
```

#### 3. Domain Services
```typescript
export class AppointmentDomainService {
  public createAppointment(request: AppointmentRequest): Appointment {
    // Lógica de negocio para crear citas
  }
  
  public validateCountryRules(countryISO: CountryISO, scheduleId: number): void {
    // Reglas específicas por país
  }
}
```

## 🔧 Configuración Avanzada

### Personalizar Configuración
El archivo `serverless.yml` permite personalizar:
- Regiones de despliegue
- Configuraciones de timeout
- Políticas IAM específicas
- Variables de entorno por stage

### Monitoreo y Logs
```bash
# Ver logs en tiempo real
sls logs -f appointment --tail --stage dev

# Ver métricas
sls metrics --stage dev

# CloudWatch Insights queries
aws logs start-query --log-group-name /aws/lambda/appointment --start-time 1640995200
```
