# RepSetGo App - Production Deployment Information
## Deployed: January 3, 2026

---

## 🚀 **PRODUCTION URLs**

### **Backend API Server**
- **Base URL**: `https://repsetgo.abacusai.app`
- **API Documentation (Swagger)**: `https://repsetgo.abacusai.app/api-docs`
- **Health Check**: `https://repsetgo.abacusai.app/health`
- **Status**: ✅ LIVE

### **Admin Panel**
- **URL**: `https://repsetgo.abacusai.app/admin/login.html`
- **Purpose**: Platform administrator interface (user management, system monitoring)
- **Status**: ✅ LIVE

### **PT Admin Panel**
- **URL**: `https://repsetgo.abacusai.app/pt-admin`
- **Purpose**: Personal Trainer management interface
- **Status**: ✅ LIVE

### **Mobile App (Web Preview)**
- **URL**: Access via the Abacus.AI platform app viewer
- **Web Version**: Can be accessed through the React Native web build
- **Status**: ✅ LIVE

### **Mobile App (iOS/Android via Expo Go)**
- **Setup**: Scan QR code from Abacus.AI platform
- **Expo Go Required**: Download from App Store or Google Play
- **Status**: ✅ READY FOR TESTING

---

## 🔐 **Access Credentials**

### **Test User Account**
For testing the mobile app:
- **Email**: `test@repsetgo.uk` (or create new account via signup)
- **Password**: Set during registration

### **Admin Account**
To create an admin account, run:
```bash
cd /home/ubuntu/repsetgo_app/nodejs_space
ts-node create_admin.ts
```

### **PT Admin Account**
To create a PT admin account, run:
```bash
cd /home/ubuntu/repsetgo_app/nodejs_space
ts-node create_pt_admin.ts
```

---

## 📱 **Mobile App Features**

### **Core Features**
1. **Workout Tracking**
   - Custom workouts with resistance, cardio, and stretching exercises
   - RepSetGo pre-built workouts with exercise modifiers (dropsets, supersets, etc.)
   - Rest timer with audio notifications
   - Workout completion screen with stats and sharing

2. **Program System**
   - 3 professional 6-week programs (Beginner, Hypertrophy, Powerlifting)
   - Weekly progression tracking
   - Exercise-specific warm-ups and cool-downs
   - Tailored workout advice for each session

3. **Exercise Library**
   - 109 total exercises:
     - 67 resistance exercises (11 bodyweight, 5 olympic, 51 strength)
     - 15 cardio exercises (treadmill, bike, rower, etc.)
     - 27 stretching exercises
   - Type-specific input fields (weight/reps, duration/distance, duration/hold)
   - Exercise picker with category tabs

4. **Nutrition System**
   - TDEE calculator with goals (maintenance, cutting, bulking)
   - Meal tracking with barcode scanner
   - AI-powered meal suggestions ("RepSetGo Prep Chef")
   - Recipe generation with servings scaler
   - Favorite recipes and PDF export
   - Grocery list generator

5. **Progress & Achievements**
   - Body weight tracking
   - 37 achievement badges with progress bars:
     - 8 workout streak badges
     - 21 cardio badges (distance and time based)
     - 8 flexibility badges
   - Workout history and statistics

6. **Assessment System**
   - 1RM calculator for compound lifts
   - Program recommendations based on assessment
   - Progress tracking over time

### **User Preferences**
- Weight units (kg/lbs)
- Distance units (km/miles)
- Speed units (km/h or mph)
- Fitness goals (lose weight, gain muscle, improve fitness)
- Activity level (sedentary to very active)

---

## 🛠️ **Technical Architecture**

### **Backend Stack**
- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL (Abacus.AI hosted)
- **Authentication**: JWT tokens
- **API Documentation**: Swagger/OpenAPI
- **Hosting**: Abacus.AI platform

### **Frontend Stack**
- **Framework**: React Native with Expo
- **Language**: TypeScript
- **UI Library**: react-native-paper (Material Design)
- **Navigation**: React Navigation
- **State Management**: React Context + Hooks
- **Storage**: expo-secure-store (mobile), localStorage (web)

### **Database Schema**
Key tables:
- `User` - User accounts and profiles
- `Workout` - Workout templates and completed workouts
- `WorkoutExercise` - Exercises within workouts
- `ExerciseSet` - Individual sets with weight/reps/duration/distance
- `WorkoutProgram` - 6-week structured programs
- `ProgramAssignment` - User enrollments in programs
- `NutritionGoal` - User nutrition targets
- `Meal` - Logged meals
- `Badge` - Achievement definitions
- `UserBadge` - Earned badges
- `ExerciseLibrary` - 109 exercises with metadata

---

## 🔄 **Deployment Process**

### **Current Setup**
- **Backend**: Deployed to `repsetgo.abacusai.app` via Abacus.AI platform
- **Frontend**: Built as React Native web bundle, served via Abacus.AI CDN
- **Database**: Abacus.AI managed PostgreSQL

### **Benefits of Abacus.AI Deployment**
✅ **Proper Cache-Busting**: No stale JavaScript bundles
✅ **Instant Updates**: Hard refresh works immediately
✅ **Real-time Logs**: Backend logs accessible via platform
✅ **Auto-scaling**: Handles traffic spikes automatically
✅ **Zero DevOps**: No server management required
✅ **Built-in CDN**: Fast global content delivery

### **Previous Issues (Resolved)**
❌ **Custom Domain Caching**: Cloudflare CDN cached too aggressively
❌ **Stale Bundles**: Old JavaScript persisted despite hard refresh
❌ **Slow Updates**: Changes took minutes to appear

---

## 🐛 **Current Debug Session**

### **Issue Under Investigation**
Program workout exercises showing:
1. Duplicate exercises in workout summary
2. All resistance exercises with 0 sets
3. Warm-up/cool-down exercises appearing as resistance exercises

### **Debug Logging Enabled**
Extensive logging added to trace data transformation:
- After `addWorkoutStructure()` - shows raw exercise data
- During mapping - shows type field at every step
- After mapping - shows final output

### **Next Steps**
1. Test program workout on production URL
2. Check DevTools Console for backend logs
3. Identify exact point where type field is lost
4. Apply targeted fix

**Debug logs to collect**:
```
🏋️ [Backend] After addWorkoutStructure, exercise count: ??
  [0] Treadmill Jog: { name: '...', type: '...', sets: ? }

[Mapping 0] Exercise: Treadmill Jog
  Raw ex.type: "???" (typeof: ???)
  → Final exerciseType: "???"

🏋️ [Backend] After mapping, exercise count: ??
  [0] Treadmill Jog: { type: '???', sets_count: ? }
```

---

## 📊 **API Endpoints**

Full documentation available at: `https://repsetgo.abacusai.app/api-docs`

### **Key Endpoints**

**Authentication**
- `POST /auth/register` - Create new user account
- `POST /auth/login` - Login and get JWT token
- `GET /auth/me` - Get current user profile
- `PATCH /auth/profile` - Update user profile

**Workouts**
- `GET /workouts` - List user workouts
- `POST /workouts` - Create new workout
- `GET /workouts/:id` - Get workout details
- `POST /workouts/:id/complete` - Mark workout as complete

**RepSetGo Workouts**
- `GET /repsetgo-workouts` - List all RepSetGo workouts
- `GET /repsetgo-workouts/for-me` - Get personalized recommendations
- `POST /repsetgo-workouts/:id/start` - Start a RepSetGo workout

**Programs**
- `GET /workout-programs` - List all programs
- `POST /workout-programs/:id/enroll` - Enroll in program
- `GET /workout-programs/my-program/today` - Get today's workout
- `PATCH /workout-programs/assignment/:id/progress` - Update progress

**Nutrition**
- `POST /nutrition/goals` - Set nutrition goals
- `GET /nutrition/goals` - Get current goals
- `POST /nutrition/meals` - Log a meal
- `GET /nutrition/meals/today` - Get today's meals
- `POST /nutrition/ai/meal-suggestions` - Get AI meal suggestions
- `POST /nutrition/ai/recipe` - Generate recipe

**Exercises**
- `GET /exercises` - List all exercises from library
- `GET /exercises/search` - Search exercises
- `GET /exercises/by-muscle-group` - Filter by muscle group

**Achievements**
- `GET /badges` - List all badges
- `GET /badges/user` - Get user's earned badges with progress

**Progress Tracking**
- `GET /streaks` - Get workout streak data
- `POST /streaks/update` - Update streak
- `GET /progress` - Get body weight progress
- `POST /progress` - Log weight entry

---

## 🧪 **Testing Checklist**

### **Backend Health Check**
- [ ] API documentation loads: `https://repsetgo.abacusai.app/api-docs`
- [ ] Health endpoint responds: `https://repsetgo.abacusai.app/health`
- [ ] CORS headers allow frontend domain
- [ ] JWT authentication works

### **Mobile App Core Features**
- [ ] User registration and login
- [ ] Onboarding flow with preferences
- [ ] Create custom workout
- [ ] Start RepSetGo workout
- [ ] Enroll in program and start today's workout
- [ ] Track nutrition and log meals
- [ ] View achievements and progress

### **Mobile App Edge Cases**
- [ ] Hard refresh loads latest code
- [ ] Exercise type fields render correctly (weight/reps, duration/distance, duration/hold)
- [ ] Warm-up and cool-down show correct types
- [ ] Program workouts have correct number of sets
- [ ] Badge progress bars display correctly
- [ ] Unit preferences persist across sessions

---

## 📞 **Support & Maintenance**

### **Logs Access**
- **Production Logs**: Available via Abacus.AI platform logs viewer
- **Local Development**: `yarn start:dev` in nodejs_space directory

### **Database Access**
- **Prisma Studio**: `npx prisma studio` in nodejs_space directory
- **Migrations**: `npx prisma migrate deploy` to apply migrations

### **Common Issues**

**Issue**: Frontend shows old code after deployment
**Solution**: Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)

**Issue**: API calls fail with CORS error
**Solution**: Check backend logs, verify CORS configuration allows frontend domain

**Issue**: JWT token expired
**Solution**: User needs to logout and login again

**Issue**: Exercise types not displaying correctly
**Solution**: Check backend logs for type field during mapping, verify database has type field populated

---

## 🎯 **Next Development Priorities**

### **High Priority**
1. Fix program workout exercise type/sets issue (current debug session)
2. Add exercise video integration (109 videos ready)
3. Implement social features (workout sharing, friend leaderboards)

### **Medium Priority**
4. Add workout templates library
5. Implement rest day tracking
6. Add nutrition meal planning calendar
7. Create progress photos feature

### **Low Priority**
8. Add Apple Health / Google Fit integration
9. Implement workout reminders/notifications
10. Create workout analytics dashboard

---

## 📝 **Change Log**

### **January 3, 2026 - Production Deployment**
- ✅ Migrated from custom subdomain to Abacus.AI domain
- ✅ Updated all API URLs to production endpoints
- ✅ Added extensive debug logging for exercise type investigation
- ✅ Removed duplicate `exerciseName` fields from warm-up/cool-down
- ✅ Deployed backend to `repsetgo.abacusai.app`
- ✅ Rebuilt frontend with production API URLs

### **Previous Sessions**
- ✅ Implemented 109-exercise library with cardio and stretching
- ✅ Created 3 professional 6-week programs
- ✅ Added 37 achievement badges with progress tracking
- ✅ Implemented comprehensive nutrition system with AI
- ✅ Built workout completion screen with sharing
- ✅ Created assessment flow for 1RM calculation
- ✅ Added RepSetGo workouts with exercise modifiers
- ✅ Implemented unit preferences (kg/lbs, km/miles)
- ✅ Added AAA contrast accessibility improvements
- ✅ Complete unicode removal and branding consistency

---

## End of Documentation

**For any questions or issues, check the backend logs and API documentation first.**
**All URLs are now persistent and cache-free! 🎉**
