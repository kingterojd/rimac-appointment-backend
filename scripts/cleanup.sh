#!/bin/bash

STAGE=${1:-dev}

echo "🧹 Cleaning up Rimac Appointment Backend (Stage: $STAGE)"

echo "⚠️  This will remove all AWS resources for stage: $STAGE"
read -p "Are you sure? (y/N) " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🗑️  Removing serverless stack..."
    npx sls remove --stage $STAGE
    
    echo "🧹 Cleaning local files..."
    npm run clean
    
    echo "✅ Cleanup completed!"
else
    echo "❌ Cleanup cancelled"
fi