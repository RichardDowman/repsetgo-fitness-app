# Answers to CSV Questions & Clarifications

## ❓ Your Questions from CSV:

### 1. **"Water Tracker - Do we even have this feature?"**
**Answer**: ❌ **NO** - Not implemented
- Only found one water icon in RecipeDetailScreen (decorative)
- No water logging functionality exists
- **Action**: Remove from walkthrough OR implement feature first

---

### 2. **"Servings Scaler - I'm not sure if we have this?"**
**Answer**: ✅ **YES** - Fully implemented in RecipeDetailScreen.tsx
- Users can increase/decrease servings
- Ingredients auto-adjust with multiplier
- Nutrition macros scale proportionally
- **Location**: Recipe Detail → "Servings" section (line 402-406)

---

### 3. **"Streak System - 3x per week logic?"**
**Answer**: ✅ **CORRECT** - Weekly goal-based system

**How It Works**:
- **Week Period**: Sunday to Saturday
- **Default Goal**: 3 workouts per week (customizable in profile)
- **Rest Days**: BUILT IN - You don't need to workout every day!
- **Streak Rules**:
  - ✅ Hit your goal → Streak continues
  - ❌ Miss your goal → Streak resets to 0
  - ⚠️ Risk warning if 2 days left and goal not met

**Updated Tooltip Text**:
```
Title: "Build Your Streak"
Description: "Complete your weekly workout goal (default 3x per week) to maintain your streak. Rest days are important and built into the system!"
```

**User Messages**:
- "3 of 3 workouts complete - Great week! Rest days are important too."
- "2 of 3 workouts done - 1 more to keep your streak alive!"
- "⚠️ 2 days left - Complete 2 workouts to maintain your streak!"

**Technical File**: `nodejs_space/src/users/weekly-streak.service.ts`

---

### 4. **"Pricing Estimate - New feature mentioned"**
**Answer**: ❌ **NOT IMPLEMENTED** - Future feature
- You mentioned: "We estimate the total cost of the ingredients based on your weekly meal plan"
- **Action**: Remove from walkthrough until implemented
- **Implementation Note**: Would require:
  - Ingredient price database (by region)
  - Grocery list total calculation
  - Currency display (£ for UK)

---

### 5. **"AI Smart Goal Suggestions - New feature"**
**Answer**: ❌ **NOT IMPLEMENTED** - Future feature
- You mentioned: "Use our AI to analyse your existing lifts and recommend your next goals automatically"
- **Action**: Remove from walkthrough until implemented
- **Implementation Note**: Would require:
  - Analysis of user's PR history
  - Progression algorithms (e.g., 5% increase for upper body, 10% for lower body)
  - AI endpoint to generate smart goals

---

## 🔒 Subscription Tier Clarifications Needed

### **Which features are Premium only?**
Please confirm subscription gates for:

1. **Professional Programs** (5 programs)
   - [ ] Free tier: Yes
   - [ ] Basic tier: Yes
   - [ ] Pro tier: Yes

2. **AI Meal Generation** (RepSetGo Prep Chef)
   - [ ] Free tier: Limited (X meals/day)?
   - [ ] Basic tier: Limited?
   - [ ] Pro tier: Unlimited?

3. **RepSetGo Workouts** (dropsets/supersets)
   - [ ] Free tier: Yes
   - [ ] Basic tier: Yes
   - [ ] Pro tier: Yes

4. **Advanced Analytics** (if any)
   - [ ] Free tier: No
   - [ ] Basic tier: ?
   - [ ] Pro tier: Yes

**This is CRITICAL for walkthrough implementation** - We need to know which tooltips to conditionally show!

---

## ✅ Verified Features (All Exist):

1. ✅ Templates Library
2. ✅ Exercise Library (109 exercises)
3. ✅ RepSetGo Workouts
4. ✅ Modifier Buttons (dropsets, supersets)
5. ✅ QR Food Scanner
6. ✅ Cookbook Storage
7. ✅ Servings Scaler
8. ✅ Body Measurements
9. ✅ Badge Progress Bars
10. ✅ Weekly Streak System
11. ✅ Grocery List (with category grouping)
12. ✅ Recipe Sharing
13. ✅ Workout Completion Stats

---

## 📄 Updated CSV (Clean Version)

**Features to REMOVE from walkthrough** (don't exist yet):
- ❌ Water Tracker
- ❌ Pricing Estimate
- ❌ AI Smart Goal Suggestions

**Features to ADD clarifications**:
- ✅ Streak System → Add weekly goal explanation
- ✅ Servings Scaler → Confirmed working
- ✅ Templates → Changed from "Programs" (correct)

---

## 🛠️ Action Items Before Implementation:

### Critical Questions to Answer:
1. **Subscription tier gates** - Which features are locked behind Basic/Pro?
2. **Decide**: Implement missing features (water, pricing, AI goals) OR remove from walkthrough?
3. **Streak explanation** - Approve updated tooltip text?

### Optional Enhancements:
1. **Water Tracker** - Quick add (2-3 hours)
   - Simple counter (glasses/liters)
   - Daily goal tracking
   - Add to nutrition dashboard

2. **Pricing Estimate** - Medium complexity (4-5 hours)
   - Ingredient price database
   - Regional pricing
   - Total calculation

3. **AI Smart Goals** - Complex (6-8 hours)
   - Analyze PR history
   - Progression algorithms
   - AI recommendation endpoint

---

## 🚀 Next Steps:

1. **You**: Review and confirm subscription tier gates
2. **You**: Decide on missing features (implement now or defer)
3. **Me**: Update CSV with confirmed info
4. **Me**: Implement walkthrough with conditional visibility

---

## 📝 Notes from Your CSV:

### Great Updates You Made:
- Changed "Programs Button" → "Templates Button" ✅
- Updated RepSetGo description to mention dropsets/supersets ✅
- Added QR scanner mention for food logging ✅
- Clarified cookbook functionality ✅
- Added body fat percentage to measurements ✅
- Better feedback button description ✅

### Questions You Raised:
- Streak logic clarification ✅ **ANSWERED ABOVE**
- Water tracker existence ✅ **DOESN'T EXIST**
- Servings scaler existence ✅ **EXISTS**
- New features (pricing, AI goals) ⏳ **NEEDS DECISION**
