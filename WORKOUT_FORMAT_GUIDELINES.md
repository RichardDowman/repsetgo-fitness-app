# RepSetGo Workout Format Guidelines

## Core Principle: Exercise Variations via Input Fields, NOT Titles

### ✅ CORRECT Approach
**One exercise entry per equipment/movement type. Variations are controlled via input fields.**

Example:
- **Treadmill** (single entry)
  - User sets: Speed (5 mph, 8 mph, 10 mph), Incline (0%, 5%, 15%), Distance (1 mile, 3 km), Time (20 min, 45 min)
  - Covers: Walking, Jogging, Running, Sprint Intervals, Incline Work, HIIT

### ❌ INCORRECT Approach
**Multiple exercises for the same equipment with variation in title.**

DO NOT CREATE:
- ❌ Treadmill Walking
- ❌ Treadmill Running
- ❌ Treadmill Sprint Intervals
- ❌ Treadmill Incline Walk

---

## Exercise Library Design Rules

### Rule 1: One Entry Per Equipment/Movement
If variations are controlled by **speed, resistance, incline, time, distance, or weight**, create **ONE** exercise entry.

**Examples:**
- **Treadmill** (not "Treadmill Running", "Treadmill Walking", etc.)
- **Stationary Bike** (not "Bike Intervals", "Bike Sprints", etc.)
- **Rowing Machine** (not "Rowing Intervals", "Rowing Steady State", etc.)
- **Elliptical** (not "Elliptical HIIT", "Elliptical Low Impact", etc.)
- **Stair Stepper** (not "Stair Climber Fast", "Stair Climber Slow", etc.)

### Rule 2: Input Fields Define the Workout
**CARDIO exercises have these input fields:**
- Duration (seconds)
- Distance (meters/km/miles)
- Speed (mph/km/h)
- Resistance/Incline (0-15 for incline, 1-20 for resistance)

**STRETCHING exercises have:**
- Hold Time (seconds)

**RESISTANCE exercises have:**
- Reps (count)
- Weight (kg/lbs)
- Rest Time (seconds)

### Rule 3: When to Create Separate Exercises
Create separate exercise entries when:

✅ **Different movement pattern:**
- "Barbell Bench Press" vs "Dumbbell Bench Press" (different equipment, different stabilization)
- "Pull Ups" vs "Lat Pulldown" (different mechanics)

✅ **Different muscle group target:**
- "Front Squat" vs "Back Squat" (different emphasis)
- "Incline Bench Press" vs "Flat Bench Press" (different chest area)

✅ **Different exercise type:**
- "Treadmill" (CARDIO) vs "Treadmill Push" (POWER/STRENGTH - weighted sled pushing on treadmill)

❌ **DO NOT create separate entries for:**
- Tempo variations ("Slow Eccentric Bench Press")
- Interval patterns ("Sprint Intervals", "HIIT Bike")
- Intensity levels ("Light Rowing", "Heavy Rowing")

---

## Workout Structure Examples

### Example 1: Sprint Intervals on Treadmill
**Exercise:** Treadmill
**Sets:** 5

| Set | Duration | Speed | Incline | Distance | Notes |
|-----|----------|-------|---------|----------|-------|
| 1   | 60s      | 3 mph | 0%      | -        | Warm-up |
| 2   | 30s      | 10 mph| 0%      | -        | Sprint |
| 3   | 60s      | 3 mph | 0%      | -        | Recovery |
| 4   | 30s      | 10 mph| 0%      | -        | Sprint |
| 5   | 60s      | 3 mph | 0%      | -        | Cool down |

### Example 2: Incline Walk
**Exercise:** Treadmill
**Sets:** 1

| Set | Duration | Speed | Incline | Distance | Notes |
|-----|----------|-------|---------|----------|-------|
| 1   | 30 min   | 3.5 mph | 12%   | -        | Steady state |

### Example 3: Stationary Bike HIIT
**Exercise:** Stationary Bike
**Sets:** 8

| Set | Duration | Resistance | Speed | Distance | Notes |
|-----|----------|------------|-------|----------|-------|
| 1   | 20s      | 10         | -     | -        | All-out |
| 2   | 40s      | 3          | -     | -        | Recovery |
| ... | ...      | ...        | ...   | ...      | ... |

---

## Database Schema Reference

### Exercise Types
```typescript
enum ExerciseType {
  STRENGTH      // Reps + Weight
  CARDIO        // Duration + Distance + Speed + Resistance/Incline
  STRETCHING    // Hold Time
}
```

### Exercise Categories
- **Strength:** Barbell, Dumbbell, Bodyweight, Machine
- **Cardio:** Treadmill, Bike, Rowing, Elliptical, etc.
- **Stretching:** Static, Dynamic, Mobility
- **Power:** Olympic lifts, Plyometrics

---

## Checklist for Adding New Exercises

Before adding a new exercise, ask:

- [ ] Is this a variation that can be achieved with existing input fields?
- [ ] Does this use different equipment or movement pattern?
- [ ] Does this target different muscle groups?
- [ ] Would users reasonably expect this as a separate exercise?

If you answered "No" to questions 2-4, **don't create a new exercise** - use existing one with different input values.

---

## Form Videos Requirement

### ✅ CRITICAL: Every Exercise in Library MUST Have a Form Video

**Each exercise entry in the library should have a corresponding form demonstration video uploaded via the admin panel.**

#### Video Upload Process:
1. **Purchase Videos:** Get professional form videos from [GymVisual.com](https://www.gymvisual.com)
2. **Upload via Admin Panel:** Go to Admin → Exercise Videos section
3. **Link to Exercise:** Map the video to the exercise in the database
4. **Verify:** Blue play button icon appears next to exercise in workout builder

#### Video Display:
- **Small blue play button icon** appears next to each exercise name in workouts
- Clicking the icon opens the form demonstration video
- Helps users learn proper technique and prevent injuries

#### Video Tracking:
- **Master List:** `/RepSetGo_Full_Workout_Video_List_UPDATED.csv`
- This CSV tracks all exercises and their corresponding GymVisual Video IDs
- **Status Column:**
  - ✅ = Video purchased and uploaded
  - ❌ NEED TO PURCHASE = Exercise used in workouts but video not yet acquired

#### Adding New Exercises:
When creating a new exercise for use in RepSetGo workouts:
1. ✅ Add exercise to `exercise_library` table
2. ✅ Add entry to `RepSetGo_Full_Workout_Video_List_UPDATED.csv` with status "❌ NEED TO PURCHASE"
3. ✅ Purchase video from GymVisual.com
4. ✅ Upload via admin panel
5. ✅ Update CSV status to "✅"
6. ✅ Link video to exercise in database

#### Current Status (as of Jan 8, 2026):
- **Total exercises in workouts:** 49
- **Videos available:** 46
- **Videos needed:** 3 (Bird Dog, Glute Bridge, Wall Slides)

**NOTE:** All 3 missing videos are used in the "Recovery & Mobility" workout. These should be prioritized for purchase.

---

## Summary

**Input fields control variations, NOT exercise titles.**

This keeps the exercise library:
- ✅ Clean and manageable
- ✅ Intuitive for users
- ✅ Flexible for any workout style
- ✅ Easy to maintain and update
- ✅ Every exercise has a professional form video

**Remember:** If you can achieve the variation by changing speed, resistance, incline, time, or distance → use the SAME exercise with different input values.
