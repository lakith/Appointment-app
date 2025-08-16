#!/bin/bash

# Sri Lankan Government Services Portal - Quick Setup Script
# This script will build and start the entire application using Docker

echo "🇱🇰 Sri Lankan Government Services Portal - Quick Setup"
echo "======================================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop first."
    echo "   Download from: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose."
    exit 1
fi

echo "✅ Docker and Docker Compose found"

# Navigate to the app directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$SCRIPT_DIR/app"

echo "📁 Script location: $SCRIPT_DIR"
echo "📁 App directory: $APP_DIR"

if [ ! -d "$APP_DIR" ]; then
    echo "❌ Could not find app directory at: $APP_DIR"
    echo "   Please ensure the script is in the challange folder and app folder exists"
    exit 1
fi

if [ ! -f "$APP_DIR/docker-compose.yml" ]; then
    echo "❌ Could not find docker-compose.yml in: $APP_DIR"
    echo "   Please ensure docker-compose.yml exists in the app folder"
    exit 1
fi

cd "$APP_DIR" || {
    echo "❌ Failed to navigate to app directory: $APP_DIR"
    exit 1
}

echo "📁 Current directory: $(pwd)"

# Stop any existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Build all services
echo "🔨 Building all services (this may take a few minutes)..."
docker-compose build

# Start all services
echo "🚀 Starting all services..."
docker-compose up -d

# Wait a moment for services to start
echo "⏳ Waiting for services to start..."
sleep 15

# Check if database is ready and restart backend if needed
echo "🔍 Checking database connection..."
DB_READY=false
for i in {1..30}; do
    if docker-compose exec -T postgres pg_isready -U postgres -h localhost > /dev/null 2>&1; then
        echo "✅ Database is ready"
        DB_READY=true
        break
    fi
    echo "⏳ Waiting for database... ($i/30)"
    sleep 2
done

if [ "$DB_READY" = false ]; then
    echo "❌ Database failed to start after 60 seconds"
    exit 1
fi

# Ensure backend is running (restart if needed)
echo "🔧 Ensuring backend service is running..."
if ! docker-compose ps backend | grep -q "Up"; then
    echo "🔄 Backend not running, starting it..."
    docker-compose up -d backend
    sleep 10
fi

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

# Check if database needs initialization
echo "🗄️ Checking database status..."
DB_CHECK=$(docker-compose exec -T postgres psql -U postgres -d gov_services -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | grep -E '^[[:space:]]*[0-9]+[[:space:]]*$' | tr -d ' ')

if [ "$DB_CHECK" = "0" ] || [ -z "$DB_CHECK" ]; then
    echo "📊 Database is empty. Initializing with migrations and seed data..."
    
    # Ensure backend is running for database operations
    if ! docker-compose ps backend | grep -q "Up"; then
        echo "🚀 Starting backend service for database initialization..."
        docker-compose up -d backend
        sleep 15
        
        # Wait for backend to be ready
        echo "⏳ Waiting for backend to be ready..."
        for i in {1..30}; do
            if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
                echo "✅ Backend is ready"
                break
            fi
            echo "⏳ Backend starting... ($i/30)"
            sleep 2
        done
    fi
    
    # Run Prisma migrations
    echo "🔄 Running database migrations..."
    docker-compose exec -T backend npx prisma db push --accept-data-loss
    
    # Generate Prisma client
    echo "🔧 Generating Prisma client..."
    docker-compose exec -T backend npx prisma generate
    
    # Run database seeding
    echo "🌱 Seeding database with sample data..."
    echo "   Compiling seed script..."
    docker-compose exec -T backend npx tsc prisma/seed.ts --outDir dist/prisma --target ES2020 --moduleResolution node
    echo "   Running seed script..."
    docker-compose exec -T backend node dist/prisma/seed.js
    
    echo "✅ Database initialization complete!"
else
    echo "✅ Database already contains data (found $DB_CHECK tables)"
fi

echo ""
echo "🎉 Setup Complete!"
echo ""
echo "🌐 Access your application:"
echo "   Frontend:        http://localhost:3000"
echo "   Backend API:     http://localhost:3001"
echo "   API Docs:        http://localhost:3001/api/docs"
echo ""
echo "📋 Quick Start:"
echo "   1. Visit http://localhost:3000"
echo "   2. Register a new account"
echo "   3. Browse services and book appointments"
echo "   4. Use dashboard to view appointments and edit profile"
echo ""
echo "📝 Useful Commands:"
echo "   View logs:       docker-compose logs"
echo "   Stop services:   docker-compose down"
echo "   Restart:         docker-compose restart"
echo "   Reset database:  docker-compose down -v && docker-compose up -d"
echo "   Backend shell:   docker-compose exec backend bash"
echo "   Database access: docker-compose exec postgres psql -U postgres -d gov_services"
echo ""
echo "🐛 Troubleshooting:"
echo "   If ports are in use, check: lsof -i :3000 or lsof -i :3001"
echo "   View detailed logs: docker-compose logs [service-name]"
echo "   Reset everything: docker-compose down -v && ./setup.sh"
echo ""
echo "Happy coding! 🚀"
