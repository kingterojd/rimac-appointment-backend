# 🚀 Guía de Deployment - Rimac Appointment Backend

## Prerrequisitos para Deployment

### 1. Configurar AWS CLI
```bash
# Instalar AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configurar credenciales
aws configure
```

**Datos necesarios:**
- AWS Access Key ID
- AWS Secret Access Key
- Default region: us-east-1
- Default output format: json

### 2. Verificar Permisos AWS
Tu usuario IAM debe tener permisos para:
- Lambda (crear, actualizar, eliminar funciones)
- API Gateway (crear, configurar endpoints)
- DynamoDB (crear tablas, leer/escribir)
- SNS (crear topics, publicar mensajes)
- SQS (crear queues, enviar/recibir mensajes)
- EventBridge (crear event buses, rules)
- CloudFormation (crear, actualizar stacks)
- IAM (crear roles para Lambda)

## 📦 Proceso de Deployment

### Opción 1: Deployment Automático
```bash
# Hacer el script ejecutable
chmod +x scripts/deploy.sh

# Desplegar en desarrollo
./scripts/deploy.sh dev

# Desplegar en producción
./scripts/deploy.sh prod
```

### Opción 2: Deployment Manual
```bash
# 1. Instalar dependencias
npm ci

# 2. Compilar TypeScript
npm run build

# 3. Ejecutar pruebas
npm run test:ci

# 4. Desplegar
npm run deploy:dev
# o
npm run deploy:prod
```

## 🔍 Verificación del Deployment

### 1. Verificar Recursos Creados
```bash
# Ver información del stack
sls info --stage dev

# Listar funciones Lambda
aws lambda list-functions --query 'Functions[?starts_with(FunctionName, `rimac-appointment-backend`)]'

# Verificar tabla DynamoDB
aws dynamodb describe-table --table-name rimac-appointment-backend-appointments-dev

# Verificar topics SNS
aws sns list-topics --query 'Topics[?contains(TopicArn, `rimac-appointment-backend`)]'
```

### 2. Probar Endpoints
```bash
# Obtener URL de la API
API_URL=$(sls info --stage dev --verbose | grep ServiceEndpoint | cut -d' ' -f2)
echo "API URL: $API_URL"

# Ejecutar pruebas automáticas
chmod +x scripts/test-endpoints.sh
./scripts/test-endpoints.sh $API_URL dev
```

### 3. Monitorear Logs
```bash
# Logs del handler principal
npm run logs:appointment

# Logs del handler de Perú
npm run logs:pe

# Logs del handler de Chile
npm run logs:cl

# Ver logs en tiempo real
sls logs -f appointment --tail --stage dev
```

## 🧪 Pruebas Manuales

### Crear Cita (POST)
```bash
# Cita para Perú
curl -X POST https://your-api-url/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE"
  }'

# Respuesta esperada:
{
  "success": true,
  "message": "Appointment scheduled successfully. Processing is in progress.",
  "data": {
    "appointmentId": "uuid-generado",
    "insuredId": "12345",
    "scheduleId": 100,
    "countryISO": "PE",
    "status": "pending",
    "createdAt": "2024-03-15T10:30:00.000Z"
  }
}
```

### Consultar Citas (GET)
```bash
# Obtener citas del asegurado
curl -X GET https://your-api-url/appointments/12345

# Respuesta esperada:
{
  "success": true,
  "message": "Appointments retrieved successfully",
  "data": {
    "insuredId": "12345",
    "total": 1,
    "appointments": [
      {
        "appointmentId": "uuid-generado",
        "insuredId": "12345",
        "scheduleId": 100,
        "countryISO": "PE",
        "status": "completed",
        "createdAt": "2024-03-15T10:30:00.000Z",
        "completedAt": "2024-03-15T10:32:00.000Z"
      }
    ]
  }
}
```

## 📊 Monitoreo y Debugging

### CloudWatch Logs
```bash
# Ver logs por grupo
aws logs describe-log-groups --log-group-name-prefix /aws/lambda/rimac-appointment-backend

# Query específico en CloudWatch Insights
aws logs start-query \
  --log-group-name "/aws/lambda/rimac-appointment-backend-dev-appointment" \
  --start-time $(date -d '1 hour ago' +%s)000 \
  --end-time $(date +%s)000 \
  --query-string 'fields @timestamp, @message | sort @timestamp desc | limit 100'
```

### Métricas CloudWatch
```bash
# Ver métricas de Lambda
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Duration \
  --dimensions Name=FunctionName,Value=rimac-appointment-backend-dev-appointment \
  --start-time $(date -d '1 hour ago' --iso-8601) \
  --end-time $(date --iso-8601) \
  --period 300 \
  --statistics Average,Maximum
```

### DynamoDB Monitoring
```bash
# Ver items en la tabla
aws dynamodb scan --table-name rimac-appointment-backend-appointments-dev --max-items 10

# Query por insuredId específico
aws dynamodb query \
  --table-name rimac-appointment-backend-appointments-dev \
  --key-condition-expression "insuredId = :insuredId" \
  --expression-attribute-values '{":insuredId":{"S":"12345"}}'
```

## 🔧 Troubleshooting

### Problemas Comunes

#### 1. Error de Permisos IAM
**Error:** `User: arn:aws:iam::ACCOUNT:user/USERNAME is not authorized to perform: lambda:CreateFunction`

**Solución:** Agregar políticas IAM necesarias:
```bash
aws iam attach-user-policy --user-name USERNAME --policy-arn arn:aws:iam::aws:policy/AWSLambda_FullAccess
aws iam attach-user-policy --user-name USERNAME --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess
aws iam attach-user-policy --user-name USERNAME --policy-arn arn:aws:iam::aws:policy/AmazonSNSFullAccess
```

#### 2. Timeout en Lambda
**Error:** `Task timed out after 6.00 seconds`

**Solución:** Aumentar timeout en serverless.yml:
```yaml
functions:
  appointment:
    timeout: 30
```

#### 3. Error de DynamoDB
**Error:** `ResourceNotFoundException: Requested resource not found`

**Solución:** Verificar que la tabla existe:
```bash
aws dynamodb describe-table --table-name rimac-appointment-backend-appointments-dev
```

#### 4. Mensajes no llegan a SQS
```bash
# Verificar subscripciones SNS
aws sns list-subscriptions-by-topic --topic-arn YOUR_TOPIC_ARN

# Verificar mensajes en SQS
aws sqs receive-message --queue-url YOUR_QUEUE_URL
```

### Logs de Debugging
```bash
# Habilitar logs detallados
export SLS_DEBUG=*
sls deploy --stage dev --verbose

# Ver logs de CloudFormation
aws cloudformation describe-stack-events --stack-name rimac-appointment-backend-dev
```

## 🧹 Cleanup

Para eliminar todos los recursos y evitar costos:
```bash
# Usando script
chmod +x scripts/cleanup.sh
./scripts/cleanup.sh dev

# O manualmente
sls remove --stage dev
```
