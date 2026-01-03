# RepSetGo App - Pre-Build Checklist
## MANDATORY checks before every build

---

## ✅ **Checklist**

### **1. Backend Health**
- [ ] Backend is running on localhost:3000
- [ ] `/health` endpoint returns 200 (if exists)
- [ ] `/auth/login` endpoint returns 400/401 (not 404)
- [ ] `/auth/register` endpoint returns 400/401 (not 404)

### **2. CORS Configuration**
- [ ] CORS headers present in OPTIONS response
- [ ] `Access-Control-Allow-Origin` includes preview domain
- [ ] `Access-Control-Allow-Methods` includes POST
- [ ] `Access-Control-Allow-Headers` includes Content-Type

### **3. Frontend Configuration**
- [ ] `API_BASE_URL` in `src/constants/api.ts` is correct
- [ ] API URL matches deployed backend
- [ ] No old/wrong API URLs in code

### **4. Build Artifacts**
- [ ] Old cache cleared: `.expo`, `dist`, `node_modules/.cache`
- [ ] Fresh build generated
- [ ] Built bundle contains correct API URL
- [ ] Built bundle has recent timestamp

### **5. Deployed Backend**
- [ ] Deployed backend is accessible
- [ ] `/auth/login` endpoint works on deployed URL
- [ ] CORS configured correctly on deployed backend

---

## 🛠️ **Automated Check Script**

Run before every build:
```bash
cd /home/ubuntu/repsetgo_app
./pre-build-checks.sh
```

This script automatically validates:
- ✅ Backend server status
- ✅ Auth endpoints existence
- ✅ CORS configuration
- ✅ Frontend API URL
- ✅ Deployed backend health
- ✅ Built bundle status

---

## 🐞 **Common Issues & Fixes**

### **Issue 1: CORS Error in Browser**
**Symptoms:**
```
Access to XMLHttpRequest at 'https://...preview.abacusai.app/auth/login' 
from origin 'https://...-8081.preview.abacusai.app' has been blocked by CORS policy
```

**Diagnosis:**
```bash
curl -X OPTIONS https://BACKEND_URL/auth/login \
  -H "Origin: https://FRONTEND_URL" \
  -H "Access-Control-Request-Method: POST" \
  -v 2>&1 | grep -i access-control
```

**Expected Output:**
```
access-control-allow-origin: https://FRONTEND_URL
access-control-allow-methods: GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS
```

**Fix:**
1. Check `main.ts` CORS configuration
2. Ensure origin callback returns `callback(null, true)`
3. Rebuild and redeploy backend

---

### **Issue 2: 404 Not Found on Login**
**Symptoms:**
```
POST https://...preview.abacusai.app/auth/login net::ERR_FAILED 404 (Not Found)
```

**Diagnosis:**
```bash
curl -X POST https://BACKEND_URL/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test","password":"test"}' \
  -w "\nHTTP_CODE:%{http_code}"
```

**Expected Output:**
```
{"message":"Invalid credentials","error":"Unauthorized","statusCode":401}
HTTP_CODE:401
```

**Fix:**
1. Verify auth module is properly imported in `app.module.ts`
2. Check auth controller routes with `@Controller('auth')`
3. Rebuild backend with `yarn build`
4. Restart backend

---

### **Issue 3: Browser Caching Old JavaScript**
**Symptoms:**
- Backend works fine with curl
- CORS works fine with curl
- But browser shows 404 or old behavior

**Diagnosis:**
```bash
# Check bundle age
ls -lht nodejs_space/public/app/_expo/static/js/web/*.js | head -1

# Check API URL in bundle
grep -o "https://[^\"]*abacusai\.app" nodejs_space/public/app/_expo/static/js/web/*.js
```

**Fix:**
1. **Clear frontend cache:**
```bash
cd react_native_space
rm -rf .expo dist node_modules/.cache
```

2. **Add cache-busting headers** (already done in `main.ts`):
```typescript
app.use('/app', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  next();
});
```

3. **Rebuild everything:**
```bash
# Backend
cd nodejs_space
yarn build

# Frontend
cd ../react_native_space
npx expo export --platform web --output-dir ../nodejs_space/public/app
```

4. **User must hard refresh:**
- Chrome/Edge: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Firefox: `Ctrl+F5`
- Safari: `Cmd+Option+R`
- Or clear browser cache completely

---

### **Issue 4: Wrong API URL in Frontend**
**Symptoms:**
- Frontend tries to reach wrong backend URL
- Errors show old domain

**Diagnosis:**
```bash
grep -r "API_BASE_URL" react_native_space/src/constants/api.ts
```

**Expected Output:**
```typescript
export const API_BASE_URL = 'https://1738d1babb.na103.preview.abacusai.app';
```

**Fix:**
1. Update `react_native_space/src/constants/api.ts`
2. Clear cache and rebuild frontend
3. User must hard refresh browser

---

## 📝 **Build Workflow**

### **Correct Build Order:**

1. **Run Pre-Build Checks:**
```bash
./pre-build-checks.sh
```

2. **If checks fail, fix issues first!**

3. **Clear caches:**
```bash
cd react_native_space
rm -rf .expo dist node_modules/.cache
```

4. **Build backend:**
```bash
cd ../nodejs_space
yarn build
```

5. **Build frontend:**
```bash
cd ../react_native_space
npx expo export --platform web --output-dir ../nodejs_space/public/app
```

6. **Run post-build verification:**
```bash
./test-login-cors.sh
```

7. **Save checkpoint only if all checks pass**

---

## ⚠️ **Critical Reminders**

1. **Never skip pre-build checks** - They prevent wasting credits
2. **Always test login flow** before marking as complete
3. **Browser cache is evil** - Warn users to hard refresh
4. **CORS must be configured** on both local and deployed backend
5. **Cache-busting headers** prevent browser caching issues

---

## 📊 **Testing After Deployment**

### **Manual Test Flow:**

1. **Open browser in incognito/private mode** (fresh start)
2. **Navigate to preview URL**
3. **Open DevTools** (F12) → Network tab
4. **Clear browser cache** (Ctrl+Shift+Delete)
5. **Hard refresh** (Ctrl+Shift+R)
6. **Try to login:**
   - Email: test@test.com
   - Password: test123
7. **Check Network tab** for:
   - ✅ OPTIONS request to `/auth/login` returns 204
   - ✅ POST request to `/auth/login` returns 401 (invalid credentials)
   - ❌ NOT 404 or CORS error

### **Automated Test:**
```bash
./test-login-cors.sh
```

---

## 📦 **Cache-Busting Strategy**

### **Backend (NestJS)**
- ✅ Added in `main.ts`
- Sends `Cache-Control: no-store` for `/app` routes
- Sends `Cache-Control: no-store` for `/api-docs`

### **Frontend (Expo)**
- ✅ Expo generates unique bundle names with hashes
- Example: `index-458aa5523ab494a43e829346a94df992.js`
- Each build = new hash = new filename

### **Browser**
- ⚠️ Can still cache `index.html`
- ⚠️ Can still cache old JS if not hard-refreshed
- ⚠️ Service workers can cache aggressively
- **Solution:** Always tell users to hard refresh

---

## 🧰 **Debugging Checklist**

If user reports CORS or 404 errors:

1. **[ ] Run automated tests:**
```bash
./pre-build-checks.sh
./test-login-cors.sh
```

2. **[ ] Check actual error in browser console**
   - Copy exact error message
   - Check which URL it's trying to reach
   - Check HTTP status code

3. **[ ] Verify with curl:**
```bash
# Test the exact request browser is making
curl -X POST https://BACKEND_URL/auth/login \
  -H "Content-Type: application/json" \
  -H "Origin: https://FRONTEND_URL" \
  -d '{"email":"test","password":"test"}' \
  -v
```

4. **[ ] Check bundle timestamp:**
```bash
ls -lht nodejs_space/public/app/_expo/static/js/web/*.js
```

5. **[ ] Verify API URL in bundle:**
```bash
grep -o "https://[^\"]*abacusai\.app" nodejs_space/public/app/_expo/static/js/web/*.js
```

6. **[ ] Check if backend is running:**
```bash
curl http://localhost:3000/health
```

7. **[ ] Check deployed backend:**
```bash
curl https://BACKEND_URL/health
```

8. **[ ] If all checks pass but browser still fails:**
   - Browser cache issue
   - Tell user to hard refresh
   - Or open in incognito mode

---

## End of Checklist
