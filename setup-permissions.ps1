# Script para crear grupo IAM y asignar permisos necesarios
# Ejecutar como administrador AWS

# 1. Crear grupo de desarrolladores
aws iam create-group --group-name rimac-developers

# 2. Adjuntar todas las políticas necesarias al grupo
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AWSLambda_FullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonSNSFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonSQSFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonEventBridgeFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/CloudWatchLogsFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonS3FullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonAPIGatewayAdministrator
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AWSCloudFormationFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/IAMFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonRDSFullAccess
aws iam attach-group-policy --group-name rimac-developers --policy-arn arn:aws:iam::aws:policy/AmazonVPCFullAccess

# 3. Agregar usuario al grupo
aws iam add-user-to-group --group-name rimac-developers --user-name rimac-developer

# 4. Quitar todas las políticas individuales del usuario (opcional - para limpiar)
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AmazonRDSFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/CloudWatchLogsFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AmazonSNSFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AmazonSQSFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AmazonVPCFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AmazonEventBridgeFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AWSCloudFormationFullAccess
aws iam detach-user-policy --user-name rimac-developer --policy-arn arn:aws:iam::aws:policy/AWSLambda_FullAccess

echo "✅ Grupo rimac-developers creado y usuario agregado con todos los permisos necesarios"
echo "✅ El usuario ahora puede desplegar infraestructura RDS sin límites de políticas"