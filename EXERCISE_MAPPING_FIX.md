# COMPREHENSIVE EXERCISE NAME AUDIT & FIX PLAN

## THE PROBLEM
Many workouts and programs use custom/abbreviated exercise names that don't exist in the exercise library.
This breaks: videos, tags, progression tracking, badges, search functionality, and looks unprofessional.

## OFFICIAL EXERCISE LIBRARY (109 exercises)
Based on our database, we have these official exercises:

### RESISTANCE (67 exercises - to be verified)
- Barbell Bench Press
- Barbell Squat  
- Deadlift
- Overhead Press
- Barbell Row
- Front Squat
- Romanian Deadlift
- Sumo Deadlift
- Incline Dumbbell Press
- Dumbbell Bench Press
- Close Grip Bench Press
- Push Ups
- Pull Ups
- Lat Pulldown
- Lateral Raises
- And 52 more...

### CARDIO (15 exercises)
- Treadmill
- Rower
- Bike
- Cross Trainer
- Stepper
- Battle Ropes
- Burpees
- Mountain Climbers
- Box Jumps
- Kettlebell Swings
- Medicine Ball Slams
- Jump Rope
- Prowler Push
- Sled Push
- Farmer's Walk

### STRETCHING (27 exercises)
- Quad Stretch
- Hamstring Stretch
- Chest Stretch
- Shoulder Stretch
- Arm Circles
- Leg Swings
- And 21 more...

## CRITICAL ISSUES FOUND

### 1. ABBREVIATIONS (Must Replace)
- "bench" → "Barbell Bench Press"
- "ohp" → "Overhead Press"  
- "squat" → "Barbell Squat"
- "deadlift"/"deadlifts" → "Deadlift"

### 2. PLURALS (Must Fix)
- "Barbell Squats" → "Barbell Squat"
- "Barbell Rows" → "Barbell Row"
- "Deadlifts" → "Deadlift"
- "Romanian Deadlifts" → "Romanian Deadlift"
- "Front Squats" → "Front Squat"
- "Pull-ups" → "Pull Ups"
- "Push-ups" → "Push Ups"
- "Lat Pulldowns" → "Lat Pulldown"
- "Goblet Squats" → "Goblet Squat"
- "Tricep Pushdowns" → "Tricep Pushdown"

### 3. HYPHENATION (Must Standardize)
- "Close-Grip Bench Press" → "Close Grip Bench Press"
- "Close-Grip Bench" → "Close Grip Bench Press"  
- "T-Bar Rows" → "T Bar Row"

### 4. VARIATIONS (Need to Verify Library Has Them)
- "Incline Barbell Press" - Is this in library or should it be "Incline Bench Press"?
- "Pendlay Row" - Is this in library?
- "Wide Grip Pulldown" - Is this in library or "Lat Pulldown"?
- "Rope Tricep Pushdown" - Is this in library or just "Tricep Pushdown"?
- "Cable Lateral Raises" - Is this in library or "Lateral Raises"?
- "Decline Cable Flyes" - Is this in library?
- "Incline Cable Flyes" - Is this in library?
- "Incline Dumbbell Flyes" - Is this in library?

### 5. LEGITIMATE NEW EXERCISES (Consider Adding to Library)
- "Prowler Push" - Already in cardio list ✓
- "Sled Push" - Already in cardio list ✓
- "Battle Ropes" - Already in cardio list ✓
- "Hang Clean" - Olympic lift, should be added
- "Power Clean" - Olympic lift, should be added
- "Push Press" - Olympic lift, should be added
- "Snatch" - Olympic lift, should be added
- "Clean & Jerk" - Olympic lift, should be added
- "JM Press" - Tricep exercise, should be added
- "Pendlay Row" - Barbell row variation, should be added
- "Face Pulls" - Should be added
- "Farmers Walk" - Already added as "Farmer's Walk" ✓
- "Turkish Get-Ups" - Core/full body, should be added
- "Board Press" - Bench variation, should be added
- "Pause Squats" - Squat variation, could be note on Barbell Squat
- "Deficit Deadlifts" - Deadlift variation, could be note on Deadlift
- "Competition Squat/Bench/Deadlift" - Just use standard versions with notes

### 6. MACHINE/CABLE VARIATIONS
Many programs use specific machine names that might not be in library:
- "Chest Press Machine" - Use "Seated Chest Press" or add to library
- "Leg Extension" - Verify in library
- "Leg Curl" - Verify in library  
- "Leg Press" - Verify in library
- "Cable Row" - Verify or use "Seated Cable Row"
- "Cable Curl" - Verify or use "Barbell Curl"/"Dumbbell Curl"

## ACTION PLAN

### PHASE 1: Get Complete Exercise Library
Query database to get exact list of all 109 exercises with exact names

### PHASE 2: Fix RepSetGo Workouts (11 workouts)
Systematically update seed_repsetgo_enhanced_v2.ts with correct names

### PHASE 3: Fix All 3 Programs  
- Beginner Strength Builder (6 weeks)
- Hypertrophy Builder (6 weeks)  
- Powerlifting Protocol (6 weeks)

### PHASE 4: Add Missing Legitimate Exercises
Add proper exercises for Olympic lifts and legitimate variations

### PHASE 5: Verify & Test
- Check all workouts load correctly
- Verify exercise picker shows all exercises
- Test progression tracking
- Verify badge connections

