# RepSetGo Feature Implementation Roadmap

## ✅ COMPLETED (This Session)

### 1. Progress Tab Modal Fix
- **Issue**: Add weight modal appeared too low (scrolling required)
- **Solution**: Converted to centered popup modal using Portal + Modal
- **Files Changed**: `ProgressScreen.tsx`
- **Status**: ✅ DONE

## 🚧 IN PROGRESS (Next Priority)

### 2. AI Meal Generation Flow Enhancement
**Current Flow**: Generate → See results
**New Flow**: Select preferences → Select meal type → Generate → See results

**Changes Needed**:
- Create pre-generation selection screen
- Meal type selector (Breakfast/Lunch/Dinner/Snack)
- Dietary preferences selector (Vegetarian/Vegan/High-Protein/etc.)
- Better loading quotes specific to recipe generation
- **Files**: `AIMealSuggestionsScreen.tsx`

### 3. Auto-Progress Tracking for Goals
**Vision**: Goals auto-update based on real data from other tabs

**Implementation**:
- **Weight Goals**: Connect to Progress tab weight entries
- **Lift Goals**: Connect to Workouts PRs (personal records)
- **Nutrition Goals**: Connect to Nutrition tab daily intake
- **Backend Service**: Enhance `goals.service.ts` auto-update logic
- **Trigger**: After workouts, weight entries, meal logs

### 4. Recipe Favorites & PDF Export
- Icon next to settings cog on Nutrition screen
- Save/view favorite recipes
- PDF generation for printing/sharing
- **New Files**: `FavoriteRecipesScreen.tsx`, PDF export service

### 5. 7-Day Meal Plan
- Make functional with same selection flow as single meals
- Icon next to favorites for saved plans
- Quick-add meals from plan to nutrition log
- PDF export capability
- **Files**: `MealPlannerScreen.tsx`

### 6. Workout Set Type Variations
**New Set Types to Support**:
- Drop Sets (reduce weight, continue)
- Supersets (2 exercises back-to-back)
- Rest-Pause (mini breaks within set)
- Cluster Sets (heavy reps, broken up)
- Tempo Training (controlled speed)
- Complex Training (strength + plyometric)

**Implementation**:
- Enhanced set interface in workout logging
- Set type selector dropdown
- Pre-made RepSetGo workouts with special sets
- **Files**: Workout logging screens, backend workout models

## 📋 PRIORITY ORDER
1. ✅ Progress Modal (DONE)
2. 🔄 AI Meal Flow (IN PROGRESS - THIS SESSION)
3. Auto-Progress Tracking (Next session - backend heavy)
4. Recipe Favorites
5. 7-Day Meal Plan
6. Workout Set Types

## 🎯 GOAL
Transform RepSetGo from manual tracking → intelligent auto-tracking system
