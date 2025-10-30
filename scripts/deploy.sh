#!/bin/bash

# Deployment script for the fullstack application
# This script helps deploy the application to different environments

set -e

ENVIRONMENT=${1:-development}
REGISTRY=${REGISTRY:-"ghcr.io/your-username"}
TAG=${TAG:-"latest"}

echo "🚀 Deploying to $ENVIRONMENT environment..."

# Check if required environment variables are set
if [ "$ENVIRONMENT" = "production" ]; then
    required_vars=("POSTGRES_PASSWORD" "REDIS_PASSWORD" "JWT_SECRET" "OPENAI_API_KEY")
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            echo "❌ Environment variable $var is required for production deployment"
            exit 1
        fi
    done
fi

# Pull latest images
echo "📦 Pulling Docker images..."
docker pull $REGISTRY/fullstack-api:$TAG
docker pull $REGISTRY/fullstack-web:$TAG
docker pull $REGISTRY/fullstack-ai:$TAG

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose -f docker-compose.prod.yml run --rm api npm run migrate:deploy

# Deploy services
echo "🚢 Deploying services..."
if [ "$ENVIRONMENT" = "production" ]; then
    docker-compose -f docker-compose.prod.yml up -d
else
    docker-compose up -d
fi

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 30

# Health checks
echo "🔍 Running health checks..."
services=("web:3000" "api:3001" "ai:3002")

for service in "${services[@]}"; do
    service_name=$(echo $service | cut -d: -f1)
    port=$(echo $service | cut -d: -f2)
    
    if curl -f http://localhost:$port/health > /dev/null 2>&1; then
        echo "✅ $service_name is healthy"
    else
        echo "❌ $service_name is not healthy"
        exit 1
    fi
done

echo "✅ Deployment completed successfully!"
echo ""
echo "🌐 Application URLs:"
echo "- Web App: http://localhost:3000"
echo "- API: http://localhost:3001"
echo "- AI Service: http://localhost:3002"
echo ""
echo "📊 To view logs: docker-compose logs -f"