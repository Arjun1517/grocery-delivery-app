#!/bin/bash

echo "🚀 Starting Grocery Delivery App..."
echo ""

# Step 1: Open Postgres.app
echo "1️⃣ Opening Postgres.app..."
open -a "Postgres"
echo "   ✅ Postgres.app opened (check menu bar for blue elephant icon)"
echo ""

# Wait for PostgreSQL to be ready
echo "2️⃣ Waiting for PostgreSQL to be ready..."
for i in {1..10}; do
    if pg_isready > /dev/null 2>&1; then
        echo "   ✅ PostgreSQL is ready!"
        break
    fi
    echo "   ⏳ Waiting... (attempt $i/10)"
    sleep 2
done

if ! pg_isready > /dev/null 2>&1; then
    echo "   ❌ PostgreSQL not responding"
    echo ""
    echo "Please manually:"
    echo "1. Open Postgres.app from Applications"
    echo "2. Click the Start button (if stopped)"
    echo "3. Wait for blue elephant icon in menu bar"
    echo "4. Then run this script again"
    exit 1
fi

echo ""

# Check if database exists
echo "3️⃣ Checking database..."
if psql -U postgres -lqt | cut -d \| -f 1 | grep -qw grocery_delivery; then
    echo "   ✅ Database 'grocery_delivery' exists"
else
    echo "   📦 Creating database 'grocery_delivery'..."
    psql -U postgres -c "CREATE DATABASE grocery_delivery;" 2>&1
    echo "   ✅ Database created"
fi

echo ""

# Set JAVA_HOME
echo "4️⃣ Setting up Java..."
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
echo "   ✅ JAVA_HOME: $JAVA_HOME"

echo ""
echo "5️⃣ Starting Spring Boot backend..."
echo "   This will take 30-60 seconds..."
echo "   Watch for: '✅ Database seeded successfully!'"
echo ""
echo "   Keep this terminal open!"
echo ""

cd backend
mvn spring-boot:run
