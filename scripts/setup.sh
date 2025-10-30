#!/bin/bash

# Setup script for the fullstack application
# This script helps set up the development environment

set -e

echo "🚀 Setting up Fullstack Application..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if Node.js is installed for local development
if ! command -v node &> /dev/null; then
    echo "⚠️  Node.js is not installed. You'll need it for local development."
fi

# Check if Python is installed for AI service
if ! command -v python3 &> /dev/null; then
    echo "⚠️  Python 3 is not installed. You'll need it for AI service development."
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your configuration."
fi

# Create logs directories
echo "📁 Creating logs directories..."
mkdir -p packages/api/logs
mkdir -p packages/ai/logs

# Install dependencies for each service
echo "📦 Installing dependencies..."

# API dependencies
if [ -d "packages/api" ]; then
    echo "Installing API dependencies..."
    cd packages/api
    npm install
    cd ../..
fi

# Web dependencies
if [ -d "packages/web" ]; then
    echo "Installing Web dependencies..."
    cd packages/web
    npm install
    cd ../..
fi

# AI dependencies
if [ -d "packages/ai" ]; then
    echo "Installing AI dependencies..."
    cd packages/ai
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    cd ../..
fi

# Generate Prisma client
echo "🗄️  Generating Prisma client..."
cd packages/api
npx prisma generate
cd ../..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎯 Next steps:"
echo "1. Update your .env file with the correct configuration"
echo "2. Run 'npm run dev' or 'docker-compose up -d' to start the application"
echo "3. Visit http://localhost:3000 to see the web application"
echo "4. Visit http://localhost:3001/health for API health check"
echo "5. Visit http://localhost:3002/health for AI service health check"
echo ""
echo "📚 For more information, see the README.md file."