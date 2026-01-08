# RepSetGo Workout Format Guide

## Overview
This document defines the standardized workout structure for RepSetGo. All workouts MUST follow this format to ensure proper UI rendering and user experience.

---

## Exercise Categories

### 1. CARDIO (Type: CARDIO)
**Usage:** Main cardio work, warm-down/cool-down

**Fields:**
- `duration` (minutes)
- `distance` (km or miles)
- `speed` (km/h or mph)
- `resistance_or_incline` (level or %)

**UI Elements:**
- **"+ Split" button** (NOT "+ Set")
- **NO "+ Mod" button**

**Examples:**
- Treadmill Running
- Stationary Bike
- Rowing Machine
- Cross Trainer / Elliptical
- Stair Stepper

**JSON Structure:**
```json
{
  "name": "Treadmill Running",
  "sets": [
    {
      "duration": 5,
      "distance": 0.8,
      "speed": 10,
      "resistance_or_incline": 1,
      "notes": "Warm-up pace"
    }
  ]
}
```

---

### 2. DYNAMIC WARM-UPS (Type: STRETCHING)
**Usage:** Pre-workout dynamic stretches and mobility work

**Fields:**
- `duration` (seconds)
- `hold_time` (seconds per rep)

**UI Elements:**
- **NO "+ Set" button**
- **NO "+ Mod" button**
- Just duration/hold fields

**Examples:**
- Arm Circles
- Leg Swings
- Hip Circles
- Walking Lunges
- High Knees
- Torso Twists

**JSON Structure:**
```json
{
  "name": "Arm Circles",
  "sets": [
    {
      "duration": 30,
      "hold_time": 0,
      "notes": "Forward and backward"
    }
  ]
}
```

---

### 3. RESISTANCE EXERCISES (Type: RESISTANCE)
**Usage:** Main strength training exercises

**Fields:**
- `reps` (number)
- `weight` (kg)
- `setType` (standard, dropset, superset)

**UI Elements:**
- **"+ Set" button**
- **"+ Mod" button** (for dropsets/supersets)

**Set Types:**
- `"standard"` - Regular sets
- `"dropset"` - Drop weight mid-set
- `"superset"` - Paired with another exercise

**Examples:**
- Barbell Bench Press
- Deadlift
- Barbell Squat
- Pull Ups
- Dumbbell Shoulder Press

**JSON Structure:**
```json
{
  "name": "Barbell Bench Press",
  "sets": [
    {
      "reps": 8,
      "weight": 80,
      "setType": "standard",
      "notes": "Explosive push"
    },
    {
      "reps": 6,
      "weight": 90,
      "setType": "standard",
      "notes": ""
    },
    {
      "reps": 12,
      "weight": 60,
      "setType": "dropset",
      "notes": "Drop to 40kg"
    }
  ]
}
```

---

### 4. STATIC STRETCHES (Type: STRETCHING)
**Usage:** Post-workout cool-down stretches

**Fields:**
- `duration` (seconds - total time)
- `hold_time` (seconds - per hold)

**UI Elements:**
- **NO "+ Set" button**
- **NO "+ Mod" button**

**Examples:**
- Hamstring Stretch
- Quad Stretch
- Chest Stretch
- Shoulder Stretch
- Child's Pose
- Pigeon Pose

**JSON Structure:**
```json
{
  "name": "Hamstring Stretch",
  "sets": [
    {
      "duration": 30,
      "hold_time": 30,
      "notes": "Each leg"
    }
  ]
}
```

---

## Standard Workout Structure

A complete workout should follow this order:

### Phase 1: Warm-Up (5-10 minutes)
1. **Light Cardio** (CARDIO) - 3-5 minutes
   - Treadmill Walking / Light Jog
   - Stationary Bike
   - Rowing Machine

2. **Dynamic Stretches** (STRETCHING) - 5-7 minutes
   - Arm Circles
   - Leg Swings
   - Hip Circles
   - Walking Lunges
   - Torso Twists

### Phase 2: Main Work (30-50 minutes)
3. **Resistance Training** (RESISTANCE)
   - Compound movements first (Squats, Deadlifts, Bench Press)
   - Isolation exercises second (Curls, Extensions, Raises)
   - 3-4 sets per exercise
   - 6-12 reps per set (strength/hypertrophy)
   - Include dropsets/supersets where appropriate

### Phase 3: Cool-Down (5-10 minutes)
4. **Light Cardio** (CARDIO) - 3-5 minutes
   - Treadmill Walking (slower than warm-up)
   - Stationary Bike (low resistance)

5. **Static Stretches** (STRETCHING) - 5-10 minutes
   - Hamstring Stretch
   - Quad Stretch
   - Chest Stretch
   - Shoulder Stretch
   - Hip Flexor Stretch

---

## Exercise Library Usage

### ✅ ALWAYS use exercises from the main exercise_library

**Why?**
- These exercises have attached form videos
- Consistent naming across the app
- Pre-validated exercise types

**Current Library:**
- **62 Resistance exercises** (with form videos)
- **25 Cardio exercises** (with form videos)
- **29 Stretching exercises** (with form videos)

### ❌ DO NOT create custom exercise names

**Bad Examples:**
- "Barbell Bicep Curl" (should be "Barbell Curl")
- "Cable Rope Tricep Extension" (should be "Rope Tricep Pushdown")
- "Incline Barbell Bench" (should be "Incline Barbell Bench Press")

### 🔍 Always verify exercise names match the library

Before adding an exercise to a workout:
1. Check if it exists in `exercise_library` table
2. Use the EXACT name from the library
3. If exercise doesn't exist, add it to the library first (with video)

---

## Workout Design Best Practices

### 1. Progressive Overload
- Start with lighter weights in earlier sets
- Increase weight as reps decrease
- Include 1 "heavy" set per exercise

### 2. Exercise Order
- **Compound movements first** (Squat, Deadlift, Bench Press, Row)
- **Isolation movements second** (Curls, Extensions, Raises, Flyes)
- **Core work last** (Planks, Crunches)

### 3. Set/Rep Ranges
- **Strength:** 3-5 sets × 3-6 reps @ 85-95% 1RM
- **Hypertrophy:** 3-4 sets × 8-12 reps @ 70-85% 1RM
- **Endurance:** 2-3 sets × 15-20 reps @ 50-70% 1RM

### 4. Rest Periods
- **Compound lifts:** 2-3 minutes
- **Isolation exercises:** 60-90 seconds
- **Supersets:** 30-60 seconds

### 5. Dropsets & Supersets
- **Dropsets:** Final set of an exercise, reduce weight 20-30%
- **Supersets:** Pair antagonist muscles (Chest + Back, Biceps + Triceps)
- Don't overuse - 1-2 per workout maximum

### 6. Workout Duration
- **Beginner:** 30-45 minutes
- **Intermediate:** 45-60 minutes
- **Advanced:** 60-75 minutes
- Include warm-up and cool-down in total time

---

## Validation Checklist

Before saving a workout, verify:

- [ ] All exercise names match `exercise_library` table
- [ ] CARDIO exercises use duration/distance/speed/incline fields
- [ ] STRETCHING exercises use duration/hold_time fields
- [ ] RESISTANCE exercises use reps/weight fields
- [ ] Workout includes warm-up (cardio + dynamic stretches)
- [ ] Workout includes cool-down (light cardio + static stretches)
- [ ] Exercise order is logical (compound → isolation)
- [ ] Set/rep ranges match workout goal
- [ ] Total duration is realistic (30-75 minutes)
- [ ] Difficulty matches target audience (beginner/intermediate/advanced)

---

## Common Mistakes to Avoid

### ❌ Wrong Exercise Type
```json
// BAD - Treadmill as RESISTANCE
{
  "name": "Treadmill",
  "sets": [{"reps": 10, "weight": 0}]
}

// GOOD - Treadmill as CARDIO
{
  "name": "Treadmill Running",
  "sets": [{"duration": 10, "distance": 1.5, "speed": 9, "resistance_or_incline": 1}]
}
```

### ❌ Mismatched Exercise Names
```json
// BAD - Not in library
{"name": "Cable Bicep Curl"}

// GOOD - Exact match
{"name": "Cable Flyes"}
```

### ❌ Missing Warm-Up/Cool-Down
```json
// BAD - Jumps straight into heavy lifts
[
  {"name": "Deadlift", "sets": [...]},
  {"name": "Barbell Squat", "sets": [...]}
]

// GOOD - Proper structure
[
  {"name": "Treadmill Walking", "sets": [...]},  // Warm-up cardio
  {"name": "Arm Circles", "sets": [...]},        // Dynamic stretch
  {"name": "Deadlift", "sets": [...]},           // Main work
  {"name": "Barbell Squat", "sets": [...]},      // Main work
  {"name": "Stationary Bike", "sets": [...]},    // Cool-down cardio
  {"name": "Hamstring Stretch", "sets": [...]}  // Static stretch
]
```

### ❌ Unrealistic Set/Rep Schemes
```json
// BAD - Too many reps for heavy weight
{"reps": 20, "weight": 100}  // for Bench Press

// GOOD - Realistic
{"reps": 8, "weight": 100}   // for Bench Press
```

---

## Resources for Workout Design

### Evidence-Based Sources
1. **NASM (National Academy of Sports Medicine)** - Exercise programming guidelines
2. **ACSM (American College of Sports Medicine)** - Resistance training recommendations
3. **Starting Strength** by Mark Rippetoe - Compound lift programming
4. **Renaissance Periodization** - Hypertrophy training principles
5. **Jeff Nippard's YouTube** - Science-based workout structures

### Workout Templates
- **Push/Pull/Legs Split** (3-6 days/week)
- **Upper/Lower Split** (4 days/week)
- **Full Body** (2-3 days/week)
- **Bro Split** (5-6 days/week)

---

## Summary

**Key Principles:**
1. ✅ Match exercise types to their categories (CARDIO/RESISTANCE/STRETCHING)
2. ✅ Use exercises from the library (with videos)
3. ✅ Include proper warm-up and cool-down
4. ✅ Follow logical exercise order (compound → isolation)
5. ✅ Set realistic set/rep ranges for the goal
6. ✅ Total workout duration: 30-75 minutes

**This format ensures:**
- Proper UI rendering (correct buttons, fields)
- Video integration (library exercises have videos)
- Safe, effective workouts (warm-up, cool-down, progressive structure)
- Professional quality (evidence-based programming)

---

**Last Updated:** January 8, 2026
**Maintained By:** RepSetGo Development Team
