#!/bin/bash

# Grocery Delivery App Startup Script

echo "========================================="
echo "Grocery Delivery App - Startup Script"
echo "========================================="
echo ""

# Check if PostgreSQL is running
echo "1. Checking PostgreSQL status..."
if command -v pg_isready >/dev/null 2>&1; then
    if ! pg_isready -h localhost -p 5432 >/dev/null 2>&1; then
        echo "   ❌ PostgreSQL is not running on localhost:5432"
        echo "   Please start PostgreSQL and try again."
        exit 1
    fi
    echo "   ✓ PostgreSQL is running"
else
    echo "   ⚠ pg_isready not found, checking port 5432 with nc..."
    if nc -z localhost 5432 >/dev/null 2>&1; then
        echo "   ✓ PostgreSQL seems to be running on port 5432"
    else
        echo "   ❌ PostgreSQL does not seem to be running on localhost:5432"
        exit 1
    fi
fi
echo ""

# Check if database exists, create if not
echo "2. Checking database..."
if command -v psql >/dev/null 2>&1; then
    if ! psql -h localhost -U postgres -tc "SELECT 1 FROM pg_database WHERE datname = 'grocery_delivery'" | grep -q 1; then
        echo "   Creating database 'grocery_delivery'..."
        psql -h localhost -U postgres -c "CREATE DATABASE grocery_delivery;" 2>/dev/null
        if [ $? -eq 0 ]; then
            echo "   ✓ Database created successfully"
        else
            echo "   ⚠ Database may already exist or creation failed - continuing anyway"
        fi
    else
        echo "   ✓ Database 'grocery_delivery' already exists"
    fi
else
    echo "   ⚠ psql not found, assuming database exists or will be created"
fi
echo ""

# Start Backend
echo "3. Starting Backend Server (port 8080)..."
cd "$(dirname "$0")/backend"

# Check if JAR exists
if [ ! -f "target/grocery-delivery-0.0.1-SNAPSHOT.jar" ]; then
    echo "   ❌ Backend JAR not found. Building..."
    if [ -f "./apache-maven-3.9.9/bin/mvn" ]; then
        MVN_CMD="./apache-maven-3.9.9/bin/mvn"
    else
        MVN_CMD="mvn"
    fi
    JAVA_HOME=$(/usr/libexec/java_home) $MVN_CMD clean package -DskipTests -q
    if [ $? -ne 0 ]; then
        echo "   ❌ Backend build failed"
        exit 1
    fi
    echo "   ✓ Backend build complete"
fi

# Start backend in background
JAVA_HOME=$(/usr/libexec/java_home) java -jar target/grocery-delivery-0.0.1-SNAPSHOT.jar >/dev/null 2>&1 &
BACKEND_PID=$!

# Wait a moment for the backend to start
sleep 3

if kill -0 $BACKEND_PID 2>/dev/null; then
    echo "   ✓ Backend started (PID: $BACKEND_PID)"
else
    echo "   ❌ Backend failed to start"
    exit 1
fi
echo ""

# Check backend health
echo "4. Waiting for backend to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:8080/api/health >/dev/null 2>&1; then
        echo "   ✓ Backend is ready at http://localhost:8080"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "   ⚠ Backend did not respond to health check (may still be starting)"
    fi
    sleep 1
done
echo ""

# Frontend instructions
echo "========================================="
echo "✅ Backend Started Successfully"
echo "========================================="
echo ""
echo "Frontend - In a NEW TERMINAL, run:"
echo ""
echo "  cd \"$(dirname "$0")/frontend\""
echo "  npm run dev"
echo ""
echo "Then access the app at:"
echo "  http://localhost:5173"
echo ""
echo "Test Credentials:"
echo "  Customer:  customer@test.com / customer123"
echo "  Delivery:  delivery@test.com / delivery123"
echo "  Admin:     admin@grocery.com / admin123"
echo ""
echo "Backend Running:"
echo "  API:     http://localhost:8080"
echo "  Swagger: http://localhost:8080/swagger-ui.html"
echo ""
echo "To stop the backend later:"
echo "  kill $BACKEND_PID"
echo ""
echo "========================================="
echo ""

# Keep the script running
wait
