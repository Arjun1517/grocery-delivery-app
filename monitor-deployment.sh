#!/bin/bash

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

RENDER_URL="https://grocery-delivery-app.onrender.com"
DASHBOARD="https://dashboard.render.com/services"

echo -e "${BLUE}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   Grocery Delivery App - Deployment Monitor                ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Target URL: $RENDER_URL${NC}"
echo -e "${YELLOW}Dashboard: $DASHBOARD${NC}"
echo ""

check_service() {
    if curl -s -f "$1/api/health" > /dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

test_endpoints() {
    echo -e "${YELLOW}🧪 Testing API Endpoints:${NC}"
    
    echo -n "  Health check... "
    if curl -s "$1/api/health" > /dev/null 2>&1; then
        echo -e "${GREEN}✅${NC}"
    else
        echo -e "${RED}❌${NC}"
        return 1
    fi
    
    echo -n "  Products endpoint... "
    if RESPONSE=$(curl -s "$1/api/products" 2>/dev/null); then
        COUNT=$(echo "$RESPONSE" | grep -o '"id"' | wc -l)
        echo -e "${GREEN}✅${NC} ($COUNT products)"
    else
        echo -e "${RED}❌${NC}"
    fi
}

echo -e "${YELLOW}⏳ Waiting for deployment to complete...${NC}"
echo "(This can take 5-15 minutes)"
echo ""

MAX_ATTEMPTS=90
ATTEMPT=0
SUCCESS=false

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    ATTEMPT=$((ATTEMPT + 1))
    
    if check_service "$RENDER_URL"; then
        SUCCESS=true
        break
    fi
    
    PROGRESS=$((ATTEMPT * 100 / MAX_ATTEMPTS))
    printf "\r  Progress: %d%% (Attempt %d/%d)        " "$PROGRESS" "$ATTEMPT" "$MAX_ATTEMPTS"
    
    sleep 10
done

echo ""
echo ""

if [ "$SUCCESS" = true ]; then
    echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   ✅ DEPLOYMENT SUCCESSFUL!                               ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${GREEN}Your API is live at:${NC}"
    echo -e "${BLUE}  $RENDER_URL${NC}"
    echo ""
    
    test_endpoints "$RENDER_URL"
    
    echo ""
    echo -e "${YELLOW}📋 Demo Accounts:${NC}"
    echo "  Customer: customer@test.com / customer123"
    echo "  Seller: admin@grocery.com / admin123"
    echo ""
    echo -e "${YELLOW}🔗 Test Endpoints:${NC}"
    echo "  GET $RENDER_URL/api/products"
    echo "  GET $RENDER_URL/api/categories"
    echo ""
else
    echo -e "${RED}❌ DEPLOYMENT TIMEOUT (15 minutes exceeded)${NC}"
    echo ""
    echo -e "${YELLOW}Check Render dashboard:${NC}"
    echo "  $DASHBOARD"
    echo ""
fi
