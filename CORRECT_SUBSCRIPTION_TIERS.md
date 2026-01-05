# RepSetGo - CORRECT Subscription Tiers

## 🎯 **ACTUAL SUBSCRIPTION MODEL** (Confirmed by User)

---

## **FREE TIER**

### **Workouts** ⚠️ LIMITED
- ✅ **Blank Workouts**: Unlimited custom workouts
- ⚠️ **Saved Templates**: Up to 3 templates (can delete and add new ones)
- ❌ **RepSetGo Workouts**: NO ACCESS (Premium only)
- ❌ **Professional Programs**: NO ACCESS (Premium only)

### **Nutrition** ⚠️ LIMITED
- ⚠️ **AI Meal Generation**: 5 recipes per month
- ⚠️ **Recipe Storage**: 1 saved recipe only
- ❌ **7-Day Meal Planner**: NO ACCESS (Premium only)
- ⚠️ **Nutrition History**: Last 30 days only (older data hidden)

### **Progress** ⚠️ LIMITED
- ✅ **Weight Tracking**: Full access
- ✅ **Body Measurements**: Full access
- ⚠️ **Progress History**: Last 30 days only (graphs show 30-day window)
- ❌ **AI Smart Goal Suggestions**: NO ACCESS (Premium only)
- ❌ **Exercise Progression Tracking**: NO ACCESS (Premium only)

### **Goals & Achievements** ✅ FULL ACCESS
- ✅ **Goals**: Create and track all goal types
- ✅ **Badges**: Earn all 79 badges
- ✅ **Streaks**: Track weekly streaks

---

## **PREMIUM TIER** (£14.99/month or £149.99/year)

### **Workouts** ✅ UNLIMITED
- ✅ **Blank Workouts**: Unlimited
- ✅ **Saved Templates**: Unlimited templates
- ✅ **RepSetGo Workouts**: All 11 signature workouts with dropsets/supersets
- ✅ **Professional Programs**: All 5 programs (6-8 weeks each)

### **Nutrition** ✅ UNLIMITED
- ✅ **AI Meal Generation**: Unlimited recipes
- ✅ **Recipe Storage**: Unlimited saved recipes
- ✅ **7-Day Meal Planner**: Full access with grocery lists
- ✅ **Nutrition History**: Unlimited history (all time)

### **Progress** ✅ UNLIMITED
- ✅ **Weight Tracking**: Full access
- ✅ **Body Measurements**: Full access
- ✅ **Progress History**: Unlimited history (all time)
- ✅ **AI Smart Goal Suggestions**: Personalized recommendations
- ✅ **Exercise Progression Tracking**: Track PRs and progression over time

### **Goals & Achievements** ✅ FULL ACCESS
- ✅ **Goals**: Create and track all goal types
- ✅ **Badges**: Earn all 79 badges
- ✅ **Streaks**: Track weekly streaks

---

## 📊 **FEATURE COMPARISON TABLE**

| Feature | Free Tier | Premium Tier |
|---------|-----------|-------------|
| **Blank Workouts** | ✅ Unlimited | ✅ Unlimited |
| **Saved Templates** | ⚠️ 3 max | ✅ Unlimited |
| **RepSetGo Workouts** | ❌ None | ✅ All 11 |
| **Professional Programs** | ❌ None | ✅ All 5 |
| **AI Meal Generation** | ⚠️ 5/month | ✅ Unlimited |
| **Recipe Storage** | ⚠️ 1 recipe | ✅ Unlimited |
| **7-Day Meal Planner** | ❌ No | ✅ Yes |
| **Nutrition History** | ⚠️ 30 days | ✅ All time |
| **Weight/Measurements** | ✅ Yes | ✅ Yes |
| **Progress History** | ⚠️ 30 days | ✅ All time |
| **AI Goal Suggestions** | ❌ No | ✅ Yes |
| **Exercise Progression** | ❌ No | ✅ Yes |
| **Goals & Badges** | ✅ All | ✅ All |
| **Exercise Library** | ✅ 109 exercises | ✅ 109 exercises |

---

## 🚨 **FEATURES THAT NEED TO BE BUILT**

### **1. Template Limit Enforcement** (2-3 hours)
**Current State**: Unlimited templates for everyone
**Required**:
- Count user's templates in backend
- Return error if free user tries to save 4th template
- Show "3/3 templates" in UI with upgrade prompt
- Allow deletion to free up slots

**Files to Update**:
- `workouts.service.ts` - Add template count check
- `WorkoutsScreen.tsx` - Show template count for free users
- API response with `templates_used` and `templates_limit`

---

### **2. Nutrition History 30-Day Limit** (3-4 hours)
**Current State**: Shows all nutrition history
**Required**:
- Filter nutrition logs to last 30 days for free users
- Show "Viewing last 30 days" message
- Upgrade prompt: "Unlock full history with Premium"
- Keep data in database (don't delete), just hide in UI/API

**Files to Update**:
- `nutrition.service.ts` - Add date filtering for free tier
- `NutritionScreen.tsx` - Show limited history warning
- Calendar view limited to 30 days

---

### **3. Progress History 30-Day Limit** (3-4 hours)
**Current State**: Shows all progress history
**Required**:
- Filter weight/measurement graphs to last 30 days for free users
- Show "Viewing last 30 days" on graphs
- Upgrade prompt: "See your full progress with Premium"
- Keep historical data, just filter display

**Files to Update**:
- `ProgressScreen.tsx` - Limit graph data range
- Show date range indicator "Last 30 days"
- Add "View Full History" upgrade button

---

### **4. Exercise Progression Tracking** (5-6 hours) **NEW FEATURE**
**Current State**: Doesn't exist
**Required**:
- Track PRs (personal records) for each exercise
- Show progression graphs (weight over time per exercise)
- Volume tracking (sets × reps × weight)
- "Best Sets" history
- Premium-only feature

**Implementation**:
- New table: `exercise_progression` (user_id, exercise_id, date, weight, reps, volume)
- New screen: `ExerciseProgressionScreen.tsx`
- Accessible from workout history
- Charts showing weight progression
- PR badges/celebrations

---

### **5. RepSetGo Workouts Gate** ⚠️ CRITICAL
**Current State**: Available to everyone (INCORRECT)
**Required**:
- Hide RepSetGo button for free users
- Show lock icon with "Premium Feature"
- Paywall modal if tapped
- Only Premium/Trial users can access

**Files to Update**:
- `WorkoutsScreen.tsx` - Conditional rendering based on subscription
- `useSubscription()` hook to check tier

---

### **6. Professional Programs Gate** ⚠️ CRITICAL
**Current State**: Available to everyone (INCORRECT)
**Required**:
- Hide Programs tab for free users OR show locked state
- Show "5 Premium Programs" with lock icons
- Paywall modal if tapped
- Only Premium/Trial users can access

**Files to Update**:
- `WorkoutsScreen.tsx` - Gate programs section
- `ProgramsScreen.tsx` - Show paywall for free users

---

### **7. AI Smart Goal Suggestions Gate** ⚠️ CRITICAL
**Current State**: Available to everyone (INCORRECT)
**Required**:
- Hide "Smart Suggestions" banner for free users
- Show "Unlock AI Suggestions" upgrade card
- Only Premium/Trial users see recommendations

**Files to Update**:
- `EnhancedGoalsScreen.tsx` - Conditional render based on tier (line 508)

---

### **8. 7-Day Meal Planner Gate** ⚠️ CRITICAL
**Current State**: Available to everyone (INCORRECT)
**Required**:
- Show locked state in Nutrition tab
- Paywall modal if tapped
- Only Premium/Trial users can generate meal plans

**Files to Update**:
- `NutritionScreen.tsx` - Gate meal planner button
- `MealPlannerScreen.tsx` - Check subscription at entry

---

## 🛠️ **IMPLEMENTATION PRIORITY**

### **Phase 1: Critical Gates** (4-5 hours) ⚠️ HIGH PRIORITY
1. RepSetGo Workouts gate
2. Professional Programs gate
3. AI Smart Goal Suggestions gate
4. 7-Day Meal Planner gate

**Why First**: These features are currently accessible to free users but shouldn't be!

---

### **Phase 2: Template Limits** (2-3 hours)
5. Enforce 3 template limit for free tier
6. Show template count in UI
7. Deletion flow

**Why Second**: Prevents free users from hoarding unlimited templates

---

### **Phase 3: History Limits** (6-8 hours)
8. Nutrition history 30-day filter
9. Progress history 30-day filter
10. Upgrade prompts on graphs

**Why Third**: Data is still saved, just filtered display

---

### **Phase 4: New Feature** (5-6 hours)
11. Exercise Progression Tracking (Premium feature)

**Why Last**: New feature, not fixing existing access issue

---

## 📝 **CODE CHANGES NEEDED**

### **Backend (`subscriptions.service.ts`)**

Update limits:
```typescript
private readonly FREE_AI_GENERATIONS_PER_MONTH = 5; // ✅ Correct
private readonly FREE_RECIPE_SLOTS = 1; // ✅ Correct
private readonly FREE_TEMPLATE_SLOTS = 3; // ❌ ADD THIS
private readonly FREE_HISTORY_DAYS = 30; // ❌ ADD THIS
```

New method:
```typescript
async canAccessFeature(userId: string, feature: string): Promise<boolean> {
  const hasPremium = await this.hasPremiumAccess(userId);
  
  const premiumFeatures = [
    'repsetgo_workouts',
    'professional_programs',
    'meal_planner',
    'ai_goal_suggestions',
    'exercise_progression',
    'unlimited_history',
  ];
  
  if (premiumFeatures.includes(feature)) {
    return hasPremium;
  }
  
  return true; // Free features
}
```

---

### **Frontend (`SubscriptionContext.tsx`)**

Add feature gates:
```typescript
interface SubscriptionContextType {
  // ... existing
  canAccessRepSetGo: boolean;
  canAccessPrograms: boolean;
  canAccessMealPlanner: boolean;
  canAccessGoalSuggestions: boolean;
  canAccessProgressionTracking: boolean;
  templatesUsed: number;
  templatesLimit: number;
  canSaveTemplate: boolean;
  historyDaysLimit: number | null; // null = unlimited
}
```

---

## 🎯 **ESTIMATED TOTAL TIME**

- **Phase 1** (Critical Gates): 4-5 hours ⚠️
- **Phase 2** (Template Limits): 2-3 hours
- **Phase 3** (History Limits): 6-8 hours
- **Phase 4** (Exercise Progression): 5-6 hours

**Total**: ~17-22 hours to implement full subscription model

---

## ✅ **WHAT'S CORRECT NOW**

- ✅ AI meal generation limit (5/month)
- ✅ Recipe storage limit (1 recipe)
- ✅ Free trial (7 days)
- ✅ Stripe integration
- ✅ Pricing (£14.99/month, £149.99/year)

---

## ❌ **WHAT'S WRONG NOW**

- ❌ RepSetGo workouts accessible to free users
- ❌ Professional programs accessible to free users
- ❌ AI goal suggestions accessible to free users
- ❌ 7-day meal planner accessible to free users
- ❌ Unlimited templates for free users
- ❌ Unlimited nutrition history for free users
- ❌ Unlimited progress history for free users
- ❌ Exercise progression tracking doesn't exist yet

---

## 🚀 **NEXT STEPS**

**OPTION A: Fix Subscription Gates Now** (~17-22 hours)
Implement all 8 features above to enforce correct free/premium split

**OPTION B: Launch Priorities First, Then Gates**
1. Privacy Policy (3-4h)
2. Feedback System (2-3h)
3. Admin Panel (5-6h)
4. Then fix subscription gates (17-22h)

**OPTION C: Fix Critical Gates Only** (~4-5 hours)
Just Phase 1 (gate the 4 premium features), defer limits/history to post-launch

---

## 💡 **MY RECOMMENDATION**

**Do OPTION C: Fix Critical Gates (4-5 hours)**

Why:
- Prevents free users from accessing premium features (biggest revenue risk)
- Quick to implement (just conditional rendering + subscription checks)
- Can defer template/history limits to post-launch
- Keeps launch timeline reasonable

Then:
- Privacy Policy → Feedback → Admin Panel → Launch
- Post-launch: Add template limits, history limits, exercise progression

**What do you think?** 🎯
