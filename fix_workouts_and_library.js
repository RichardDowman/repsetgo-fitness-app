const { PrismaClient } = require('./nodejs_space/node_modules/.prisma/client');
const prisma = new PrismaClient();

const EXERCISE_TYPE_MAP = {
  // CARDIO
  'Treadmill': 'CARDIO',
  'Treadmill Walking': 'CARDIO',
  'Stationary Bike': 'CARDIO',
  'Rowing Machine': 'CARDIO',
  'Jump Rope': 'CARDIO',
  'Battle Ropes': 'CARDIO',
  'Air Bike': 'CARDIO',
  'Assault Bike': 'CARDIO',
  'Cross Trainer / Elliptical': 'CARDIO',
  'Ski Erg': 'CARDIO',
  'Stair Stepper': 'CARDIO',
  
  // STRETCHING
  'Hamstring Stretch': 'STRETCHING',
  'Quad Stretch': 'STRETCHING',
  'Chest Stretch': 'STRETCHING',
  'Shoulder Stretch': 'STRETCHING',
  'Calf Stretch': 'STRETCHING',
  'Hip Flexor Stretch': 'STRETCHING',
  'IT Band Stretch': 'STRETCHING',
  'Glute Stretch': 'STRETCHING',
  'Cat-Cow Stretch': 'STRETCHING',
  'Lat Stretch': 'STRETCHING',
  'Tricep Stretch': 'STRETCHING',
  'Neck Stretch': 'STRETCHING',
  'Wrist Stretch': 'STRETCHING',
  'Spinal Twist': 'STRETCHING',
  'Seated Forward Fold': 'STRETCHING',
  'Pigeon Pose': 'STRETCHING',
  'Figure 4 Stretch': 'STRETCHING',
  'Downward Dog': 'STRETCHING',
  'Cobra Stretch': 'STRETCHING',
  "Child's Pose": 'STRETCHING',
  
  // Dynamic stretches
  'Arm Circles': 'STRETCHING',
  'Leg Swings': 'STRETCHING',
  'Torso Twists': 'STRETCHING',
  'Hip Circles': 'STRETCHING',
  'Ankle Circles': 'STRETCHING',
  'High Kicks': 'STRETCHING',
  "World's Greatest Stretch": 'STRETCHING'
};

const UNCATEGORIZED_FIX = {
  'Bird Dog': 'bodyweight',
  'Glute Bridge': 'bodyweight',
  'Wall Slides': 'mobility',
  'Bent Over Dumbbell Row': 'strength',
  'Cable Lateral Raises': 'strength',
  'Chest Supported Row': 'strength',
  'Concentration Curl': 'strength',
  'Dumbbell Row': 'strength',
  'One Arm Dumbbell Row': 'strength',
  'Goblet Squat': 'strength',
  'Good Mornings': 'strength',
  'Hack Squat': 'strength',
  'Hip Thrust': 'strength',
  'Neutral Grip Pull Ups': 'strength',
  'Sumo Squat': 'strength'
};

async function fixWorkoutsAndLibrary() {
  console.log('=== STARTING REPSETGO WORKOUTS & LIBRARY CLEANUP ===\n');
  
  // STEP 1: Fix uncategorized exercises
  console.log('STEP 1: Fixing uncategorized exercises...');
  let fixedCount = 0;
  for (const [exerciseName, newCategory] of Object.entries(UNCATEGORIZED_FIX)) {
    const result = await prisma.exercise_library.updateMany({
      where: { name: exerciseName },
      data: { category: newCategory }
    });
    if (result.count > 0) {
      console.log(`  ✅ ${exerciseName} → ${newCategory}`);
      fixedCount += result.count;
    }
  }
  console.log(`\n  Fixed ${fixedCount} uncategorized exercises\n`);
  
  // STEP 2: Move Walking Lunges to strength
  console.log('STEP 2: Moving Walking Lunges to strength...');
  const walkingLungesResult = await prisma.exercise_library.updateMany({
    where: { name: 'Walking Lunges' },
    data: { category: 'strength' }
  });
  if (walkingLungesResult.count > 0) {
    console.log('  ✅ Walking Lunges moved to strength\n');
  }
  
  // STEP 3: Fix workouts
  console.log('STEP 3: Fixing all workouts...');
  const workouts = await prisma.repsetgo_workouts.findMany();
  
  let workoutsUpdated = 0;
  for (const workout of workouts) {
    let exercises = workout.exercises;
    let hasChanges = false;
    
    exercises = exercises.map(ex => {
      const originalName = ex.name || ex.exerciseName;
      let newName = originalName;
      let newType = ex.type || ex.exerciseType || 'RESISTANCE';
      
      // Replace Treadmill Walking with Treadmill
      if (originalName === 'Treadmill Walking') {
        newName = 'Treadmill';
        hasChanges = true;
      }
      
      // Fix exercise type
      const correctType = EXERCISE_TYPE_MAP[newName] || 'RESISTANCE';
      if (correctType !== newType) {
        newType = correctType;
        hasChanges = true;
      }
      
      return {
        ...ex,
        name: newName,
        exerciseName: newName,
        type: newType,
        exerciseType: newType
      };
    });
    
    if (hasChanges) {
      await prisma.repsetgo_workouts.update({
        where: { id: workout.id },
        data: { exercises }
      });
      console.log(`  ✅ Updated: ${workout.name}`);
      workoutsUpdated++;
    }
  }
  
  console.log(`\n  Updated ${workoutsUpdated} workouts\n`);
  
  // STEP 4: Verification
  console.log('\n=== VERIFICATION ===\n');
  
  const uncategorized = await prisma.exercise_library.count({
    where: { category: null }
  });
  console.log(`Uncategorized exercises: ${uncategorized}`);
  
  const workoutsCheck = await prisma.repsetgo_workouts.findMany();
  let foundOldName = false;
  workoutsCheck.forEach(w => {
    w.exercises.forEach(ex => {
      const name = ex.name || ex.exerciseName;
      if (name === 'Treadmill Walking') {
        console.log(`❌ Still found Treadmill Walking in: ${w.name}`);
        foundOldName = true;
      }
    });
  });
  
  if (!foundOldName) {
    console.log('✅ No Treadmill Walking found in workouts');
  }
  
  console.log('\n=== CLEANUP COMPLETE ===');
  
  await prisma.$disconnect();
}

fixWorkoutsAndLibrary().catch(console.error);
