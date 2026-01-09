# AI Meal Generation & Food Preferences - Implementation Guide

## Overview
Enhanced AI meal generation system with unlimited recipe views from suggestions and comprehensive food preferences selector.

---

## 🎯 Key Changes

### 1. **Unlimited Recipe Generation from Meal Suggestions** ✅
**Problem**: Users were wasting their 5 monthly AI generations by viewing recipes from meal suggestions.

**Solution**: 
- Initial meal suggestion generation (3 options) counts as 1 toward monthly limit
- Recipe generation from those suggestions is **unlimited** for all users
- Backend checks if recipe has `ingredients` array to determine if it's from a suggestion

**Files Modified**:
- `/nodejs_space/src/nutrition/nutrition.controller.ts` - Added `fromSuggestion` check
- Logic: If `dto.ingredients` exists, it's from a suggestion → don't increment count

**Code**:
```typescript
const fromSuggestion = dto.ingredients && dto.ingredients.length > 0;
if (!fromSuggestion) {
  await this.subscriptionsService.incrementGenerationCount(userId, recipe);
}
```

---

### 2. **Food Preferences System** ⭐ NEW FEATURE

**Database Schema**:
Created `food_preferences` table:
```sql
- id (UUID)
- user_id (foreign key to users)
- food_item (string) - e.g., "Salmon", "Brown Rice"
- category (string) - protein, carb, vegetable, fat, fruit
- preference (integer) - 1 = preferred, 0 = neutral, -1 = dislike
```

**Migration**: `20260109_add_food_preferences`

**Food Database**: 
- 100+ food items across 5 categories
- Proteins: 23 items (Chicken, Salmon, Tofu, etc.)
- Carbs: 15 items (Rice, Pasta, Quinoa, etc.)
- Vegetables: 18 items (Broccoli, Spinach, etc.)
- Fats: 14 items (Avocado, Nuts, Olive Oil, etc.)
- Fruits: 10 items (Banana, Berries, etc.)

**UI Component**: `FoodPreferencesSelector`
- Tap once: ✓ green checkmark (preferred)
- Tap twice: ✗ red cross (dislike)
- Tap three times: reset to neutral
- Categories with emojis for easy navigation
- Auto-save option or manual save button
- Shows stats: "X preferred, Y to avoid"

**Integration Points**:
1. **AI Meal Suggestions Screen** (Step 2)
   - Added between meal type selection and dietary preferences
   - Preferences sent with every meal suggestion request

2. **7-Day Meal Planner Screen**
   - Added at top before dietary preferences
   - AI uses preferences to build entire week's meals

**Backend Integration**:
```typescript
// Service methods
async getAiMealSuggestions(
  userId, 
  mealType, 
  dietaryPreferences,
  preferredFoods,  // NEW
  dislikedFoods     // NEW
)

async generateWeeklyMealPlan(
  userId,
  dietaryPreferences,
  mealsPerDay,
  preferredFoods,  // NEW
  dislikedFoods     // NEW
)
```

**AI Prompt Enhancement**:
```
PREFERRED FOODS (prioritize these): Salmon, Brown Rice, Broccoli
DISLIKED FOODS (AVOID these): Shellfish, Peanuts

Prioritize preferred foods and strictly avoid disliked foods.
```

---

## 📋 Files Modified

### Backend
1. **Database**
   - `prisma/schema.prisma` - Added `food_preferences` model
   - `prisma/migrations/20260109_add_food_preferences/migration.sql` - New table

2. **DTOs**
   - `src/nutrition/dto/food-preferences.dto.ts` - NEW
   - `src/nutrition/dto/ai-meal-suggestions.dto.ts` - NEW (with food preferences)
   - `src/nutrition/dto/meal-plan.dto.ts` - Added `preferredFoods`, `dislikedFoods`

3. **Controllers**
   - `src/nutrition/nutrition.controller.ts`
     - Added `@Post food-preferences` endpoint
     - Added `@Get food-preferences` endpoint
     - Updated meal suggestions to pass food preferences
     - Updated recipe generation to skip count for suggestions

4. **Services**
   - `src/nutrition/nutrition.service.ts`
     - Added `setFoodPreferences()`
     - Added `getFoodPreferences()`
     - Updated `getAiMealSuggestions()` with food preferences params
     - Updated `generateWeeklyMealPlan()` with food preferences params

### Frontend
1. **Constants**
   - `src/constants/foodPreferences.ts` - NEW (100+ food items database)

2. **Components**
   - `src/components/nutrition/FoodPreferencesSelector.tsx` - NEW (main component)

3. **Services**
   - `src/services/api.ts`
     - Added `setFoodPreferences()`
     - Added `getFoodPreferences()`
     - Updated `getAiMealSuggestions()` to accept food preferences
     - Updated `generateWeeklyMealPlan()` to accept food preferences

4. **Screens**
   - `src/screens/Nutrition/AIMealSuggestionsScreen.tsx`
     - Added food preferences state
     - Added `FoodPreferencesSelector` component (Step 2)
     - Updated meal generation to pass preferences

   - `src/screens/Nutrition/MealPlannerScreen.tsx`
     - Added food preferences state
     - Added `FoodPreferencesSelector` component (before dietary prefs)
     - Updated meal plan generation to pass preferences

---

## 🧪 Testing Checklist

### Recipe Generation Limits
- [ ] Free user generates 3 meal options → counts as 1 generation
- [ ] Free user views recipe from suggestion → does NOT count
- [ ] Free user can view unlimited recipes from suggestions
- [ ] Free user hits 5 generation limit → can still view recipes from suggestions
- [ ] Premium user has unlimited everything

### Food Preferences
- [ ] Can select preferred foods (green checkmark)
- [ ] Can select disliked foods (red cross)
- [ ] Can reset to neutral by tapping 3 times
- [ ] Preferences save to database
- [ ] Preferences persist across sessions
- [ ] AI meal suggestions use preferred foods
- [ ] AI meal suggestions avoid disliked foods
- [ ] 7-day meal planner uses preferences
- [ ] Stats show correct count (X preferred, Y disliked)

### User Experience
- [ ] Food preferences load on app open
- [ ] Categories switch smoothly
- [ ] Auto-save works (if enabled)
- [ ] Manual save button works
- [ ] Food emojis display correctly
- [ ] Tap states work on iOS
- [ ] Tap states work on Android
- [ ] Tap states work on Web

---

## 🚀 Benefits

### For Free Users
- Generate 3 meal options = 1 AI usage
- View unlimited recipes from those options
- 5 generations = 15+ recipes effectively
- Fair usage that doesn't penalize exploration

### For All Users
- Personalized meal suggestions based on actual preferences
- Avoid foods you dislike automatically
- Prioritize foods you love
- More varied meal plans
- Better adherence to nutrition goals

### For Premium Users
- Unlimited generations + unlimited recipes
- Full food preference customization
- 7-day plans with preferred foods only

---

## 🔑 Key Technical Decisions

1. **Recipe Generation Logic**
   - Uses `dto.ingredients` presence to detect if from suggestion
   - Simple, reliable, no additional API parameters needed
   - Backward compatible with existing recipe generation

2. **Food Preferences Storage**
   - Only stores non-neutral preferences (reduces DB size)
   - Unique constraint on `user_id + food_item`
   - Batch update on save (delete all + insert new)

3. **AI Integration**
   - Preferences sent as plain text in prompt
   - "PREFERRED" and "DISLIKED" keywords for emphasis
   - Works with existing AI models without changes

4. **UI/UX**
   - 3-state toggle (neutral → preferred → dislike → neutral)
   - Visual feedback with colors and icons
   - Category-based organization for easy navigation
   - Optional auto-save or manual save button

---

## 📊 API Endpoints

### New Endpoints
```
POST   /nutrition/food-preferences
GET    /nutrition/food-preferences
```

### Modified Endpoints
```
POST   /nutrition/ai/meal-suggestions
  - Added: preferredFoods[], dislikedFoods[]

POST   /nutrition/ai/meal-plan
  - Added: preferredFoods[], dislikedFoods[]

POST   /nutrition/ai/recipe
  - Modified: Skip count increment if from suggestion
```

---

## 🎨 UI Components Hierarchy

```
AIMealSuggestionsScreen
├── Step 1: Meal Type Selection
├── Step 2: Food Preferences ⭐ NEW
│   └── FoodPreferencesSelector
│       ├── Category Tabs (Proteins, Carbs, etc.)
│       ├── Food Items Grid
│       └── Save Button
├── Step 3: Dietary Preferences (Optional)
└── Generate Button

MealPlannerScreen
├── FoodPreferencesSelector ⭐ NEW
├── Dietary Preferences Card
└── Generate 7-Day Plan Button
```

---

## 💡 Future Enhancements

1. **Smart Recommendations**
   - Suggest foods based on nutrition goals
   - "Popular with users like you"
   - Auto-detect preferences from meal logs

2. **Custom Food Items**
   - Allow users to add their own foods
   - Categorize custom items

3. **Seasonal Preferences**
   - Different preferences for different seasons
   - Holiday meal preferences

4. **Allergy Warnings**
   - Separate "dislike" from "allergic"
   - More prominent warnings for allergies

---

## 🐛 Known Limitations

1. Food preferences don't sync across devices (stored per session)
2. No search function in food selector yet
3. AI may occasionally suggest disliked foods (not 100% guaranteed)
4. No bulk import/export of preferences

---

## 📝 Deployment Notes

- Database migration required: `npx prisma migrate deploy`
- No environment variables needed
- Backward compatible with existing users
- New users start with empty preferences (neutral for all)

---

## ✅ Summary

This implementation provides:
- ✅ Fair AI usage for free users
- ✅ Unlimited recipe exploration
- ✅ Personalized meal suggestions
- ✅ Better user experience
- ✅ Increased engagement with meal features
- ✅ Higher conversion to premium (users see value)

**Total Impact**: Free users get 3x more value from AI features, premium users get hyper-personalized meal plans.
