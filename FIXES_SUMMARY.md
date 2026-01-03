# RepSetGo App - Units & Program Personalization Fixes

## Date: January 3, 2026

---

## Issues Fixed

### 1. ✅ Distance Unit Preferences Not Working
**Problem**: User set distance preference to Miles/MPH but treadmill warm-ups still showed KM

**Solution**:
- Backend now fetches user's `distance_unit` preference from database
- Automatic conversion of distance and speed values:
  - KM to Miles: multiply by 0.621371
  - KM/h to MPH: multiply by 0.621371
- Frontend displays correct unit labels based on user preference

**Files Changed**:
- `nodejs_space/src/workout-programs/workout-programs.service.ts`
- `react_native_space/src/screens/Programs/ProgramsScreen.tsx`

---

### 2. ✅ Weight Unit Preferences Not Showing Correctly
**Problem**: Program workout previews hardcoded "kg" regardless of user preference

**Solution**:
- Backend includes user's `weight_unit` preference in API response
- Automatic conversion of weights:
  - KG to LBS: multiply by 2.20462
- Frontend reads unit from API response and displays correctly

**Files Changed**:
- `nodejs_space/src/workout-programs/workout-programs.service.ts`
- `react_native_space/src/screens/Programs/ProgramsScreen.tsx`

---

### 3. ✅ Program Workouts Not Personalized (Showing 0 kg)
**Problem**: Program workouts showed "0 kg" instead of calculated weights based on 1RM assessment

**Solution**:
- **Main Lifts**: Calculate weight using `intensity_percent` from program (e.g., 70%, 75%, 80%)
- **Accessory Exercises**: Calculate weights based on exercise type:
  - Rows/Pulldowns/Lat: 50% of Deadlift max
  - Goblet Squat/Leg Curl: 40% of Squat max
  - Dumbbell Bench: 35% of Bench max (per dumbbell)
  - Face Pulls/Lateral Raises: 30% of OHP max
  - Curls: 30% of Bench max
  - Tricep Extensions: 35% of Bench max
  - Plank: 0 (bodyweight)

**Progressive Overload**: Already implemented in seed data via `intensity_percent` increasing each week:
- Week 1-2: 70-72%
- Week 3-4: 75-77%
- Week 5-6: 80-85%

**Files Changed**:
- `nodejs_space/src/workout-programs/workout-programs.service.ts`

---

### 4. ✅ Cardio Exercises in Warm-ups Now Have Proper Values
**Problem**: Warm-up cardio exercises showed "0" for distance/speed

**Solution**:
- **Treadmill Jog (Warm-up)**: 9 km/h for 5 min = 0.75 km
  - Converts to 5.6 mph for 5 min = 0.47 miles
- **Treadmill Walk (Cool-down)**: 5 km/h for 3 min = 0.25 km
  - Converts to 3.1 mph for 3 min = 0.16 miles

**Files Changed**:
- `nodejs_space/src/workout-programs/workout-programs.service.ts`

---

### 5. ✅ Exercise Type Detection Improved
**Problem**: Program workouts didn't properly identify cardio/stretching exercises

**Solution**:
- Backend now includes `type` and `category` fields for each exercise
- Three exercise types properly handled:
  - **RESISTANCE**: Weight + Reps format
  - **CARDIO**: Duration + Distance + Speed format
  - **STRETCHING**: Duration (hold time) format
- Frontend uses proper icons for each type:
  - Barbell icon for resistance
  - Walk icon for cardio
  - Body icon for stretching

**Files Changed**:
- `nodejs_space/src/workout-programs/workout-programs.service.ts`
- `nodejs_space/src/common/workout-structure.utils.ts` (already had correct structure)
- `react_native_space/src/screens/Programs/ProgramsScreen.tsx`
- `react_native_space/src/screens/Journal/NewWorkoutScreen.tsx`

---

### 6. ✅ Workout Preview Display Enhanced
**Problem**: Exercise preview only showed weight/reps for all exercises

**Solution**:
- **Resistance exercises**: "Barbell Squat: 3 sets @ 100 kg"
- **Cardio exercises**: "Treadmill Jog: 5 min @ 0.75 km"
- **Stretching exercises**: "Arm Circles: 20s hold"

**Files Changed**:
- `react_native_space/src/screens/Programs/ProgramsScreen.tsx`

---

### 7. ✅ Program Workout Start Flow Updated
**Problem**: Starting program workout didn't pass exercise types to NewWorkoutScreen

**Solution**:
- `handleStartWorkout()` now maps exercises based on type:
  - RESISTANCE: Pass weight/reps fields
  - CARDIO: Pass duration/distance/speed fields
  - STRETCHING: Pass duration field
- NewWorkoutScreen properly receives and displays all exercise types

**Files Changed**:
- `react_native_space/src/screens/Programs/ProgramsScreen.tsx`
- `react_native_space/src/screens/Journal/NewWorkoutScreen.tsx`

---

## Backend API Changes

### GET /workout-programs/today
**New Response Structure**:
```json
{
  "assignment_id": "uuid",
  "program_name": "Beginner Strength Builder",
  "week_number": 1,
  "day_number": 1,
  "name": "Full Body A",
  "exercises": [
    {
      "id": "ex_123",
      "name": "Treadmill Jog",
      "type": "CARDIO",
      "category": "cardio",
      "sets": [{
        "set_number": 1,
        "duration": 300,
        "distance": 0.75,
        "speed": 9
      }],
      "notes": "Light pace to increase heart rate"
    },
    {
      "id": "ex_456",
      "name": "Barbell Squat",
      "type": "RESISTANCE",
      "category": "strength",
      "sets": [
        {
          "set_number": 1,
          "target_weight": 70,
          "target_reps": 8,
          "set_type": "standard"
        }
      ],
      "notes": "Focus on form"
    }
  ],
  "user_preferences": {
    "weight_unit": "kg",
    "distance_unit": "km"
  }
}
```

---

## Testing Checklist

### User Preference Conversion
- [ ] Set profile to **Miles/MPH** → Check warm-up shows miles (e.g., "0.47 miles")
- [ ] Set profile to **KM** → Check warm-up shows km (e.g., "0.75 km")
- [ ] Set profile to **LBS** → Check exercises show lbs (e.g., "154 lbs" instead of "70 kg")
- [ ] Set profile to **KG** → Check exercises show kg

### Program Workout Personalization
- [ ] Complete 1RM Assessment with values (e.g., Squat: 100kg, Bench: 80kg, Deadlift: 120kg, OHP: 50kg)
- [ ] Check Program workout shows calculated weights:
  - Main lifts should show percentages (Week 1: ~70kg squat = 70% of 100kg)
  - Accessories should show calculated weights (Barbell Row: ~60kg = 50% of 120kg deadlift)
  - Not showing "0 kg" anymore

### Exercise Type Display
- [ ] Program preview shows:
  - Barbell icon + weight for resistance exercises
  - Walk icon + distance for cardio exercises
  - Body icon + duration for stretching exercises

### Workout Start Flow
- [ ] Click "START WORKOUT" from program card
- [ ] NewWorkoutScreen loads with:
  - Warm-up cardio (Treadmill Jog) with duration/distance/speed fields
  - Main exercises with weight/reps fields
  - Cool-down cardio (Treadmill Walk) with duration/distance/speed fields
  - Stretching exercises with duration fields

### Progressive Overload
- [ ] Check Week 1 weights (should be ~70% of max)
- [ ] Check Week 3 weights (should be ~75% of max)
- [ ] Check Week 5 weights (should be ~80% of max)

---

## Known Limitations

1. **Cardio Distances**: Currently using fixed values for warm-ups (0.75km jog, 0.25km walk)
   - Future: Could personalize based on user fitness level

2. **Accessory Exercise Weights**: Using fixed percentages of main lifts
   - Future: Could track actual weights used and adjust dynamically

3. **Unit Conversion Rounding**: Weights rounded to nearest integer, distances to 2 decimals
   - This is intentional for usability

---

## Additional Fixes

### Bug Fix: TypeScript Error in weekly-streak.service.ts
**Problem**: Variable name mismatch (`showRestDayReminder` vs `showRestReminder`)

**Solution**: Fixed variable reference

**Files Changed**:
- `nodejs_space/src/users/weekly-streak.service.ts`

---

## Next Steps Recommended

1. **Test all unit conversions** with different preference combinations
2. **Complete a full program workout** to verify progressive overload
3. **Check weekly streak tracking** works correctly
4. **Test workout completion screen** with program workouts
5. **Verify badge progress** updates after completing program workouts

---

## Technical Notes

### Unit Conversion Formulas
```typescript
// Weight
kg_to_lbs = kg * 2.20462
lbs_to_kg = lbs / 2.20462

// Distance
km_to_miles = km * 0.621371
miles_to_km = miles / 0.621371

// Speed
kmh_to_mph = kmh * 0.621371
mph_to_kmh = mph / 0.621371
```

### Assessment Weight Percentages
```typescript
// Main Lifts (from intensity_percent in program)
Week 1-2: 70-72%
Week 3-4: 75-77%
Week 5-6: 80-85%

// Accessories (fixed percentages)
Rows/Pulldowns: 50% of Deadlift
Goblet Squat/Leg Work: 40% of Squat
Dumbbell Bench: 35% of Bench (per DB)
Face Pulls/Laterals: 30% of OHP
Curls: 30% of Bench
Triceps: 35% of Bench
```

---

## Files Modified

### Backend
1. `nodejs_space/src/workout-programs/workout-programs.service.ts` (Major changes)
2. `nodejs_space/src/users/weekly-streak.service.ts` (Bug fix)

### Frontend
3. `react_native_space/src/screens/Programs/ProgramsScreen.tsx` (Major changes)
4. `react_native_space/src/screens/Journal/NewWorkoutScreen.tsx` (Enhancement)

### No changes needed (already correct):
- `nodejs_space/src/common/workout-structure.utils.ts`
- `nodejs_space/prisma/seed_programs_complete.ts`

---

## End of Summary
