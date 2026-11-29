#!/bin/bash

echo "🚀 Starting Grocery Delivery Frontend..."
echo ""

cd frontend

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check if Tailwind is installed
if [ ! -d "node_modules/tailwindcss" ]; then
    echo "⚠️  Tailwind CSS not found. Reinstalling dependencies..."
    rm -rf node_modules package-lock.json
    npm install
    echo ""
fi

echo "Starting React development server..."
echo "Frontend will be available at: http://localhost:5173"
echo ""

npm run dev
