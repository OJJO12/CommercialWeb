#!/bin/bash

# Health check script for ecommerce platform
set -e

# Configuration
FRONTEND_URL=${FRONTEND_URL:-"http://localhost"}
BACKEND_URL=${BACKEND_URL:-"http://localhost:3001"}
TIMEOUT=${TIMEOUT:-10}

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

check_service() {
    local name=$1
    local url=$2
    local expected_status=${3:-200}
    
    log_info "Checking $name at $url..."
    
    if response=$(curl -s -o /dev/null -w "%{http_code}" --max-time $TIMEOUT "$url" 2>/dev/null); then
        if [ "$response" -eq "$expected_status" ]; then
            log_info "✅ $name is healthy (HTTP $response)"
            return 0
        else
            log_error "❌ $name returned HTTP $response (expected $expected_status)"
            return 1
        fi
    else
        log_error "❌ $name is not responding"
        return 1
    fi
}

check_docker_containers() {
    log_info "Checking Docker containers..."
    
    if ! docker info > /dev/null 2>&1; then
        log_warn "Docker is not running"
        return 1
    fi
    
    # Check if containers are running
    local containers=("ecommerce-frontend" "ecommerce-backend")
    local all_healthy=true
    
    for container in "${containers[@]}"; do
        if docker ps --format "table {{.Names}}" | grep -q "$container"; then
            local status=$(docker inspect --format='{{.State.Health.Status}}' "$container" 2>/dev/null || echo "no-healthcheck")
            if [ "$status" = "healthy" ] || [ "$status" = "no-healthcheck" ]; then
                log_info "✅ Container $container is running"
            else
                log_error "❌ Container $container is unhealthy (status: $status)"
                all_healthy=false
            fi
        else
            log_error "❌ Container $container is not running"
            all_healthy=false
        fi
    done
    
    return $([ "$all_healthy" = true ] && echo 0 || echo 1)
}

# Main health check
log_info "🏥 Starting health check..."

# Check Docker containers
check_docker_containers
docker_status=$?

# Check backend health endpoint
check_service "Backend API" "$BACKEND_URL/api/health"
backend_status=$?

# Check frontend
check_service "Frontend" "$FRONTEND_URL"
frontend_status=$?

# Check backend API endpoints
check_service "Products API" "$BACKEND_URL/api/products"
products_status=$?

# Summary
log_info "📊 Health Check Summary:"
echo "  Docker Containers: $([ $docker_status -eq 0 ] && echo "✅ Healthy" || echo "❌ Unhealthy")"
echo "  Backend API:       $([ $backend_status -eq 0 ] && echo "✅ Healthy" || echo "❌ Unhealthy")"
echo "  Frontend:          $([ $frontend_status -eq 0 ] && echo "✅ Healthy" || echo "❌ Unhealthy")"
echo "  Products API:      $([ $products_status -eq 0 ] && echo "✅ Healthy" || echo "❌ Unhealthy")"

# Overall status
if [ $docker_status -eq 0 ] && [ $backend_status -eq 0 ] && [ $frontend_status -eq 0 ] && [ $products_status -eq 0 ]; then
    log_info "🎉 All services are healthy!"
    exit 0
else
    log_error "💥 Some services are unhealthy!"
    exit 1
fi