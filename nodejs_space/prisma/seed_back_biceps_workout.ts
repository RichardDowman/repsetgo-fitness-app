import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBackBicepsWorkout() {
  console.log('🏋️ Seeding Back & Biceps Workout #20...');

  const workout = {
    name: 'Back & Biceps Builder',
    description: 'Classic back and biceps session for building thickness and arm size',
    difficulty: 'intermediate',
    duration_min: 65,
    tags: ['back', 'biceps', 'pull', 'hypertrophy', 'arms'],
    exercises: [
      {
        name: 'Deadlift',
        sets: [
          { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM - build strength' },
          { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM' },
          { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM' },
          { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM' },
        ],
      },
      {
        name: 'Pull-ups',
        sets: [
          { weight: 0, reps: 8, setType: 'standard', notes: 'Weighted if possible' },
          { weight: 0, reps: 8, setType: 'standard', notes: 'Weighted if possible' },
          { weight: 0, reps: 8, setType: 'standard', notes: 'Weighted if possible' },
          { weight: 0, reps: 10, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Bodyweight to failure' },
        ],
      },
      {
        name: 'Barbell Row',
        sets: [
          { weight: 0, reps: 10, setType: 'standard', notes: 'Pull to lower chest' },
          { weight: 0, reps: 10, setType: 'standard', notes: 'Pull to lower chest' },
          { weight: 0, reps: 10, setType: 'standard', notes: 'Pull to lower chest' },
          { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Drop 25%' },
        ],
      },
      {
        name: 'T-Bar Row',
        sets: [
          { weight: 0, reps: 12, setType: 'standard', notes: 'Thick back builder' },
          { weight: 0, reps: 12, setType: 'standard', notes: 'Thick back builder' },
          { weight: 0, reps: 12, setType: 'standard', notes: 'Thick back builder' },
        ],
      },
      {
        name: 'Lat Pulldown',
        sets: [
          { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip for width' },
          { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip for width' },
          { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop3', notes: 'Drop weight' },
          { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop3', notes: 'To failure' },
        ],
      },
      {
        name: 'Barbell Bicep Curl',
        sets: [
          { weight: 0, reps: 10, setType: 'standard', notes: 'Strict form, no swinging' },
          { weight: 0, reps: 10, setType: 'standard', notes: 'Strict form, no swinging' },
          { weight: 0, reps: 10, setType: 'standard', notes: 'Strict form, no swinging' },
          { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop4', notes: 'Drop 30%' },
        ],
      },
      {
        name: 'Hammer Curls',
        sets: [
          { weight: 0, reps: 12, setType: 'standard', notes: 'Neutral grip, brachialis focus' },
          { weight: 0, reps: 12, setType: 'standard', notes: 'Neutral grip, brachialis focus' },
          { weight: 0, reps: 12, setType: 'standard', notes: 'Neutral grip, brachialis focus' },
        ],
      },
      {
        name: 'Cable Bicep Curl',
        sets: [
          { weight: 0, reps: 15, setType: 'standard', notes: 'Constant tension' },
          { weight: 0, reps: 15, setType: 'standard', notes: 'Constant tension' },
          { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop5', notes: 'Drop weight' },
          { weight: 0, reps: 25, setType: 'dropset', dropsetGroupId: 'drop5', notes: 'Burn out to failure' },
        ],
      },
      {
        name: 'Face Pulls',
        sets: [
          { weight: 0, reps: 20, setType: 'standard', notes: 'Rear delts and posture' },
          { weight: 0, reps: 20, setType: 'standard', notes: 'Rear delts and posture' },
        ],
      },
    ],
  };

  await prisma.repsetgo_workouts.create({
    data: workout,
  });
  console.log(`✅ Created: ${workout.name}`);
  console.log('✅ Back & Biceps workout #20 seeding complete!');
}

seedBackBicepsWorkout()
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
