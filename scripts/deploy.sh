#!/bin/bash

set -e

echo "🚀 Starting Rimac Appointment Backend Deployment"

# Verificar si tenemos las credenciales de AWS
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ Error: AWS credentials not configured"
    echo "Please run 'aws configure' or set environment variables"
    exit 1
fi

# Leer el stage del primer argumento, default a 'dev'
STAGE=${1:-dev}

echo "📦 Installing dependencies..."
npm ci

echo "🔨 Building TypeScript..."
npm run build

echo "🧪 Running tests..."
npm run test:ci

echo "✅ Tests passed! Proceeding with deployment..."

echo "🌟 Deploying to stage: $STAGE"
npx sls deploy --stage $STAGE --verbose

echo "📋 Deployment information:"
npx sls info --stage $STAGE

echo "✅ Deployment completed successfully!"
echo ""
echo "🔗 API Endpoints:"
npx sls info --stage $STAGE | grep -E "POST|GET"

echo ""
echo "📊 Next steps:"
echo "1. Test the endpoints using the provided curl commands"
echo "2. Monitor logs: npm run logs:appointment"
echo "3. Check AWS Console for created resources"