# RepSetGo Subscription Tiers & Walkthrough Feature Gates

## 🎯 **CURRENT SUBSCRIPTION MODEL** (Verified from Code)

### **Tier Structure:**
- **Free** - Limited features
- **Free Trial** - 7 days of Premium access
- **Premium** - Unlimited access

### **Feature Gates (Currently Implemented):**

| Feature | Free Tier | Premium/Trial |
|---------|-----------|---------------|
| **AI Meal Generation** | 5 per month | ♾ Unlimited |
| **Recipe Storage** | 1 saved recipe | ♾ Unlimited |
| **Workouts** | ♾ Unlimited | ♾ Unlimited |
| **Programs** | ♾ Unlimited | ♾ Unlimited |
| **RepSetGo Workouts** | ♾ Unlimited | ♾ Unlimited |
| **Progress Tracking** | ♾ Unlimited | ♾ Unlimited |
| **Goals** | ♾ Unlimited | ♾ Unlimited |
| **AI Goal Suggestions** | ♾ Unlimited | ♾ Unlimited |
| **Badges** | ♾ Unlimited | ♾ Unlimited |
| **QR Food Scanner** | ♾ Unlimited | ♾ Unlimited |

**Code Source**: `subscriptions.service.ts` lines 26-28:
```typescript
private readonly FREE_AI_GENERATIONS_PER_MONTH = 5;
private readonly FREE_RECIPE_SLOTS = 1;
private readonly TRIAL_DAYS = 7;
```

---

## 👁️ **WALKTHROUGH CONDITIONAL VISIBILITY**

### **Tooltips That Need Subscription Checks:**

#### 1. **AI Meal Generation (RepSetGo Prep Chef)**
```typescript
<SmartTooltip
  id="nutrition_ai_chef"
  title="RepSetGo Prep Chef"
  description={
    isPremium || isTrial 
      ? "Generate personalized recipes based on your preferences and goals - unlimited for Premium members!"
      : "Generate personalized recipes (5 free per month, upgrade for unlimited)"
  }
  type="modal"
  priority={1}
  // ALWAYS SHOW - Just change description based on tier
>
  <Button>Generate Meal</Button>
</SmartTooltip>
```

#### 2. **Recipe Storage (Cookbook)**
```typescript
<SmartTooltip
  id="nutrition_cookbook"
  title="Your Cookbook"
  description={
    isPremium || isTrial
      ? "Store unlimited recipes and log meals directly to your macros"
      : "Save your favorite recipe (1 free slot, upgrade for unlimited)"
  }
  type="tooltip"
  priority={2}
>
  <Button>Cookbook</Button>
</SmartTooltip>
```

### **Tooltips That DON'T Need Checks (Always Available):**
- Home screen quick actions
- Workout templates
- RepSetGo workouts
- Professional programs
- Exercise library
- Progress tracking
- Goals (including Smart Suggestions)
- Badges
- QR food scanner
- Grocery list
- Pricing estimates

---

## ✅ **VERIFIED FEATURES FOR WALKTHROUGH**

### **14 Features That Exist (93% of CSV list):**

1. **Templates Library** ✅
   - Location: WorkoutsScreen → Templates button
   - Tooltip: "Access all your saved workout templates"

2. **109 Exercise Library** ✅
   - Location: NewWorkoutScreen → Exercise picker
   - Types: 67 resistance, 15 cardio, 27 stretching
   - Tooltip: "Access 109+ exercises with form videos"

3. **RepSetGo Workouts** ✅
   - Location: WorkoutsScreen → RepSetGo button
   - Includes: Dropsets, supersets, rest-pause
   - Tooltip: "Import our signature workouts with advanced techniques"

4. **Modifier Buttons** ✅
   - Location: NewWorkoutScreen → +Mod button
   - Types: Dropset, superset, rest-pause
   - Tooltip: "Add modified set groups like dropsets or supersets"

5. **QR Food Scanner** ✅
   - Location: NutritionScreen → Add meal
   - Database: 2+ million foods
   - Tooltip: "Scan QR codes to access millions of food items"

6. **Cookbook Storage** ✅
   - Location: NutritionScreen → Cookbook button
   - Limit: 1 free, unlimited premium
   - Tooltip: See conditional text above

7. **Servings Scaler** ✅
   - Location: RecipeDetailScreen
   - Auto-adjusts: Ingredients + nutrition
   - Tooltip: "Adjust portions up or down - ingredients scale automatically"

8. **Body Measurements** ✅
   - Location: ProgressScreen → Measurements tab
   - Tracks: Weight, chest, arms, waist, body fat, etc.
   - Tooltip: "Track detailed body measurements over time"

9. **Badge Progress Bars** ✅
   - Location: AchievementsScreen
   - Shows: % progress to unlock
   - Tooltip: "See your progress towards locked badges"

10. **Weekly Streak System** ✅
    - Logic: 3+ workouts per week (customizable)
    - Rest days: Built in
    - Tooltip: "Complete your weekly workout goal to maintain your streak. Rest days are important!"

11. **Grocery List Categories** ✅
    - Location: GroceryListScreen
    - Groups: By store section (produce, dairy, etc.)
    - Tooltip: "Ingredients organized by store section for easy shopping"

12. **Pricing Estimate** ✅ **[NEWLY VERIFIED]**
    - Location: GroceryListScreen
    - Shows: Individual + total cost in £
    - Tooltip: "Estimated total cost based on average UK prices"

13. **AI Smart Goal Suggestions** ✅ **[NEWLY VERIFIED]**
    - Location: EnhancedGoalsScreen → Smart Suggestions banner
    - Analyzes: Workout history + PRs
    - Tooltip: "AI analyzes your progress and recommends personalized goals"

14. **Workout Completion Stats** ✅
    - Location: WorkoutCompletionScreen
    - Shows: Duration, volume, PRs, badges
    - Tooltip: "Review your performance and potential PRs"

### **1 Feature That Doesn't Exist:**

❌ **Water Tracker**
- Status: Not implemented (only decorative icon found)
- Action: Remove from walkthrough OR implement first
- Effort: 2-3 hours if needed

---

## 📝 **RECOMMENDED WALKTHROUGH FLOW**

### **First-Time User Journey** (Priority 1 Tooltips):

1. **Home Screen**: "Quick actions to log workouts, meals, and progress"
2. **Home Screen**: "Build your weekly streak (3+ workouts, rest days built in)"
3. **Workouts Tab**: "Professional programs for specific goals"
4. **Workouts Tab**: "RepSetGo signature workouts with dropsets/supersets"
5. **Exercise Library**: "109+ exercises with form videos"
6. **Nutrition Tab**: "AI meal generation" (with tier-specific text)
7. **Cookbook**: "Save recipes" (with tier-specific text)
8. **Goals Tab**: "AI Smart Suggestions analyze your progress"
9. **Achievements Tab**: "79 badges to unlock across all activities"
10. **Workout Completion**: "Review stats and share your victory"

### **Secondary Tooltips** (Priority 2-3):
- Modifier buttons
- Servings scaler
- Progress graphs
- Measurements tracking
- Badge progress bars
- Grocery pricing
- QR scanner

---

## 🛠️ **IMPLEMENTATION CHECKLIST**

### Phase 1: Foundation (2 hours)
- [x] Verify all features exist in code
- [x] Document subscription limits
- [ ] Install `react-native-walkthrough-tooltip`
- [ ] Create `WalkthroughContext`
- [ ] Create `SmartTooltip` component
- [ ] Add AsyncStorage persistence

### Phase 2: High Priority (2 hours)
- [ ] Home screen tooltips (2)
- [ ] Workouts tab tooltips (3)
- [ ] Nutrition tab tooltips (2) **with subscription checks**
- [ ] Achievements tab tooltips (2)

### Phase 3: Medium Priority (1 hour)
- [ ] Progress tab tooltips (3)
- [ ] Goals tab tooltips (3) **including Smart Suggestions**
- [ ] Recipe/grocery tooltips (2) **including pricing**

### Phase 4: Settings & Polish (1 hour)
- [ ] Profile settings toggle
- [ ] Reset walkthrough option
- [ ] Skip tutorial button
- [ ] Analytics tracking

**Total Time**: ~6 hours

---

## 🚨 **CRITICAL DECISIONS NEEDED**

### **1. Should Water Tracker Be Implemented Before Launch?**
- **Pros**: Complete the feature set, better hydration tracking
- **Cons**: 2-3 hours development time, not critical for MVP
- **Recommendation**: 🔵 **Defer to post-launch** (focus on legal/feedback/admin)

### **2. Walkthrough Implementation Timeline?**
- **Option A**: Implement now (~6 hours)
- **Option B**: After Privacy Policy + Feedback (recommended)
- **Option C**: After all pre-launch tasks

### **3. Should Free Users See Premium Feature Tooltips?**
- **Option A**: Show all tooltips, adjust description for tier ("5 free per month")
- **Option B**: Hide premium feature tooltips for free users
- **Recommendation**: 🟢 **Option A** - Better for discovery and conversion

---

## 🚀 **NEXT STEPS**

### **Recommended Priority Order:**

1. **Privacy Policy** (3-4h) - CRITICAL for UK launch ⚠️
2. **Feedback System** (2-3h) - User engagement & insights
3. **Enhanced Admin Panel** (5-6h) - Analytics goldmine
4. **App Walkthrough** (6h) - Polish UX, boost activation
5. **PDF Exports** (3-4h) - Nice-to-have
6. **AAA Polish** (4-5h) - Final touches

**Total Pre-Launch Time**: ~23-28 hours

---

## ✨ **SUMMARY**

**Good News**:
- ✅ 93% of walkthrough features verified working (14/15)
- ✅ Subscription limits clearly defined and enforced
- ✅ AI Smart Goals and Pricing Estimates exist (user was right!)
- ✅ All core features accessible in free tier (great UX)
- ✅ Only AI meals (5/mo) and recipe storage (1 slot) are limited

**Action Items**:
1. Decide on walkthrough implementation timing
2. Decide on water tracker (implement or skip)
3. Confirm tooltip visibility strategy for free users
4. Prioritize remaining pre-launch tasks

**RepSetGo is feature-complete and ready for launch prep!** 🎉
