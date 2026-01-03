import { PrismaClient, ExerciseType } from '@prisma/client';

const prisma = new PrismaClient();

const MISSING_EXERCISES = [
  { name: 'Inverted Rows', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Back', difficulty_level: 'intermediate' },
  { name: 'Incline Barbell Press', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Chest', difficulty_level: 'intermediate' },
  { name: 'Incline Dumbbell Flyes', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Chest', difficulty_level: 'intermediate' },
  { name: 'Incline Cable Flyes', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Chest', difficulty_level: 'intermediate' },
  { name: 'Wide Grip Pulldown', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Back', difficulty_level: 'intermediate' },
  { name: 'Incline Dumbbell Press', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Chest', difficulty_level: 'intermediate' },
  { name: 'Decline Cable Flyes', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Chest', difficulty_level: 'intermediate' },
  { name: 'JM Press', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Arms', difficulty_level: 'advanced' },
  { name: 'Hang Clean', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Olympic', difficulty_level: 'advanced' },
  { name: 'Medicine Ball Slams', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Core', difficulty_level: 'beginner' },
  { name: 'Kettlebell Swings', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Full Body', difficulty_level: 'intermediate' },
  { name: 'Battle Ropes', type: 'CARDIO' as ExerciseType, primary_muscle_group: 'Full Body', difficulty_level: 'intermediate' },
  { name: 'Prowler Push', type: 'CARDIO' as ExerciseType, primary_muscle_group: 'Legs', difficulty_level: 'advanced' },
  { name: 'Sled Push', type: 'CARDIO' as ExerciseType, primary_muscle_group: 'Legs', difficulty_level: 'advanced' },
  { name: 'Chest Press Machine', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Chest', difficulty_level: 'beginner' },
  { name: 'Cable Curl', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Arms', difficulty_level: 'beginner' },
  { name: 'Tricep Pushdown', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Arms', difficulty_level: 'beginner' },
  { name: 'Dumbbell Row', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Back', difficulty_level: 'intermediate' },
  { name: 'Ab Wheel Rollout', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Core', difficulty_level: 'advanced' },
  { name: 'Hanging Leg Raises', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Core', difficulty_level: 'intermediate' },
  { name: 'Glute Kickbacks', type: 'RESISTANCE' as ExerciseType, primary_muscle_group: 'Legs', difficulty_level: 'beginner' },
];

async function addMissingExercises() {
  console.log('\n========== ADDING MISSING EXERCISES ==========\n');
  
  let added = 0;
  let skipped = 0;
  
  for (const exercise of MISSING_EXERCISES) {
    try {
      const existing = await prisma.exercise_library.findFirst({
        where: { name: exercise.name }
      });
      
      if (existing) {
        console.log(`Skipped: ${exercise.name} (already exists)`);
        skipped++;
        continue;
      }
      
      await prisma.exercise_library.create({
        data: exercise
      });
      
      console.log(`Added: ${exercise.name} (${exercise.type})`);
      added++;
    } catch (error: any) {
      console.error(`Error adding ${exercise.name}:`, error.message);
    }
  }
  
  console.log(`\nSummary: ${added} added, ${skipped} skipped\n`);
  await prisma.$disconnect();
}

addMissingExercises();
