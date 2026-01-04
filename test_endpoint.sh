#!/bin/bash

echo "🌐 TESTING HTTP ENDPOINT"
echo "═══════════════════════════════════════════════════"
echo ""

# Login to get token
echo "🔐 Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"richard.dowman@live.com","password":"test123"}')

TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  echo "$LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Logged in successfully"
echo ""

# Get today's workout
echo "📋 Fetching today's workout..."
WORKOUT_RESPONSE=$(curl -s http://localhost:3000/workout-programs/todays-workout \
  -H "Authorization: Bearer $TOKEN")

echo "$WORKOUT_RESPONSE" | python3 -m json.tool | head -100

