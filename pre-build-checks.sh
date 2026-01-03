#!/bin/bash

echo "🔍 Running Pre-Build Health Checks..."
echo "====================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

FAILED=0

# Check 1: Backend is running
echo -e "\n1️⃣ Checking backend server..."
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend is running${NC}"
else
    echo -e "${RED}❌ Backend is NOT running on localhost:3000${NC}"
    echo -e "${YELLOW}Starting backend...${NC}"
    cd /home/ubuntu/repsetgo_app/nodejs_space
    yarn start:dev > /tmp/backend.log 2>&1 &
    sleep 5
    if curl -s http://localhost:3000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend started successfully${NC}"
    else
        echo -e "${RED}❌ Failed to start backend${NC}"
        FAILED=1
    fi
fi

# Check 2: Auth endpoints exist
echo -e "\n2️⃣ Checking auth endpoints..."
LOGIN_CHECK=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"test","password":"test"}')
if [ "$LOGIN_CHECK" = "401" ] || [ "$LOGIN_CHECK" = "400" ]; then
    echo -e "${GREEN}✅ /auth/login endpoint exists (returned $LOGIN_CHECK)${NC}"
else
    echo -e "${RED}❌ /auth/login endpoint returned unexpected code: $LOGIN_CHECK${NC}"
    FAILED=1
fi

REGISTER_CHECK=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:3000/auth/register -H "Content-Type: application/json" -d '{"email":"test"}')
if [ "$REGISTER_CHECK" = "400" ] || [ "$REGISTER_CHECK" = "401" ] || [ "$REGISTER_CHECK" = "409" ]; then
    echo -e "${GREEN}✅ /auth/register endpoint exists (returned $REGISTER_CHECK)${NC}"
else
    echo -e "${RED}❌ /auth/register endpoint returned unexpected code: $REGISTER_CHECK${NC}"
    FAILED=1
fi

# Check 3: CORS configuration
echo -e "\n3️⃣ Checking CORS configuration..."
CORS_CHECK=$(curl -s -X OPTIONS http://localhost:3000/auth/login -H "Origin: https://test.com" -H "Access-Control-Request-Method: POST" -v 2>&1 | grep -i "access-control-allow-origin")
if [ -n "$CORS_CHECK" ]; then
    echo -e "${GREEN}✅ CORS is configured correctly${NC}"
    echo -e "   $CORS_CHECK"
else
    echo -e "${RED}❌ CORS is NOT configured${NC}"
    FAILED=1
fi

# Check 4: API URL in frontend
echo -e "\n4️⃣ Checking frontend API URL..."
FRONTEND_API_URL=$(grep -r "API_BASE_URL" /home/ubuntu/repsetgo_app/react_native_space/src/constants/api.ts | grep -o "https://[^'\"]*")
if [ -n "$FRONTEND_API_URL" ]; then
    echo -e "${GREEN}✅ Frontend API URL: $FRONTEND_API_URL${NC}"
    
    # Check if this URL is accessible
    if curl -s "${FRONTEND_API_URL}/health" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend URL is accessible${NC}"
    else
        echo -e "${YELLOW}⚠️  Backend URL might not be accessible (checking deployed version)${NC}"
    fi
else
    echo -e "${RED}❌ No API URL found in frontend${NC}"
    FAILED=1
fi

# Check 5: Deployed backend health
echo -e "\n5️⃣ Checking deployed backend..."
if [ -n "$FRONTEND_API_URL" ]; then
    DEPLOYED_LOGIN=$(curl -s -o /dev/null -w "%{http_code}" -X POST "${FRONTEND_API_URL}/auth/login" -H "Content-Type: application/json" -d '{"email":"test","password":"test"}' 2>&1)
    if [ "$DEPLOYED_LOGIN" = "401" ] || [ "$DEPLOYED_LOGIN" = "400" ]; then
        echo -e "${GREEN}✅ Deployed backend /auth/login works (returned $DEPLOYED_LOGIN)${NC}"
    else
        echo -e "${YELLOW}⚠️  Deployed backend /auth/login returned: $DEPLOYED_LOGIN${NC}"
        echo -e "${YELLOW}   This might be expected if backend needs redeployment${NC}"
    fi
    
    DEPLOYED_CORS=$(curl -s -X OPTIONS "${FRONTEND_API_URL}/auth/login" -H "Origin: https://test.com" -v 2>&1 | grep -i "access-control-allow-origin")
    if [ -n "$DEPLOYED_CORS" ]; then
        echo -e "${GREEN}✅ Deployed backend CORS is configured${NC}"
    else
        echo -e "${YELLOW}⚠️  Deployed backend CORS check failed${NC}"
    fi
fi

# Summary
echo -e "\n====================================="
if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All pre-build checks passed!${NC}"
    echo -e "${GREEN}Safe to build and deploy.${NC}"
    exit 0
else
    echo -e "${RED}❌ Some checks failed!${NC}"
    echo -e "${RED}Please fix the issues before building.${NC}"
    exit 1
fi
