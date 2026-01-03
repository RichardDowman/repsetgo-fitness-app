import { PrismaClient, ExerciseType } from '@prisma/client';

const prisma = new PrismaClient();

interface MissingExercise {
  name: string;
  type: ExerciseType;
  muscle_group: string;
  difficulty: string;
}

const MISSING_EXERCISES: MissingExercise[] = [
  { name: 'Inverted Rows', type: 'RESISTANCE', muscle_group: 'Back', difficulty: 'intermediate' },
  { name: 'Incline Barbell Press', type: 'RESISTANCE', muscle_group: 'Chest', difficulty: 'intermediate' },
  { name: 'Incline Dumbbell Flyes', type: 'RESISTANCE', muscle_group: 'Chest', difficulty: 'intermediate' },
  { name: 'Incline Cable Flyes', type: 'RESISTANCE', muscle_group: 'Chest', difficulty: 'intermediate' },
  { name: 'Wide Grip Pulldown', type: 'RESISTANCE', muscle_group: 'Back', difficulty: 'intermediate' },
  { name: 'Incline Dumbbell Press', type: 'RESISTANCE', muscle_group: 'Chest', difficulty: 'intermediate' },
  { name: 'Decline Cable Flyes', type: 'RESISTANCE', muscle_group: 'Chest', difficulty: 'intermediate' },
  { name: 'JM Press', type: 'RESISTANCE', muscle_group: 'Arms', difficulty: 'advanced' },
  { name: 'Hang Clean', type: 'RESISTANCE', muscle_group: 'Olympic', difficulty: 'advanced' },
  { name: 'Medicine Ball Slams', type: 'RESISTANCE', muscle_group: 'Core', difficulty: 'beginner' },
  { name: 'Kettlebell Swings', type: 'RESISTANCE', muscle_group: 'Full Body', difficulty: 'intermediate' },
  { name: 'Battle Ropes', type: 'CARDIO', muscle_group: 'Full Body', difficulty: 'intermediate' },
  { name: 'Prowler Push', type: 'CARDIO', muscle_group: 'Legs', difficulty: 'advanced' },
  { name: 'Sled Push', type: 'CARDIO', muscle_group: 'Legs', difficulty: 'advanced' },
  { name: 'Chest Press Machine', type: 'RESISTANCE', muscle_group: 'Chest', difficulty: 'beginner' },
  { name: 'Cable Curl', type: 'RESISTANCE', muscle_group: 'Arms', difficulty: 'beginner' },
  { name: 'Tricep Pushdown', type: 'RESISTANCE', muscle_group: 'Arms', difficulty: 'beginner' },
  { name: 'Dumbbell Row', type: 'RESISTANCE', muscle_group: 'Back', difficulty: 'intermediate' },
  { name: 'Ab Wheel Rollout', type: 'RESISTANCE', muscle_group: 'Core', difficulty: 'advanced' },
  { name: 'Hanging Leg Raises', type: 'RESISTANCE', muscle_group: 'Core', difficulty: 'intermediate' },
  { name: 'Glute Kickbacks', type: 'RESISTANCE', muscle_group: 'Legs', difficulty: 'beginner' },
];

async function addMissingExercises() {
  console.log('\n========== ADDING MISSING EXERCISES ==========\n');
  
  for (const exercise of MISSING_EXERCISES) {
    try {
      const existing = await prisma.exercise_library.findFirst({
        where: { name: exercise.name }
      });
      
      if (existing) {
        console.log(`Skipped: ${exercise.name} (already exists)`);
        continue;
      }
      
      await prisma.exercise_library.create({
        data: exercise
      });
      
      console.log(`Added: ${exercise.name} (${exercise.type})`);
    } catch (error: any) {
      console.error(`Error adding ${exercise.name}:`, error.message);
    }
  }
  
  console.log('\nAll missing exercises added!\n');
  await prisma.$disconnect();
}

addMissingExercises();
