# Nutrition & Programs Fixes - Batch 6

## Issues to Fix

### 1. ❌ Grocery List - UK Localization
**Problem:** Grocery list uses US produce names, US prices, US units
**Solution:** Modify AI prompt to specify:
- UK produce names ("Courgette" not "Zucchini")
- UK prices in £
- UK weight units (g, kg for metric; lbs, oz where appropriate)

### 2. ❌ Grocery List - No Persistence + PDF Export
**Problem:** Grocery list only shown on screen, not saved
**Solution:** 
- Save grocery list to database when generated
- Add PDF export functionality using a library
- Add "View Past Lists" screen

### 3. ❌ Assessment Flow - No Toast/Navigation + US Spelling
**Problem:** 
- Enrollment succeeds but doesn't show toast
- Doesn't navigate to Programs tab automatically
- "Personalize" should be "Personalise" (UK spelling)

**Solution:**
- Fix navigation after enrollment
- Fix toast visibility
- Change all US spellings to UK spellings

### 4. ❌ Program Exercises - "Unknown Exercise" Error
**Problem:** Programs show "Unknown Exercise: 3 sets @ 0 kg"
**Root Cause:** 
- Program JSON uses different field names for different exercise types:
  - Main lifts: `{ lift: 'squat', sets: 3, ... }`
  - Accessories: `{ name: 'Barbell Row', sets: 3, ... }`
- Backend service only checks `ex.name || ex.exerciseName`
- Doesn't check `ex.lift` field
- Main lifts need to be mapped to display names:
  - `squat` → "Barbell Squat"
  - `bench` → "Bench Press"
  - `deadlift` → "Barbell Deadlift"
  - `ohp` → "Overhead Press"

**Solution:**
- Update workout-programs.service.ts to handle `lift` field
- Add lift-to-name mapping
- Use `intensity_percent` for main lifts to calculate weight dynamically
- Keep existing logic for accessory exercises

## Implementation Plan

### Phase 1: Fix Unknown Exercises (CRITICAL)
1. Update `getTodaysWorkout()` method in workout-programs.service.ts
2. Add lift name mapping: `squat` → "Barbell Squat", etc.
3. Handle both `ex.lift` and `ex.name` fields properly
4. Calculate weight using `intensity_percent` for main lifts
5. Test that Week 1 Day 1 shows all exercises correctly

### Phase 2: Fix Assessment Navigation & Toast
1. Check AssessmentScreen.tsx navigation logic
2. Ensure toast shows before navigation
3. Add proper delay before navigating
4. Change "Personalize" → "Personalise"

### Phase 3: UK Localization for Grocery List
1. Update grocery list AI prompt with UK specifications
2. Test with 7-day meal plan

### Phase 4: Grocery List Persistence + PDF
1. Create `grocery_lists` table in schema
2. Add save endpoint
3. Implement PDF generation
4. Add "Past Lists" screen

## Testing Checklist

- [ ] Start Beginner Strength Builder program
- [ ] Verify all exercises show correct names (not "Unknown Exercise")
- [ ] Verify weights are calculated correctly
- [ ] Verify toast shows after enrollment
- [ ] Verify navigates to Programs tab after enrollment
- [ ] Verify UK spelling throughout app
- [ ] Generate grocery list and verify UK produce names
- [ ] Verify grocery list shows UK prices in £
- [ ] Test PDF export of grocery list
