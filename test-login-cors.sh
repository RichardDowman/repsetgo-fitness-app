#!/bin/bash

echo "🧪 Testing Login & CORS from Browser Perspective..."
echo "================================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

BACKEND_URL="https://1738d1babb.na103.preview.abacusai.app"
FRONTEND_URL="https://1738d1babb-8081.na103.preview.abacusai.app"

echo -e "\n🔗 Backend URL: $BACKEND_URL"
echo -e "🔗 Frontend URL: $FRONTEND_URL"

# Test 1: OPTIONS preflight request (what browser does before POST)
echo -e "\n1️⃣ Testing CORS preflight (OPTIONS request)..."
OPTIONS_RESPONSE=$(curl -s -X OPTIONS "${BACKEND_URL}/auth/login" \
  -H "Origin: ${FRONTEND_URL}" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: content-type" \
  -v 2>&1)

if echo "$OPTIONS_RESPONSE" | grep -q "access-control-allow-origin"; then
    echo -e "${GREEN}✅ CORS preflight passed${NC}"
    ALLOW_ORIGIN=$(echo "$OPTIONS_RESPONSE" | grep -i "access-control-allow-origin" | head -1)
    echo -e "   $ALLOW_ORIGIN"
else
    echo -e "${RED}❌ CORS preflight FAILED${NC}"
    echo -e "${YELLOW}This will cause CORS errors in the browser!${NC}"
    echo "$OPTIONS_RESPONSE" | grep -E "(HTTP|access-control)"
fi

# Test 2: Actual POST request
echo -e "\n2️⃣ Testing POST /auth/login..."
POST_RESPONSE=$(curl -s -w "\nHTTP_CODE:%{http_code}" \
  -X POST "${BACKEND_URL}/auth/login" \
  -H "Content-Type: application/json" \
  -H "Origin: ${FRONTEND_URL}" \
  -d '{"email":"test@test.com","password":"wrongpassword"}')

HTTP_CODE=$(echo "$POST_RESPONSE" | grep "HTTP_CODE" | cut -d: -f2)
RESPONSE_BODY=$(echo "$POST_RESPONSE" | grep -v "HTTP_CODE")

if [ "$HTTP_CODE" = "401" ] || [ "$HTTP_CODE" = "400" ]; then
    echo -e "${GREEN}✅ Login endpoint works (returned $HTTP_CODE for invalid credentials)${NC}"
    echo -e "   Response: $RESPONSE_BODY"
elif [ "$HTTP_CODE" = "404" ]; then
    echo -e "${RED}❌ Login endpoint NOT FOUND (404)${NC}"
    echo -e "${RED}This is the issue! The /auth/login endpoint doesn't exist on the deployed backend.${NC}"
else
    echo -e "${YELLOW}⚠️  Unexpected response code: $HTTP_CODE${NC}"
    echo -e "   Response: $RESPONSE_BODY"
fi

# Test 3: Check if backend has correct routes
echo -e "\n3️⃣ Testing available endpoints..."
for endpoint in "/health" "/auth/register" "/api-docs"; do
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" "${BACKEND_URL}${endpoint}")
    if [ "$STATUS" = "200" ] || [ "$STATUS" = "404" ] && [ "$endpoint" != "/health" ]; then
        echo -e "   ${GREEN}✓${NC} ${endpoint} (${STATUS})"
    elif [ "$STATUS" = "400" ] || [ "$STATUS" = "401" ]; then
        echo -e "   ${GREEN}✓${NC} ${endpoint} (${STATUS} - endpoint exists)"
    else
        echo -e "   ${RED}✗${NC} ${endpoint} (${STATUS})"
    fi
done

# Test 4: Check what's in the built frontend bundle
echo -e "\n4️⃣ Checking built frontend bundle..."
if [ -d "/home/ubuntu/repsetgo_app/nodejs_space/public/app" ]; then
    # Find the main JS bundle
    MAIN_BUNDLE=$(find /home/ubuntu/repsetgo_app/nodejs_space/public/app -name "index-*.js" -type f | head -1)
    if [ -n "$MAIN_BUNDLE" ]; then
        echo -e "${GREEN}✅ Found built bundle: $(basename $MAIN_BUNDLE)${NC}"
        
        # Check if it has the correct API URL
        if grep -q "1738d1babb.na103.preview.abacusai.app" "$MAIN_BUNDLE"; then
            echo -e "${GREEN}✅ Bundle contains correct API URL${NC}"
        else
            echo -e "${RED}❌ Bundle does NOT contain correct API URL${NC}"
            echo -e "${YELLOW}Found these URLs in bundle:${NC}"
            grep -o "https://[a-z0-9.-]*\.abacusai\.app" "$MAIN_BUNDLE" | sort -u | head -5
        fi
        
        # Check bundle age
        BUNDLE_AGE=$(stat -c %Y "$MAIN_BUNDLE")
        NOW=$(date +%s)
        AGE_MINUTES=$(( (NOW - BUNDLE_AGE) / 60 ))
        echo -e "   Bundle age: ${AGE_MINUTES} minutes old"
        if [ $AGE_MINUTES -gt 10 ]; then
            echo -e "${YELLOW}⚠️  Bundle is quite old, might need rebuild${NC}"
        fi
    else
        echo -e "${RED}❌ No built bundle found${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  No built frontend found at nodejs_space/public/app${NC}"
fi

echo -e "\n================================================="
echo -e "${GREEN}Testing complete!${NC}"
echo -e "\n${YELLOW}If you're seeing CORS errors:${NC}"
echo -e "1. Check browser console for the exact error"
echo -e "2. Try hard refresh (Ctrl+Shift+R / Cmd+Shift+R)"
echo -e "3. Clear browser cache"
echo -e "4. Check if the frontend is loading old cached JavaScript"
