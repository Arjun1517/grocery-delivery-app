#!/bin/bash

echo "🔍 Checking Grocery Delivery App Status..."
echo ""

# Check PostgreSQL
echo "1️⃣ PostgreSQL:"
if pg_isready > /dev/null 2>&1; then
    echo "   ✅ Running on port 5432"
else
    echo "   ❌ NOT RUNNING"
    echo "   Start with: brew services start postgresql"
fi
echo ""

# Check Backend
echo "2️⃣ Backend (Spring Boot):"
if curl -s http://localhost:8080/actuator/health > /dev/null 2>&1 || lsof -i :8080 | grep LISTEN > /dev/null 2>&1; then
    echo "   ✅ Running on port 8080"
else
    echo "   ❌ NOT RUNNING"
    echo "   Start with: ./start-backend-fixed.sh"
fi
echo ""

# Check Frontend
echo "3️⃣ Frontend (React/Vite):"
if curl -s http://localhost:5174 > /dev/null 2>&1 || lsof -i :5174 | grep LISTEN > /dev/null 2>&1; then
    echo "   ✅ Running on port 5174"
    echo "   URL: http://localhost:5174"
elif curl -s http://localhost:5173 > /dev/null 2>&1 || lsof -i :5173 | grep LISTEN > /dev/null 2>&1; then
    echo "   ✅ Running on port 5173"
    echo "   URL: http://localhost:5173"
else
    echo "   ❌ NOT RUNNING"
    echo "   Start with: cd frontend && npm run dev"
fi
echo ""

# Summary
echo "📊 Summary:"
echo ""
echo "For the app to work, all 3 services must be running."
echo "See STARTUP_INSTRUCTIONS.md for detailed steps."
