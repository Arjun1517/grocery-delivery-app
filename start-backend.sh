#!/bin/bash

echo "🚀 Starting Grocery Delivery Backend..."
echo ""

cd backend

# Check if PostgreSQL is running
if ! pg_isready > /dev/null 2>&1; then
    echo "❌ PostgreSQL is not running!"
    echo "Please start PostgreSQL first:"
    echo "  brew services start postgresql"
    exit 1
fi

echo "✅ PostgreSQL is running"
echo ""
echo "Starting Spring Boot application..."
echo "Backend will be available at: http://localhost:8080"
echo "Swagger UI: http://localhost:8080/swagger-ui.html"
echo ""

mvn spring-boot:run
