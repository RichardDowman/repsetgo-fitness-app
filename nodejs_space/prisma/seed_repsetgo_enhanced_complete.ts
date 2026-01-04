import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedEnhancedRepSetGoWorkouts() {
  console.log('🏋️ Seeding Enhanced RepSetGo Workouts with Modifiers...');

  const workouts = [
    // ==================== STRENGTH FOCUS ====================
    {
      name: 'Power Builder',
      description: 'Build raw strength with compound lifts and dropsets',
      difficulty: 'intermediate',
      duration_min: 60,
      tags: ['strength', 'powerlifting', 'compound'],
      exercises: [
        {
          name: 'Barbell Squat',
          sets: [
            { weight: 0, reps: 5, setType: 'standard', notes: '85% of 1RM' },
            { weight: 0, reps: 5, setType: 'standard', notes: '85% of 1RM' },
            { weight: 0, reps: 5, setType: 'standard', notes: '85% of 1RM' },
            { weight: 0, reps: 8, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop to 70%' },
            { weight: 0, reps: 10, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop to 60%' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop to 50%' },
          ],
        },
        {
          name: 'Barbell Bench Press',
          sets: [
            { weight: 0, reps: 5, setType: 'standard', notes: '85% of 1RM' },
            { weight: 0, reps: 5, setType: 'standard', notes: '85% of 1RM' },
            { weight: 0, reps: 5, setType: 'standard', notes: '85% of 1RM' },
          ],
        },
        {
          name: 'Deadlift',
          sets: [
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM' },
          ],
        },
      ],
    },
    {
      name: 'Progressive Overload',
      description: 'Systematic strength progression with strategic dropsets',
      difficulty: 'intermediate',
      duration_min: 55,
      tags: ['strength', 'progressive', 'hypertrophy'],
      exercises: [
        {
          name: 'Front Squat',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 20%' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 20%' },
          ],
        },
        {
          name: 'Romanian Deadlift',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '70% of 1RM' },
          ],
        },
        {
          name: 'Overhead Press',
          sets: [
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
          ],
        },
      ],
    },
    {
      name: 'Max Strength Protocol',
      description: 'Low reps, heavy weight, long rest for pure strength',
      difficulty: 'advanced',
      duration_min: 75,
      tags: ['strength', 'powerlifting', 'max'],
      exercises: [
        {
          name: 'Back Squat',
          sets: [
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
          ],
        },
        {
          name: 'Barbell Bench Press',
          sets: [
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
          ],
        },
        {
          name: 'Deadlift',
          sets: [
            { weight: 0, reps: 2, setType: 'standard', notes: '95% of 1RM - 5 min rest' },
            { weight: 0, reps: 2, setType: 'standard', notes: '95% of 1RM - 5 min rest' },
            { weight: 0, reps: 2, setType: 'standard', notes: '95% of 1RM - 5 min rest' },
          ],
        },
      ],
    },

    // ==================== HYPERTROPHY FOCUS ====================
    {
      name: 'Pump Chaser',
      description: 'High volume dropsets for maximum muscle growth',
      difficulty: 'intermediate',
      duration_min: 65,
      tags: ['hypertrophy', 'volume', 'muscle-building'],
      exercises: [
        {
          name: 'Leg Press',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: '70% capacity' },
            { weight: 0, reps: 12, setType: 'standard', notes: '70% capacity' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
            { weight: 0, reps: 25, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
          ],
        },
        {
          name: 'Dumbbell Bench Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: '' },
            { weight: 0, reps: 10, setType: 'standard', notes: '' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Drop weight' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Drop weight' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'To failure' },
          ],
        },
        {
          name: 'Cable Flyes',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Squeeze at peak' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Squeeze at peak' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop3', notes: '' },
            { weight: 0, reps: 25, setType: 'dropset', dropsetGroupId: 'drop3', notes: '' },
          ],
        },
      ],
    },
    {
      name: 'Upper/Lower Split',
      description: 'Balanced upper body with strategic supersets',
      difficulty: 'intermediate',
      duration_min: 60,
      tags: ['hypertrophy', 'upper', 'split'],
      exercises: [
        {
          name: 'Incline Barbell Bench',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: '75% capacity' },
            { weight: 0, reps: 10, setType: 'standard', notes: '75% capacity' },
            { weight: 0, reps: 10, setType: 'standard', notes: '75% capacity' },
          ],
        },
        {
          name: 'Bent Over Dumbbell Row',
          sets: [
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Dumbbell Flyes', weight: 0, reps: 12 }, notes: 'Superset with flyes' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Dumbbell Flyes', weight: 0, reps: 12 }, notes: 'Superset with flyes' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Dumbbell Flyes', weight: 0, reps: 12 }, notes: 'Superset with flyes' },
          ],
        },
        {
          name: 'Overhead Press',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: '' },
            { weight: 0, reps: 8, setType: 'standard', notes: '' },
            { weight: 0, reps: 10, setType: 'dropset', dropsetGroupId: 'drop1', notes: '' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: '' },
          ],
        },
      ],
    },
    {
      name: 'Push/Pull/Legs - Push',
      description: 'Push day with time-efficient supersets',
      difficulty: 'intermediate',
      duration_min: 55,
      tags: ['hypertrophy', 'push', 'chest', 'shoulders'],
      exercises: [
        {
          name: 'Barbell Bench Press',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '80% of 1RM' },
          ],
        },
        {
          name: 'Incline Dumbbell Press',
          sets: [
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Lateral Raises', weight: 0, reps: 15 }, notes: 'Superset' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Lateral Raises', weight: 0, reps: 15 }, notes: 'Superset' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Lateral Raises', weight: 0, reps: 15 }, notes: 'Superset' },
          ],
        },
        {
          name: 'Tricep Pushdown',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: '' },
            { weight: 0, reps: 12, setType: 'standard', notes: '' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: '' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Burn it out' },
          ],
        },
      ],
    },

    // ==================== FUNCTIONAL/ATHLETIC ====================
    {
      name: 'Athletic Performance',
      description: 'Power and endurance with explosive supersets',
      difficulty: 'advanced',
      duration_min: 50,
      tags: ['athletic', 'power', 'explosive'],
      exercises: [
        {
          name: 'Power Clean',
          sets: [
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive - 70% max' },
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive - 70% max' },
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive - 70% max' },
          ],
        },
        {
          name: 'Box Jumps',
          sets: [
            { weight: 0, reps: 8, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Front Squat', weight: 0, reps: 6 }, notes: 'Superset for power' },
            { weight: 0, reps: 8, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Front Squat', weight: 0, reps: 6 }, notes: 'Superset for power' },
            { weight: 0, reps: 8, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Front Squat', weight: 0, reps: 6 }, notes: 'Superset for power' },
          ],
        },
        {
          name: 'Battle Ropes',
          sets: [
            { weight: 0, reps: 30, setType: 'standard', notes: '30 seconds all-out' },
            { weight: 0, reps: 30, setType: 'standard', notes: '30 seconds all-out' },
            { weight: 0, reps: 30, setType: 'standard', notes: '30 seconds all-out' },
          ],
        },
      ],
    },
    {
      name: 'Metabolic Conditioning',
      description: 'High intensity, short rest for conditioning',
      difficulty: 'advanced',
      duration_min: 45,
      tags: ['conditioning', 'metabolic', 'fat-loss'],
      exercises: [
        {
          name: 'Kettlebell Swings',
          sets: [
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Burpees', weight: 0, reps: 10 }, notes: 'No rest' },
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Burpees', weight: 0, reps: 10 }, notes: 'No rest' },
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Burpees', weight: 0, reps: 10 }, notes: 'No rest' },
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Burpees', weight: 0, reps: 10 }, notes: 'No rest' },
          ],
        },
        {
          name: 'Goblet Squat',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Heavy weight' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Heavy weight' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop1', notes: '' },
            { weight: 0, reps: 25, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Burn out' },
          ],
        },
      ],
    },

    // ==================== BEGINNER FRIENDLY ====================
    {
      name: 'Full Body Basics',
      description: 'Perfect for beginners - standard sets only',
      difficulty: 'beginner',
      duration_min: 45,
      tags: ['beginner', 'full-body', 'fundamentals'],
      exercises: [
        {
          name: 'Goblet Squat',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Focus on form' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Focus on form' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Focus on form' },
          ],
        },
        {
          name: 'Push Ups',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Modify on knees if needed' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Modify on knees if needed' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Modify on knees if needed' },
          ],
        },
        {
          name: 'Dumbbell Row',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Each arm' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Each arm' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Each arm' },
          ],
        },
        {
          name: 'Plank',
          sets: [
            { weight: 0, reps: 30, setType: 'standard', notes: '30-60 seconds' },
            { weight: 0, reps: 30, setType: 'standard', notes: '30-60 seconds' },
            { weight: 0, reps: 30, setType: 'standard', notes: '30-60 seconds' },
          ],
        },
      ],
    },
    {
      name: 'Introduction to Dropsets',
      description: 'Learn the dropset technique safely',
      difficulty: 'beginner',
      duration_min: 40,
      tags: ['beginner', 'education', 'dropsets'],
      exercises: [
        {
          name: 'Leg Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Warm up' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Working weight' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 20% weight' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 20% weight' },
          ],
        },
        {
          name: 'Dumbbell Curl',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Start weight' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Lighter weight' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Even lighter' },
          ],
        },
        {
          name: 'Tricep Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: '' },
            { weight: 0, reps: 12, setType: 'standard', notes: '' },
          ],
        },
      ],
    },
    {
      name: 'Beginner Supersets',
      description: 'Introduction to time-efficient supersets',
      difficulty: 'beginner',
      duration_min: 40,
      tags: ['beginner', 'supersets', 'time-efficient'],
      exercises: [
        {
          name: 'Bodyweight Squat',
          sets: [
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Push-ups', weight: 0, reps: 10 }, notes: 'Superset with push-ups' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Push-ups', weight: 0, reps: 10 }, notes: 'Superset with push-ups' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'super1', supersetPair: { exerciseName: 'Push-ups', weight: 0, reps: 10 }, notes: 'Superset with push-ups' },
          ],
        },
        {
          name: 'Dumbbell Shoulder Press',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'super2', supersetPair: { exerciseName: 'Dumbbell Row', weight: 0, reps: 12 }, notes: 'Superset with rows' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'super2', supersetPair: { exerciseName: 'Dumbbell Row', weight: 0, reps: 12 }, notes: 'Superset with rows' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'super2', supersetPair: { exerciseName: 'Dumbbell Row', weight: 0, reps: 12 }, notes: 'Superset with rows' },
          ],
        },
      ],
    },
  ];

  for (const workout of workouts) {
    try {
      const { exercises: exercisesData, ...workoutData } = workout;
      
      // Check if workout already exists
      const existing = await prisma.repsetgo_workouts.findFirst({
        where: { name: workoutData.name },
      });

      if (existing) {
        console.log(`⏭️  Skipping existing workout: ${workoutData.name}`);
        continue;
      }

      await prisma.repsetgo_workouts.create({
        data: {
          ...workoutData,
          exercises: exercisesData as any,
        },
      });

      console.log(`✅ Created: ${workoutData.name}`);
    } catch (error) {
      console.error(`❌ Failed to create ${workout.name}:`, error);
    }
  }

  console.log('✅ Enhanced RepSetGo workouts seeding complete!');
}

seedEnhancedRepSetGoWorkouts()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
