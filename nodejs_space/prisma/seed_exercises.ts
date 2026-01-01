import { PrismaClient, ExerciseType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding exercise library...');

  // Cardio Exercises
  const cardioExercises = [
    // Treadmill
    { name: 'Treadmill Running', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'cardiovascular' },
    { name: 'Treadmill Walking', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'cardiovascular' },
    { name: 'Treadmill Incline Walk', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'cardiovascular' },
    { name: 'Treadmill Sprint Intervals', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'cardiovascular' },
    
    // Rowing
    { name: 'Rowing Machine', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'full_body' },
    { name: 'Rowing Intervals', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'full_body' },
    
    // Bike
    { name: 'Stationary Bike', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'legs' },
    { name: 'Bike Intervals', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'legs' },
    { name: 'Air Bike', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'full_body' },
    
    // Other Machines
    { name: 'Cross Trainer / Elliptical', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'full_body' },
    { name: 'Stair Stepper', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'legs' },
    { name: 'Ski Erg', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'full_body' },
    { name: 'Assault Bike', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'full_body' },
    
    // Bodyweight Cardio
    { name: 'Burpees', type: ExerciseType.CARDIO, category: 'bodyweight', muscle_group: 'full_body' },
    { name: 'Jump Rope', type: ExerciseType.CARDIO, category: 'cardio', muscle_group: 'cardiovascular' },
    { name: 'High Knees', type: ExerciseType.CARDIO, category: 'bodyweight', muscle_group: 'legs' },
    { name: 'Mountain Climbers', type: ExerciseType.CARDIO, category: 'bodyweight', muscle_group: 'full_body' },
    { name: 'Jumping Jacks', type: ExerciseType.CARDIO, category: 'bodyweight', muscle_group: 'full_body' },
    { name: 'Box Jumps', type: ExerciseType.CARDIO, category: 'plyometric', muscle_group: 'legs' },
    { name: 'Shuttle Runs', type: ExerciseType.CARDIO, category: 'agility', muscle_group: 'cardiovascular' },
  ];

  // Stretching & Flexibility Exercises
  const stretchingExercises = [
    // Lower Body Stretches
    { name: 'Hamstring Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'hamstrings' },
    { name: 'Quad Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'quads' },
    { name: 'Hip Flexor Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'hip_flexors' },
    { name: 'Calf Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'calves' },
    { name: 'Glute Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'glutes' },
    { name: 'Pigeon Pose', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'hips' },
    { name: 'Figure 4 Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'hips' },
    { name: 'IT Band Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'it_band' },
    
    // Upper Body Stretches
    { name: 'Chest Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'chest' },
    { name: 'Shoulder Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'shoulders' },
    { name: 'Tricep Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'triceps' },
    { name: 'Lat Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'lats' },
    { name: 'Neck Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'neck' },
    { name: 'Wrist Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'wrists' },
    
    // Full Body & Core
    { name: 'Cat-Cow Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'spine' },
    { name: "Child's Pose", type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'back' },
    { name: 'Downward Dog', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'full_body' },
    { name: 'Cobra Stretch', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'abs' },
    { name: 'Spinal Twist', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'spine' },
    { name: 'Seated Forward Fold', type: ExerciseType.STRETCHING, category: 'flexibility', muscle_group: 'hamstrings' },
    
    // Dynamic Stretches
    { name: 'Leg Swings', type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'legs' },
    { name: 'Arm Circles', type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'shoulders' },
    { name: 'Hip Circles', type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'hips' },
    { name: "World's Greatest Stretch", type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'full_body' },
    { name: 'Walking Lunges', type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'legs' },
    { name: 'High Kicks', type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'hamstrings' },
    { name: 'Torso Twists', type: ExerciseType.STRETCHING, category: 'dynamic', muscle_group: 'core' },
  ];

  // Resistance Training Exercises (popular ones)
  const resistanceExercises = [
    // Chest
    { name: 'Barbell Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Incline Barbell Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Decline Barbell Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Dumbbell Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Incline Dumbbell Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Decline Dumbbell Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Dumbbell Flyes', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Cable Flyes', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'chest' },
    { name: 'Push Ups', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'chest' },
    
    // Back
    { name: 'Deadlift', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'back' },
    { name: 'Barbell Row', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'back' },
    { name: 'Pendlay Row', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'back' },
    { name: 'T-Bar Row', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'back' },
    { name: 'Pull Ups', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'back' },
    { name: 'Chin Ups', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'back' },
    { name: 'Lat Pulldown', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'lats' },
    { name: 'Seated Cable Row', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'back' },
    { name: 'Face Pulls', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'rear_delts' },
    
    // Legs
    { name: 'Barbell Squat', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'legs' },
    { name: 'Front Squat', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'quads' },
    { name: 'Leg Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'legs' },
    { name: 'Romanian Deadlift', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'hamstrings' },
    { name: 'Leg Curl', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'hamstrings' },
    { name: 'Leg Extension', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'quads' },
    { name: 'Lunges', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'legs' },
    { name: 'Bulgarian Split Squat', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'legs' },
    { name: 'Calf Raises', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'calves' },
    
    // Shoulders
    { name: 'Overhead Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'shoulders' },
    { name: 'Dumbbell Shoulder Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'shoulders' },
    { name: 'Lateral Raises', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'side_delts' },
    { name: 'Front Raises', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'front_delts' },
    { name: 'Rear Delt Flyes', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'rear_delts' },
    { name: 'Arnold Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'shoulders' },
    
    // Arms
    { name: 'Barbell Curl', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'biceps' },
    { name: 'Dumbbell Curl', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'biceps' },
    { name: 'Hammer Curl', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'biceps' },
    { name: 'Preacher Curl', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'biceps' },
    { name: 'Rope Tricep Pushdown', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'triceps' },
    { name: 'Overhead Tricep Extension', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'triceps' },
    { name: 'Dips', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'triceps' },
    { name: 'Close Grip Bench Press', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'triceps' },
    
    // Core
    { name: 'Plank', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'core' },
    { name: 'Side Plank', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'obliques' },
    { name: 'Crunches', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'abs' },
    { name: 'Leg Raises', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'abs' },
    { name: 'Russian Twists', type: ExerciseType.RESISTANCE, category: 'bodyweight', muscle_group: 'obliques' },
    { name: 'Cable Crunches', type: ExerciseType.RESISTANCE, category: 'strength', muscle_group: 'abs' },
    
    // Olympic / Power
    { name: 'Power Clean', type: ExerciseType.RESISTANCE, category: 'olympic', muscle_group: 'full_body' },
    { name: 'Clean and Jerk', type: ExerciseType.RESISTANCE, category: 'olympic', muscle_group: 'full_body' },
    { name: 'Snatch', type: ExerciseType.RESISTANCE, category: 'olympic', muscle_group: 'full_body' },
    { name: 'Push Press', type: ExerciseType.RESISTANCE, category: 'olympic', muscle_group: 'shoulders' },
    { name: 'Hang Power Clean', type: ExerciseType.RESISTANCE, category: 'olympic', muscle_group: 'full_body' },
  ];

  // Combine all exercises
  const allExercises = [
    ...cardioExercises,
    ...stretchingExercises,
    ...resistanceExercises,
  ];

  // Insert exercises (skip if already exists)
  for (const exercise of allExercises) {
    try {
      await prisma.exercise_library.upsert({
        where: { name: exercise.name },
        update: {},
        create: exercise,
      });
      console.log(`✓ Added: ${exercise.name} (${exercise.type})`);
    } catch (error) {
      console.log(`⚠ Skipped: ${exercise.name} (already exists)`);
    }
  }

  console.log('\n✅ Exercise library seeded successfully!');
  console.log(`Total exercises: ${allExercises.length}`);
  console.log(`  - Cardio: ${cardioExercises.length}`);
  console.log(`  - Stretching: ${stretchingExercises.length}`);
  console.log(`  - Resistance: ${resistanceExercises.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
