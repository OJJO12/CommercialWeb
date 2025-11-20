#!/bin/bash

# Deployment script for ecommerce platform
set -e

echo "🚀 Starting deployment process..."

# Configuration
ENVIRONMENT=${1:-production}
BUILD_DIR="build"
BACKUP_DIR="backup"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    log_error "Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    log_error "docker-compose is not installed. Please install it and try again."
    exit 1
fi

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup current deployment (if exists)
if [ -d "$BUILD_DIR" ]; then
    log_info "Creating backup of current deployment..."
    BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
    cp -r $BUILD_DIR "$BACKUP_DIR/$BACKUP_NAME"
    log_info "Backup created: $BACKUP_DIR/$BACKUP_NAME"
fi

# Build and deploy based on environment
if [ "$ENVIRONMENT" = "development" ]; then
    log_info "Deploying to development environment..."
    
    # Stop existing containers
    docker-compose -f docker-compose.dev.yml down
    
    # Build and start development containers
    docker-compose -f docker-compose.dev.yml up --build -d
    
    log_info "Development environment is running at:"
    log_info "  Frontend: http://localhost:5173"
    log_info "  Backend:  http://localhost:3001"
    
elif [ "$ENVIRONMENT" = "production" ]; then
    log_info "Deploying to production environment..."
    
    # Run tests before deployment
    log_info "Running tests..."
    cd frontend && npm run test:run && cd ..
    cd backend && npm test && cd ..
    
    # Build production images
    log_info "Building production images..."
    docker-compose build --no-cache
    
    # Stop existing containers
    docker-compose down
    
    # Start production containers
    docker-compose up -d
    
    # Wait for services to be healthy
    log_info "Waiting for services to be ready..."
    sleep 30
    
    # Health check
    if curl -f http://localhost/api/health > /dev/null 2>&1; then
        log_info "✅ Deployment successful!"
        log_info "Application is running at: http://localhost"
    else
        log_error "❌ Deployment failed - health check failed"
        log_warn "Rolling back to previous version..."
        
        # Rollback logic here
        docker-compose down
        if [ -d "$BACKUP_DIR/$BACKUP_NAME" ]; then
            cp -r "$BACKUP_DIR/$BACKUP_NAME" $BUILD_DIR
        fi
        
        exit 1
    fi
    
else
    log_error "Invalid environment: $ENVIRONMENT"
    log_info "Usage: $0 [development|production]"
    exit 1
fi

log_info "🎉 Deployment completed successfully!"