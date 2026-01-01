# Cardio & Stretching Integration Plan

## 🎯 **The Challenge**

Cardio and stretching exercises require **fundamentally different tracking** than resistance training:

| Exercise Type | Tracking Fields | Example |
|---------------|----------------|----------|
| **Resistance Training** | Sets, Reps, Weight | "Bench Press: 3×8 @ 80kg" |
| **Cardio** | Duration, Distance, Resistance/Speed, Incline/Intensity | "Treadmill: 30 min, 5km, 10 km/h, 5% incline" |
| **Stretching** | Duration, Hold Time | "Hamstring Stretch: 60 seconds per leg" |

**Current limitation:** Database only tracks `sets`, `reps`, `weight` - doesn't support cardio/stretching data.

---

## 🗄️ **Database Schema Changes Required**

### **1. Add Exercise Type Field**

**Update `Exercise` model:**
```prisma
model Exercise {
  id          Int      @id @default(autoincrement())
  name        String
  type        ExerciseType @default(RESISTANCE) // NEW FIELD
  category    String?
  muscle_group String?
  // ... existing fields
}

enum ExerciseType {
  RESISTANCE  // Weight training (current)
  CARDIO      // Treadmill, rower, bike, etc.
  STRETCHING  // Flexibility work
}
```

### **2. Add Cardio Tracking Fields**

**Update `WorkoutSet` model:**
```prisma
model WorkoutSet {
  id                Int       @id @default(autoincrement())
  workout_exercise_id Int
  set_number        Int
  
  // Resistance training fields (existing)
  reps              Int?
  weight            Float?
  
  // Cardio fields (NEW)
  duration_seconds  Int?      // Duration in seconds
  distance_km       Float?    // Distance covered
  resistance_level  Int?      // 1-20 resistance on machine
  speed_kmh         Float?    // Speed (treadmill, bike)
  incline_percent   Float?    // Incline percentage (treadmill)
  calories          Int?      // Calories burned (machine reading)
  avg_heart_rate    Int?      // Average HR during interval
  
  // Stretching fields (NEW)
  hold_seconds      Int?      // Hold time for stretches
  
  // Common fields
  notes             String?
  completed         Boolean   @default(false)
  created_at        DateTime  @default(now())
  
  workout_exercise  WorkoutExercise @relation(fields: [workout_exercise_id], references: [id])
}
```

### **3. Update Template System**

**Update `TemplateExercise` model:**
```prisma
model TemplateExercise {
  id          Int      @id @default(autoincrement())
  template_id Int
  exercise_id Int
  order       Int
  
  // Resistance fields
  sets        Int?
  reps        Int?
  
  // Cardio fields (NEW)
  target_duration_minutes Int?  // "Run for 30 minutes"
  target_distance_km      Float? // "Run 5km"
  target_speed_kmh        Float? // "At 10 km/h"
  target_resistance       Int?   // "Resistance level 10"
  target_incline          Float? // "5% incline"
  
  // Stretching fields (NEW)
  target_hold_seconds     Int?   // "Hold for 60 seconds"
  
  notes       String?
  template    Template @relation(fields: [template_id], references: [id])
  exercise    Exercise @relation(fields: [exercise_id], references: [id])
}
```

---

## 📊 **New Cardio Exercises to Add**

### **Cardio Equipment:**

```typescript
const cardioExercises = [
  // Treadmill
  { name: 'Treadmill Running', type: 'CARDIO', category: 'cardio', muscle_group: 'cardiovascular' },
  { name: 'Treadmill Walking', type: 'CARDIO', category: 'cardio', muscle_group: 'cardiovascular' },
  { name: 'Treadmill Incline Walk', type: 'CARDIO', category: 'cardio', muscle_group: 'cardiovascular' },
  { name: 'Treadmill Sprint Intervals', type: 'CARDIO', category: 'cardio', muscle_group: 'cardiovascular' },
  
  // Rowing
  { name: 'Rowing Machine', type: 'CARDIO', category: 'cardio', muscle_group: 'full_body' },
  { name: 'Rowing Intervals', type: 'CARDIO', category: 'cardio', muscle_group: 'full_body' },
  
  // Bike
  { name: 'Stationary Bike', type: 'CARDIO', category: 'cardio', muscle_group: 'legs' },
  { name: 'Bike Intervals', type: 'CARDIO', category: 'cardio', muscle_group: 'legs' },
  { name: 'Air Bike', type: 'CARDIO', category: 'cardio', muscle_group: 'full_body' },
  
  // Other
  { name: 'Cross Trainer / Elliptical', type: 'CARDIO', category: 'cardio', muscle_group: 'full_body' },
  { name: 'Stair Stepper', type: 'CARDIO', category: 'cardio', muscle_group: 'legs' },
  { name: 'Ski Erg', type: 'CARDIO', category: 'cardio', muscle_group: 'full_body' },
  { name: 'Assault Bike', type: 'CARDIO', category: 'cardio', muscle_group: 'full_body' },
  
  // Bodyweight Cardio
  { name: 'Burpees', type: 'CARDIO', category: 'bodyweight', muscle_group: 'full_body' },
  { name: 'Jump Rope', type: 'CARDIO', category: 'cardio', muscle_group: 'cardiovascular' },
  { name: 'High Knees', type: 'CARDIO', category: 'bodyweight', muscle_group: 'legs' },
  { name: 'Mountain Climbers', type: 'CARDIO', category: 'bodyweight', muscle_group: 'full_body' },
  { name: 'Jumping Jacks', type: 'CARDIO', category: 'bodyweight', muscle_group: 'full_body' },
];
```

### **Stretching Exercises:**

```typescript
const stretchingExercises = [
  // Lower Body
  { name: 'Hamstring Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'hamstrings' },
  { name: 'Quad Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'quads' },
  { name: 'Hip Flexor Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'hip_flexors' },
  { name: 'Calf Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'calves' },
  { name: 'Glute Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'glutes' },
  { name: 'Pigeon Pose', type: 'STRETCHING', category: 'flexibility', muscle_group: 'hips' },
  
  // Upper Body
  { name: 'Chest Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'chest' },
  { name: 'Shoulder Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'shoulders' },
  { name: 'Tricep Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'triceps' },
  { name: 'Lat Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'lats' },
  { name: 'Neck Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'neck' },
  
  // Full Body
  { name: 'Cat-Cow Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'spine' },
  { name: 'Child\'s Pose', type: 'STRETCHING', category: 'flexibility', muscle_group: 'back' },
  { name: 'Downward Dog', type: 'STRETCHING', category: 'flexibility', muscle_group: 'full_body' },
  { name: 'Cobra Stretch', type: 'STRETCHING', category: 'flexibility', muscle_group: 'abs' },
  { name: 'Spinal Twist', type: 'STRETCHING', category: 'flexibility', muscle_group: 'spine' },
  
  // Dynamic Stretches
  { name: 'Leg Swings', type: 'STRETCHING', category: 'dynamic', muscle_group: 'legs' },
  { name: 'Arm Circles', type: 'STRETCHING', category: 'dynamic', muscle_group: 'shoulders' },
  { name: 'Hip Circles', type: 'STRETCHING', category: 'dynamic', muscle_group: 'hips' },
  { name: 'World\'s Greatest Stretch', type: 'STRETCHING', category: 'dynamic', muscle_group: 'full_body' },
];
```

---

## 🎨 **UI Changes Required**

### **1. Exercise Picker - Filter by Type**

**Current:** Shows all exercises in one list  
**New:** Tab filter at top:
- "Resistance" | "Cardio" | "Stretching"

### **2. Set Logging - Conditional Fields**

**NewWorkoutScreen.tsx - Dynamic Input Fields:**

```typescript
// Resistance Training
if (exercise.type === 'RESISTANCE') {
  return (
    <View>
      <TextInput label="Weight (kg)" />
      <TextInput label="Reps" />
    </View>
  );
}

// Cardio
if (exercise.type === 'CARDIO') {
  return (
    <View>
      <TextInput label="Duration (minutes)" />
      <TextInput label="Distance (km)" keyboardType="decimal" />
      <TextInput label="Resistance Level (1-20)" />
      <TextInput label="Speed (km/h)" />
      <TextInput label="Incline (%)" />
    </View>
  );
}

// Stretching
if (exercise.type === 'STRETCHING') {
  return (
    <View>
      <TextInput label="Duration (seconds)" />
      <Text>Hold for the specified time</Text>
    </View>
  );
}
```

### **3. Workout Detail View - Display Cardio Data**

**WorkoutDetailScreen.tsx:**

```typescript
// Resistance set
<Text>Set 1: 80kg × 8 reps</Text>

// Cardio set
<Text>Interval 1: 5 min, 1.2km, Resistance 12, Incline 5%</Text>

// Stretching set
<Text>Hold 1: 60 seconds</Text>
```

### **4. Progress Tracking - Cardio Charts**

**New chart types:**
- Distance over time (line chart)
- Duration improvements
- Speed/pace improvements
- Calories burned

---

## 🏆 **Badges - Cardio & Stretching**

### **New Badge Categories:**

#### **Cardio Badges:**

```typescript
const cardioBadges = [
  // Distance Milestones
  { name: 'First 5K', description: 'Complete your first 5km run', icon: 'run', tier: 'bronze', criteria: 'distance', threshold: 5 },
  { name: '10K Achiever', description: 'Complete a 10km run', icon: 'run', tier: 'silver', threshold: 10 },
  { name: 'Half Marathon', description: 'Complete 21km', icon: 'run', tier: 'gold', threshold: 21 },
  { name: 'Marathon Ready', description: 'Complete 42km', icon: 'run', tier: 'platinum', threshold: 42 },
  
  // Cumulative Distance
  { name: '100K Club', description: 'Run 100km total', icon: 'chart-line', tier: 'silver', criteria: 'total_distance', threshold: 100 },
  { name: '500K Club', description: 'Run 500km total', icon: 'chart-line', tier: 'gold', threshold: 500 },
  { name: '1000K Club', description: 'Run 1000km total', icon: 'chart-line', tier: 'platinum', threshold: 1000 },
  
  // Time-Based
  { name: 'Cardio Starter', description: '30 minutes of cardio', icon: 'timer', tier: 'bronze', criteria: 'duration', threshold: 30 },
  { name: 'Endurance Builder', description: '60 minutes of cardio', icon: 'timer', tier: 'silver', threshold: 60 },
  { name: 'Iron Lungs', description: '90 minutes of cardio', icon: 'timer', tier: 'gold', threshold: 90 },
  
  // Rowing Specific
  { name: '5K Rower', description: 'Row 5000 meters', icon: 'rowing', tier: 'silver', threshold: 5000 },
  { name: '10K Rower', description: 'Row 10000 meters', icon: 'rowing', tier: 'gold', threshold: 10000 },
  
  // Frequency
  { name: 'Cardio Consistency', description: '4 cardio sessions in a week', icon: 'calendar-check', tier: 'bronze', criteria: 'weekly_frequency', threshold: 4 },
];
```

#### **Flexibility Badges:**

```typescript
const flexibilityBadges = [
  { name: 'Flexibility Starter', description: 'Complete your first stretching session', icon: 'yoga', tier: 'bronze' },
  { name: 'Stretch Streak', description: '7 days of stretching', icon: 'yoga', tier: 'silver', criteria: 'streak', threshold: 7 },
  { name: 'Limber Legend', description: '30 days of stretching', icon: 'yoga', tier: 'gold', threshold: 30 },
  { name: 'Total Flexibility', description: 'Complete 100 stretching sessions', icon: 'yoga', tier: 'platinum', threshold: 100 },
];
```

---

## 🎯 **Goals - Cardio & Stretching**

### **New Goal Types:**

#### **Cardio Goals:**

```typescript
const cardioGoalTemplates = [
  // Distance Goals
  { type: 'cardio_distance', name: 'Run 5km', target: 5, unit: 'km', timeframe: 'single_session' },
  { type: 'cardio_distance', name: 'Run 10km', target: 10, unit: 'km', timeframe: 'single_session' },
  { type: 'cardio_cumulative', name: 'Run 50km this month', target: 50, unit: 'km', timeframe: 'monthly' },
  
  // Duration Goals
  { type: 'cardio_duration', name: '30 minutes of cardio', target: 30, unit: 'minutes', timeframe: 'single_session' },
  { type: 'cardio_duration', name: '60 minutes of cardio', target: 60, unit: 'minutes', timeframe: 'single_session' },
  
  // Frequency Goals
  { type: 'cardio_frequency', name: '3 cardio sessions per week', target: 3, unit: 'sessions', timeframe: 'weekly' },
  { type: 'cardio_frequency', name: '5 cardio sessions per week', target: 5, unit: 'sessions', timeframe: 'weekly' },
  
  // Speed Goals
  { type: 'cardio_speed', name: 'Run 5km under 30 minutes', target_distance: 5, target_time: 30, unit: 'min' },
  { type: 'cardio_speed', name: 'Run 10km under 60 minutes', target_distance: 10, target_time: 60, unit: 'min' },
];
```

#### **Flexibility Goals:**

```typescript
const flexibilityGoalTemplates = [
  { type: 'flexibility_frequency', name: 'Stretch 3 times per week', target: 3, unit: 'sessions', timeframe: 'weekly' },
  { type: 'flexibility_streak', name: 'Daily stretching for 7 days', target: 7, unit: 'days', timeframe: 'streak' },
  { type: 'flexibility_duration', name: '15 minutes of stretching', target: 15, unit: 'minutes', timeframe: 'single_session' },
];
```

### **Goal Tracking Logic:**

**Backend service methods:**
```typescript
// Check cardio distance goal
checkCardioDistanceGoal(userId, goalId) {
  // Sum distance_km from all cardio sets
  const totalDistance = await prisma.workoutSet.aggregate({
    where: { 
      workout_exercise: { 
        workout: { user_id: userId },
        exercise: { type: 'CARDIO' }
      }
    },
    _sum: { distance_km: true }
  });
  
  return totalDistance._sum.distance_km >= goal.target;
}

// Check flexibility frequency goal
checkFlexibilityFrequencyGoal(userId, goalId) {
  // Count workouts with STRETCHING exercises this week
  const stretchSessions = await prisma.workout.count({
    where: {
      user_id: userId,
      completed_at: { gte: startOfWeek, lte: endOfWeek },
      workout_exercises: {
        some: { exercise: { type: 'STRETCHING' } }
      }
    }
  });
  
  return stretchSessions >= goal.target;
}
```

---

## 🏋️ **Workout Integration - Warmup/Cooldown Auto-Suggest**

### **Option B: Auto-Suggest (Recommended)**

**Flow:**
1. User starts a resistance workout
2. App shows modal: "Would you like to add a warmup?"
   - Yes → Add 5-10 min dynamic warmup
   - No / Later → Skip
3. User completes resistance exercises
4. App shows modal: "Would you like to add a cooldown?"
   - Yes → Add 10-15 min stretching
   - No / Later → Skip

**Implementation:**
```typescript
// NewWorkoutScreen.tsx

const [showWarmupModal, setShowWarmupModal] = useState(true);
const [showCooldownModal, setShowCooldownModal] = useState(false);

// On workout start
useEffect(() => {
  if (workout.exercises.length > 0 && !workout.has_warmup) {
    setShowWarmupModal(true);
  }
}, []);

// On workout end (all sets completed)
const handleCompleteWorkout = () => {
  if (!workout.has_cooldown) {
    setShowCooldownModal(true);
  } else {
    finishWorkout();
  }
};

// Warmup Modal
<Modal visible={showWarmupModal}>
  <Text>Add a 5-minute warmup?</Text>
  <Text>Recommended: Dynamic stretches and light cardio</Text>
  <Button onPress={() => addWarmup('dynamic_stretch')}>Add Dynamic Warmup</Button>
  <Button onPress={() => addWarmup('light_cardio')}>Add Light Cardio</Button>
  <Button onPress={() => setShowWarmupModal(false)}>Skip</Button>
</Modal>

// Cooldown Modal
<Modal visible={showCooldownModal}>
  <Text>Add a 10-minute cooldown?</Text>
  <Text>Recommended: Static stretches for recovery</Text>
  <Button onPress={() => addCooldown('lower_body')}>Lower Body Stretch</Button>
  <Button onPress={() => addCooldown('upper_body')}>Upper Body Stretch</Button>
  <Button onPress={() => addCooldown('full_body')}>Full Body Stretch</Button>
  <Button onPress={() => setShowCooldownModal(false)}>Skip</Button>
</Modal>
```

**Pre-built Warmup/Cooldown Templates:**

```typescript
const warmupTemplates = {
  dynamic_stretch: {
    name: 'Dynamic Warmup (5 min)',
    exercises: [
      { name: 'Arm Circles', duration: 60 },
      { name: 'Leg Swings', duration: 60 },
      { name: 'Hip Circles', duration: 60 },
      { name: 'World\'s Greatest Stretch', duration: 120 },
    ]
  },
  light_cardio: {
    name: 'Light Cardio Warmup (5 min)',
    exercises: [
      { name: 'Treadmill Walking', duration: 300, resistance: 3, incline: 0 },
    ]
  }
};

const cooldownTemplates = {
  lower_body: {
    name: 'Lower Body Cooldown (10 min)',
    exercises: [
      { name: 'Hamstring Stretch', hold: 60 },
      { name: 'Quad Stretch', hold: 60 },
      { name: 'Hip Flexor Stretch', hold: 60 },
      { name: 'Calf Stretch', hold: 45 },
      { name: 'Glute Stretch', hold: 60 },
      { name: 'Pigeon Pose', hold: 90 },
    ]
  },
  upper_body: {
    name: 'Upper Body Cooldown (8 min)',
    exercises: [
      { name: 'Chest Stretch', hold: 60 },
      { name: 'Shoulder Stretch', hold: 60 },
      { name: 'Tricep Stretch', hold: 45 },
      { name: 'Lat Stretch', hold: 45 },
      { name: 'Neck Stretch', hold: 45 },
    ]
  },
  full_body: {
    name: 'Full Body Cooldown (15 min)',
    exercises: [
      // Combination of upper + lower
    ]
  }
};
```

---

## 📝 **Migration Strategy**

### **Step 1: Database Migration**

```bash
# Create migration
cd nodejs_space
npx prisma migrate dev --name add_cardio_and_stretching_support
```

**Migration file:**
```sql
-- Add exercise type enum
CREATE TYPE "ExerciseType" AS ENUM ('RESISTANCE', 'CARDIO', 'STRETCHING');

-- Add type column to Exercise table
ALTER TABLE "Exercise" ADD COLUMN "type" "ExerciseType" DEFAULT 'RESISTANCE';

-- Add cardio tracking fields to WorkoutSet
ALTER TABLE "WorkoutSet" ADD COLUMN "duration_seconds" INTEGER;
ALTER TABLE "WorkoutSet" ADD COLUMN "distance_km" DOUBLE PRECISION;
ALTER TABLE "WorkoutSet" ADD COLUMN "resistance_level" INTEGER;
ALTER TABLE "WorkoutSet" ADD COLUMN "speed_kmh" DOUBLE PRECISION;
ALTER TABLE "WorkoutSet" ADD COLUMN "incline_percent" DOUBLE PRECISION;
ALTER TABLE "WorkoutSet" ADD COLUMN "calories" INTEGER;
ALTER TABLE "WorkoutSet" ADD COLUMN "avg_heart_rate" INTEGER;
ALTER TABLE "WorkoutSet" ADD COLUMN "hold_seconds" INTEGER;

-- Add cardio fields to TemplateExercise
ALTER TABLE "TemplateExercise" ADD COLUMN "target_duration_minutes" INTEGER;
ALTER TABLE "TemplateExercise" ADD COLUMN "target_distance_km" DOUBLE PRECISION;
ALTER TABLE "TemplateExercise" ADD COLUMN "target_speed_kmh" DOUBLE PRECISION;
ALTER TABLE "TemplateExercise" ADD COLUMN "target_resistance" INTEGER;
ALTER TABLE "TemplateExercise" ADD COLUMN "target_incline" DOUBLE PRECISION;
ALTER TABLE "TemplateExercise" ADD COLUMN "target_hold_seconds" INTEGER;
```

### **Step 2: Seed Cardio & Stretching Exercises**

```typescript
// Add to seed file
const cardioExercises = [ /* ... */ ];
const stretchingExercises = [ /* ... */ ];

await prisma.exercise.createMany({
  data: [...cardioExercises, ...stretchingExercises]
});
```

### **Step 3: Update Frontend Components**

1. ✅ Update ExercisePicker - add type filter tabs
2. ✅ Update NewWorkoutScreen - conditional input fields
3. ✅ Update WorkoutDetailScreen - display cardio/stretch data
4. ✅ Add warmup/cooldown modals
5. ✅ Update ProgressScreen - cardio charts

### **Step 4: Update Goals & Badges**

1. ✅ Add cardio goal types to database
2. ✅ Add flexibility goal types
3. ✅ Add cardio badges
4. ✅ Add flexibility badges
5. ✅ Update goal tracking logic
6. ✅ Update badge award logic

---

## ⏱️ **Revised Timeline**

### **Day 1: Database & Backend (6-8 hours)**
- ✅ Create migration for ExerciseType enum
- ✅ Add cardio/stretching fields to WorkoutSet and TemplateExercise
- ✅ Seed 35+ cardio and stretching exercises
- ✅ Update API endpoints to handle cardio data
- ✅ Add cardio goal tracking logic
- ✅ Add cardio badges

### **Day 2: Frontend - Exercise Logging (6-8 hours)**
- ✅ Update ExercisePicker with type filter
- ✅ Add conditional input fields in NewWorkoutScreen
- ✅ Update WorkoutDetailScreen to display cardio data
- ✅ Update ProgressScreen with cardio charts
- ✅ Test logging all exercise types

### **Day 3: Warmup/Cooldown + Weight Unit (6-8 hours)**
- ✅ Create warmup/cooldown suggestion modals
- ✅ Add pre-built warmup/cooldown templates
- ✅ Integrate into workout flow
- ✅ Add weight unit toggle to Profile
- ✅ Create global weight context
- ✅ Update all weight displays across app

### **Day 4: Resistance Training Workouts (4-6 hours)**
- ✅ Create 9 new resistance workouts (calisthenics, HIIT, advanced)
- ✅ Add to seed file
- ✅ Test in app

### **Day 5: Cardio Workouts (4-5 hours)**
- ✅ Create 10+ cardio-focused workouts
- ✅ Include treadmill, rowing, mixed cardio
- ✅ Add to seed file
- ✅ Test in app

### **Day 6: Programs (8-10 hours)**
- ✅ Create 5 new programs
- ✅ Test program flow
- ✅ Verify all profile tags have matching content

**Total Time:** 28-37 hours (4-5 days)

---

## ✅ **Answers to Your Questions**

**1. Weight storage:** Store in **kg by default**, convert to lbs on display based on user preference (best for code consistency and DB storage).

**2. Cardio exercises in database:** **YES** - add as `ExerciseType.CARDIO` so users can log them in custom workouts and connect to goals.

**3. Stretching integration:** **Option B - Auto-suggest** with modals at start (warmup) and end (cooldown) of workouts. User can dismiss if they don't want/have time.

**4. Program recommendations:** **Just filter/display all** - not many programs currently, can add auto-recommendations later.

**5. Checkpoint saved:** ✅ **"Premium Pre-Cardio"** checkpoint created!

---

## 🚀 **Ready to Start?**

Shall I begin with **Day 1: Database & Backend**?

This includes:
- Creating the migration for ExerciseType
- Adding cardio/stretching fields
- Seeding 35+ new exercises
- Updating API endpoints
- Adding cardio goals & badges

Let me know and I'll get started! 💪
