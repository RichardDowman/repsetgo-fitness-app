# COMPREHENSIVE NUTRITION SYSTEM FIX PLAN

## Issues to Fix:

### 1. ✅ Recipe Generation 400 Error
**Problem:** POST https://admin.repsetgo.uk/nutrition/ai/recipe 400 (Bad Request)
**Solution:** 
- Add proper meal type and dietary preference selectors BEFORE generation
- Fix API payload structure to match DTO requirements
- Add user profile dietary preferences (stored and auto-applied)

### 2. ✅ AI Meal Suggestions Flow
**Current:** No pre-generation options
**New Flow:**
- Step 1: Select meal type (Breakfast/Lunch/Dinner/Snack) - Chips
- Step 2: Select dietary preferences (Vegan/Vegetarian/High-Protein/etc) - Multi-select chips
- Step 3: Generate suggestions
- Option: Save preferences to profile for future automatic use

### 3. ✅ 7-Day Meal Plan Not Working
**Problem:** Not generating or failing
**Solution:**
- Add same pre-generation flow (meal type, dietary prefs)
- Fix API call structure
- Properly display 7-day plan with day-by-day breakdown

### 4. ✅ Recipe Favorites System
**New Feature:**
- Add heart icon (black/red toggle) to recipe viewer
- Save favorites to backend
- Create FavoriteRecipesScreen with list view
- Show heart icon on logged meals that have recipes

### 5. ✅ Logged Meals Enhancement
**New Feature:**
- Make logged meals clickable
- If meal has associated recipe, show "View Recipe" button
- Recipe icon indicator on meal card
- Toggle favorite from nutrition log

### 6. ✅ User Profile Dietary Preferences
**New Feature:**
- Add dietary preferences to user profile
- Auto-apply saved preferences to AI generations
- Allow override per generation

---

## Implementation Order:

1. **Backend: Add user dietary preferences to profile**
2. **Backend: Add favorites API endpoints**
3. **Frontend: Update AI meal suggestions screen with pre-generation selectors**
4. **Frontend: Update recipe generator screen with pre-generation selectors**
5. **Frontend: Implement favorites system**
6. **Frontend: Make logged meals clickable with recipe retrieval**
7. **Frontend: Fix 7-day meal plan screen**
8. **Frontend: Add profile dietary preferences UI**

---

## Files to Modify:

### Backend:
- `prisma/schema.prisma` - Add dietary_preferences to users table
- `src/auth/dto/*.dto.ts` - Add dietary preferences fields
- `src/nutrition/nutrition.controller.ts` - Add favorites endpoints
- `src/nutrition/nutrition.service.ts` - Implement favorites logic

### Frontend:
- `src/screens/Nutrition/AIMealSuggestionsScreen.tsx` - Add pre-generation selectors
- `src/screens/Nutrition/AIRecipeGeneratorScreen.tsx` - Add pre-generation selectors
- `src/screens/Nutrition/RecipeViewerScreen.tsx` - Add heart icon and favorite toggle
- `src/screens/Nutrition/NutritionDashboardScreen.tsx` - Make meals clickable
- `src/screens/Nutrition/FavoriteRecipesScreen.tsx` - Build favorites list
- `src/screens/Nutrition/MealPlannerScreen.tsx` - Fix 7-day plan generation
- `src/screens/Profile/ProfileEditScreen.tsx` - Add dietary preferences
- `src/services/api.ts` - Add favorites API methods
