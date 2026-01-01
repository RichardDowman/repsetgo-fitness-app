# RepSetGo Content Expansion Plan

## 🚨 **Critical Issues to Fix First**

### **1. Weight Unit Preference - GLOBAL FIX REQUIRED**

**Current State:**
- ✅ Database field exists: `weight_unit` (kg or lbs)
- ❌ NOT shown in Profile UI
- ❌ Hardcoded "kg" in 10+ screens:
  - WorkoutDetailScreen
  - ProgressScreen
  - ExerciseProgressionScreen
  - AssessmentScreen
  - ProgramsScreen
  - And more...

**Fix Required:**
1. Add weight unit toggle to Profile screen (kg/lbs radio buttons)
2. Create global weight unit context/hook to access user preference
3. Update ALL weight displays across app:
   - Workout sets (kg → lbs conversion)
   - Body measurements
   - Progress tracking
   - Personal records
   - Calculator screens
   - Program weights
4. Add conversion helper functions:
   - `kgToLbs(kg)` = kg × 2.20462
   - `lbsToKg(lbs)` = lbs × 0.453592
   - `displayWeight(weight, unit)` - shows correct unit

**Estimated Time:** 2-3 hours

---

## 📋 **Content Expansion Breakdown**

### **Phase 1: Resistance Training Gaps** (Priority 1)

#### **A. Calisthenics Workouts (4 new)**

**1. Beginner Bodyweight Basics**
- Difficulty: Beginner
- Duration: 30-40 min
- Tags: `calisthenics`, `beginner`, `bodyweight`, `general_fitness`
- Exercises:
  - Push-up variations (knee, incline, standard)
  - Bodyweight squats
  - Assisted pull-ups (band or negatives)
  - Dips (bench or parallel bars)
  - Plank holds
  - Lunges

**2. Intermediate Calisthenics Strength**
- Difficulty: Intermediate
- Duration: 45-50 min
- Tags: `calisthenics`, `intermediate`, `strength`
- Exercises:
  - Weighted pull-ups
  - Weighted dips
  - Pistol squat progressions
  - L-sit holds
  - Handstand wall holds
  - Archer push-ups

**3. Advanced Calisthenics Skills**
- Difficulty: Advanced
- Duration: 60 min
- Tags: `calisthenics`, `advanced`, `skills`
- Exercises:
  - Muscle-up progressions
  - Front lever progressions
  - Planche lean progressions
  - One-arm pull-up progressions
  - Handstand push-ups
  - Human flag work

**4. Calisthenics HIIT Circuit**
- Difficulty: Intermediate
- Duration: 30-35 min
- Tags: `calisthenics`, `intermediate`, `conditioning`, `weight_loss`
- Exercises:
  - Burpees
  - Jump squats
  - Mountain climbers
  - Spider-man push-ups
  - Tuck jumps
  - High knees

---

#### **B. Weight Loss / HIIT Workouts (3 new)**

**5. Beginner Fat Burner Circuit**
- Difficulty: Beginner
- Duration: 25-30 min
- Tags: `weight_loss`, `beginner`, `circuit`, `conditioning`
- Exercises:
  - Bodyweight squats
  - Modified push-ups
  - Step-ups
  - Plank holds
  - Walking lunges
  - Jumping jacks
- Format: 3 rounds, 40 sec work / 20 sec rest

**6. HIIT Fat Shredder**
- Difficulty: Intermediate
- Duration: 30-35 min
- Tags: `weight_loss`, `intermediate`, `hiit`, `conditioning`
- Exercises:
  - Burpees
  - Kettlebell swings
  - Box jumps
  - Battle ropes
  - Sled push
  - Ski erg intervals
- Format: 4 rounds, 30 sec max effort / 30 sec rest

**7. Low-Impact Conditioning**
- Difficulty: Beginner
- Duration: 30-35 min
- Tags: `weight_loss`, `beginner`, `low_impact`, `conditioning`
- Exercises:
  - Rower intervals
  - Cross trainer
  - Bike intervals
  - Light kettlebell swings
  - Step-ups (slow)
  - Elliptical

---

#### **C. Advanced Workouts (2 new)**

**8. Advanced Volume Accumulation**
- Difficulty: Advanced
- Duration: 75-90 min
- Tags: `hypertrophy`, `advanced`, `volume`, `bodybuilding`
- Exercises:
  - Incline Barbell Press (5 sets × 12-15)
  - Weighted Pull-ups (5 sets × 8-10)
  - Barbell Squats (5 sets × 10-12)
  - Romanian Deadlifts (4 sets × 12-15)
  - Face Pulls (4 sets × 20)
  - Cable Flyes (4 sets × 15)
  - Leg Press (4 sets × 15-20)

**9. Olympic Lifting Complex**
- Difficulty: Advanced
- Duration: 60-70 min
- Tags: `athletic`, `advanced`, `explosive`, `olympic`
- Exercises:
  - Hang Power Clean (5 sets × 3)
  - Push Press (4 sets × 5)
  - Front Squat (4 sets × 5)
  - Hang Power Snatch (4 sets × 3)
  - Overhead Squat (3 sets × 5)
  - Clean Pulls (3 sets × 5)

---

### **Phase 2: Cardio Equipment Workouts** (Priority 2)

#### **A. Treadmill Workouts (3 new)**

**10. Treadmill Sprint Intervals**
- Difficulty: Intermediate
- Duration: 25-30 min
- Tags: `cardio`, `intermediate`, `treadmill`, `conditioning`
- Format:
  - 5 min warmup jog
  - 8 rounds: 30 sec sprint / 90 sec walk
  - 5 min cooldown

**11. Treadmill Incline Hike**
- Difficulty: Beginner
- Duration: 35-40 min
- Tags: `cardio`, `beginner`, `treadmill`, `endurance`
- Format:
  - 5 min flat warmup
  - 25 min progressive incline (5% → 12%)
  - 5 min flat cooldown

**12. Treadmill Tempo Run**
- Difficulty: Advanced
- Duration: 45-50 min
- Tags: `cardio`, `advanced`, `treadmill`, `endurance`
- Format:
  - 10 min warmup
  - 30 min tempo pace (70-80% max HR)
  - 5 min cooldown

---

#### **B. Rowing Machine Workouts (2 new)**

**13. Rower Power Intervals**
- Difficulty: Intermediate
- Duration: 20-25 min
- Tags: `cardio`, `intermediate`, `rowing`, `conditioning`
- Format:
  - 5 min warmup (easy pace)
  - 6 rounds: 500m max effort / 2 min rest
  - 3 min cooldown

**14. Rower Endurance Builder**
- Difficulty: Beginner
- Duration: 30-35 min
- Tags: `cardio`, `beginner`, `rowing`, `endurance`
- Format:
  - 5 min warmup
  - 20 min steady-state (conversational pace)
  - 5 min cooldown

---

#### **C. Mixed Cardio Workouts (2 new)**

**15. Cross Trainer HIIT**
- Difficulty: Intermediate
- Duration: 25-30 min
- Tags: `cardio`, `intermediate`, `cross_trainer`, `hiit`
- Format:
  - 5 min warmup
  - 10 rounds: 45 sec high resistance / 45 sec low resistance
  - 5 min cooldown

**16. Cardio Circuit Rotation**
- Difficulty: Intermediate
- Duration: 40-45 min
- Tags: `cardio`, `intermediate`, `variety`, `conditioning`
- Format:
  - 5 min treadmill warmup
  - 5 min rower intervals
  - 5 min cross trainer
  - 5 min stepper
  - 5 min bike
  - 5 min battle ropes
  - 5 min cooldown stretch

---

### **Phase 3: Flexibility & Mobility** (Priority 3)

#### **A. Stretching/Mobility Workouts (4 new)**

**17. Dynamic Warmup - Strength Training**
- Difficulty: All levels
- Duration: 10-12 min
- Tags: `warmup`, `mobility`, `strength`
- Exercises:
  - Cat-cow stretches
  - World's greatest stretch
  - Leg swings (front/back, side-to-side)
  - Arm circles
  - Hip circles
  - Bodyweight squats
  - Shoulder dislocations (band)

**18. Dynamic Warmup - Cardio**
- Difficulty: All levels
- Duration: 8-10 min
- Tags: `warmup`, `mobility`, `cardio`
- Exercises:
  - Light jogging
  - High knees
  - Butt kicks
  - Lateral shuffles
  - Carioca
  - Walking lunges
  - Leg swings

**19. Post-Workout Stretch - Lower Body**
- Difficulty: All levels
- Duration: 12-15 min
- Tags: `cooldown`, `stretching`, `flexibility`
- Exercises:
  - Hamstring stretch (each leg, 60 sec)
  - Quad stretch (each leg, 60 sec)
  - Hip flexor stretch (each leg, 60 sec)
  - Pigeon pose (each leg, 90 sec)
  - Calf stretch (each leg, 45 sec)
  - Glute stretch (each leg, 60 sec)
  - Spinal twist (each side, 60 sec)

**20. Post-Workout Stretch - Upper Body**
- Difficulty: All levels
- Duration: 10-12 min
- Tags: `cooldown`, `stretching`, `flexibility`
- Exercises:
  - Chest doorway stretch (60 sec)
  - Lat stretch (each side, 45 sec)
  - Tricep stretch (each arm, 45 sec)
  - Shoulder cross-body stretch (each arm, 45 sec)
  - Neck stretches (all directions, 30 sec each)
  - Wrist stretches (60 sec)
  - Child's pose (90 sec)

**21. Yoga Flow for Athletes**
- Difficulty: Beginner
- Duration: 30-35 min
- Tags: `flexibility`, `mobility`, `recovery`, `yoga`
- Flow:
  - Sun salutation sequence (3 rounds)
  - Warrior poses (I, II, III)
  - Triangle pose
  - Pigeon pose
  - Seated forward fold
  - Spinal twists
  - Savasana (5 min)

**22. Active Recovery & Mobility**
- Difficulty: All levels
- Duration: 25-30 min
- Tags: `recovery`, `mobility`, `foam_rolling`
- Activities:
  - Foam rolling (quads, hamstrings, glutes, back) - 10 min
  - Dynamic stretching - 8 min
  - Light yoga flow - 7 min
  - Breathing exercises - 5 min

---

### **Phase 4: New Programs** (Priority 4)

#### **A. Beginner Bodyweight Program**
- Name: "Calisthenics Foundation"
- Duration: 4 weeks
- Frequency: 3x/week
- Difficulty: Beginner
- Focus: Build bodyweight strength foundation
- Progression: Week 1-2 (easier variations) → Week 3-4 (standard forms)

#### **B. Fat Loss Circuit Program**
- Name: "Shred & Condition"
- Duration: 4 weeks
- Frequency: 4x/week
- Difficulty: Intermediate
- Focus: Fat loss through circuits + cardio
- Progression: Week 1-2 (40 sec work) → Week 3-4 (50 sec work)

#### **C. Intermediate Strength Program**
- Name: "5x5 Progressive Strength"
- Duration: 6 weeks
- Frequency: 3x/week
- Difficulty: Intermediate
- Focus: Linear strength progression
- Progression: Week 1 (70%) → Week 6 (85%)

#### **D. Cardio Conditioning Program**
- Name: "Endurance Builder"
- Duration: 6 weeks
- Frequency: 4x/week
- Difficulty: Beginner-Intermediate
- Focus: Build cardiovascular base
- Mix of: Treadmill, rower, bike, circuits

#### **E. Athletic Performance Program**
- Name: "Explosive Power Protocol"
- Duration: 6 weeks
- Frequency: 4x/week
- Difficulty: Intermediate-Advanced
- Focus: Speed, power, agility
- Mix of: Olympic lifts, plyometrics, sprints

---

## 📊 **Content Summary**

### **Total New Content:**
- **22 new workouts**:
  - 4 Calisthenics
  - 3 Weight Loss/HIIT
  - 2 Advanced resistance
  - 7 Cardio equipment
  - 6 Stretching/mobility
- **5 new programs**:
  - Calisthenics Foundation
  - Shred & Condition
  - 5x5 Strength
  - Endurance Builder
  - Explosive Power

### **Coverage After Completion:**

| Category | Before | After | Status |
|----------|--------|-------|--------|
| **Difficulty Levels** | | | |
| Beginner | 3 | 11 | ✅ Excellent |
| Intermediate | 7 | 16 | ✅ Excellent |
| Advanced | 1 | 5 | ✅ Good |
| **Training Goals** | | | |
| Strength | 4 | 6 | ✅ Good |
| Hypertrophy | 5 | 6 | ✅ Good |
| Weight Loss | 0 | 6 | ✅ Excellent |
| Athletic | 2 | 4 | ✅ Good |
| Endurance | 1 | 8 | ✅ Excellent |
| Flexibility | 0 | 6 | ✅ Excellent |
| **Training Styles** | | | |
| Powerlifting | 3 | 3 | ✅ Good |
| Bodybuilding | 4 | 5 | ✅ Good |
| Calisthenics | 0 | 5 | ✅ Excellent |
| Cardio | 1 | 8 | ✅ Excellent |
| CrossFit/Athletic | 2 | 4 | ✅ Good |
| Yoga/Mobility | 0 | 6 | ✅ Excellent |

### **Profile Tag Coverage:**

**Skill Levels:** ✅ All covered (beginner → advanced)

**Training Goals:** ✅ All covered
- strength ✅
- hypertrophy ✅
- endurance ✅ (NEW)
- weight_loss ✅ (NEW)
- general_fitness ✅

**Training Styles:** ✅ All covered
- powerlifting ✅
- bodybuilding ✅
- crossfit ✅
- calisthenics ✅ (NEW)
- running ✅ (NEW)
- sports ✅ (athletic workouts)

**Multi-Tag Matching Examples:**
- User: `intermediate + calisthenics + strength` → 3 perfect matches
- User: `beginner + weight_loss + low_impact` → 4 perfect matches
- User: `advanced + bodybuilding + hypertrophy` → 2 perfect matches
- User: `intermediate + endurance + cardio` → 5 perfect matches

---

## ⏱️ **Implementation Timeline**

### **Phase 1: Weight Unit Global Fix** (Priority 0)
**Time:** 2-3 hours
**Tasks:**
1. Add weight unit toggle to Profile UI
2. Create global weight unit context
3. Update all weight displays (10+ screens)
4. Add conversion helpers
5. Test thoroughly

### **Phase 2: Resistance Training Gaps**
**Time:** 6-8 hours
**Tasks:**
1. Create 9 new workouts (calisthenics, weight loss, advanced)
2. Add to seed file
3. Test in app

### **Phase 3: Cardio Equipment Workouts**
**Time:** 4-5 hours
**Tasks:**
1. Create 7 cardio workouts
2. Add to seed file
3. Test in app

### **Phase 4: Flexibility & Mobility**
**Time:** 3-4 hours
**Tasks:**
1. Create 6 stretching/mobility workouts
2. Add to seed file
3. Test in app

### **Phase 5: New Programs**
**Time:** 8-10 hours
**Tasks:**
1. Design 5 full programs (6-24 workouts each)
2. Add to seed file
3. Test program flow

**Total Estimated Time:** 23-30 hours (3-4 days of focused work)

---

## 🎯 **Recommendation**

### **Execution Order:**

**Day 1:**
1. ✅ Fix weight unit global issue (2-3 hours)
2. ✅ Create 9 resistance training workouts (6-8 hours)

**Day 2:**
3. ✅ Create 7 cardio workouts (4-5 hours)
4. ✅ Create 6 flexibility workouts (3-4 hours)

**Day 3:**
5. ✅ Create 5 new programs (8-10 hours)

**Day 4:**
6. ✅ Testing, refinement, multi-tag verification

---

## ❓ **Questions for User**

1. **Weight unit scope**: Should workout templates/programs store weights in kg by default, then convert on display? Or store in user's preferred unit?

2. **Cardio exercise library**: Should we add treadmill/rower/bike as "exercises" in the database so users can log them in custom workouts?

3. **Stretching integration**: Should warmup/cooldown stretches be:
   - a) Separate standalone workouts (user chooses)
   - b) Automatically suggested before/after workouts
   - c) Embedded in workout templates

4. **Program recommendations**: Should programs be auto-recommended based on profile tags? Or just filtered/sorted?

5. **Ready to proceed?** Shall I start with Day 1 (weight unit fix + resistance workouts)?
