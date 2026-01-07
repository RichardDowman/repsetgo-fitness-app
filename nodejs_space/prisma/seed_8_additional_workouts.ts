import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed8AdditionalWorkouts() {
  console.log('🏋️ Seeding 8 Additional RepSetGo Workouts...');

  const workouts = [
    // ==================== BEGINNER WORKOUTS ====================
    {
      name: 'Essential Full Body',
      description: 'Perfect introduction to full body training with fundamental movements',
      difficulty: 'beginner',
      duration_min: 45,
      tags: ['full_body', 'strength', 'beginner_friendly', 'fundamentals'],
      exercises: [
        {
          name: 'Goblet Squat',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Focus on depth and control' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Focus on depth and control' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Focus on depth and control' },
          ],
        },
        {
          name: 'Dumbbell Bench Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control the descent' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control the descent' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control the descent' },
          ],
        },
        {
          name: 'Bent Over Dumbbell Row',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Squeeze shoulder blades' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Squeeze shoulder blades' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Squeeze shoulder blades' },
          ],
        },
        {
          name: 'Dumbbell Shoulder Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Press overhead' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Press overhead' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Press overhead' },
          ],
        },
        {
          name: 'Romanian Deadlift',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Feel hamstring stretch' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Feel hamstring stretch' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Feel hamstring stretch' },
          ],
        },
        {
          name: 'Plank',
          sets: [
            { weight: 0, reps: 30, setType: 'standard', notes: '30-45 seconds hold' },
            { weight: 0, reps: 30, setType: 'standard', notes: '30-45 seconds hold' },
            { weight: 0, reps: 30, setType: 'standard', notes: '30-45 seconds hold' },
          ],
        },
      ],
    },

    {
      name: 'Upper Body Foundations',
      description: 'Build upper body strength with classic exercises and proper technique',
      difficulty: 'beginner',
      duration_min: 40,
      tags: ['upper_body', 'chest', 'back', 'arms', 'beginner_friendly'],
      exercises: [
        {
          name: 'Barbell Bench Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: '60% of 1RM' },
            { weight: 0, reps: 10, setType: 'standard', notes: '60% of 1RM' },
            { weight: 0, reps: 10, setType: 'standard', notes: '60% of 1RM' },
          ],
        },
        {
          name: 'Lat Pulldown',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip' },
          ],
        },
        {
          name: 'Dumbbell Shoulder Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Seated or standing' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Seated or standing' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Seated or standing' },
          ],
        },
        {
          name: 'Cable Rope Tricep Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Keep elbows tucked' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Keep elbows tucked' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Keep elbows tucked' },
          ],
        },
        {
          name: 'Dumbbell Bicep Curl',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'No swinging' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'No swinging' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'No swinging' },
          ],
        },
        {
          name: 'Face Pulls',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Shoulder health' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Shoulder health' },
          ],
        },
      ],
    },

    {
      name: 'Adaptive Upper Body Strength',
      description: 'Seated-focused upper body workout for wheelchair users and mobility adaptations',
      difficulty: 'beginner',
      duration_min: 45,
      tags: ['wheelchair', 'upper_body', 'accessible', 'adaptive', 'seated'],
      exercises: [
        {
          name: 'Seated Dumbbell Shoulder Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Maintain upright posture' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Maintain upright posture' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Maintain upright posture' },
          ],
        },
        {
          name: 'Seated Cable Row',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Pull to lower chest' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Pull to lower chest' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Pull to lower chest' },
          ],
        },
        {
          name: 'Dumbbell Bench Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Bench at appropriate height' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Bench at appropriate height' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Bench at appropriate height' },
          ],
        },
        {
          name: 'Lateral Raises',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Control the movement' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Control the movement' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Control the movement' },
          ],
        },
        {
          name: 'Dumbbell Bicep Curl',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Alternating or together' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Alternating or together' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Alternating or together' },
          ],
        },
        {
          name: 'Cable Rope Tricep Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full extension' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full extension' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full extension' },
          ],
        },
      ],
    },

    {
      name: 'Recovery & Mobility',
      description: 'Low-impact workout focused on movement quality, mobility, and injury recovery',
      difficulty: 'beginner',
      duration_min: 30,
      tags: ['rehabilitation', 'injury_recovery', 'low_impact', 'mobility', 'flexibility'],
      exercises: [
        {
          name: 'Bodyweight Squat',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Focus on range of motion' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Focus on range of motion' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Focus on range of motion' },
          ],
        },
        {
          name: 'Glute Bridge',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Squeeze glutes at top' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Squeeze glutes at top' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Squeeze glutes at top' },
          ],
        },
        {
          name: 'Dumbbell Row',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Light weight, controlled' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Light weight, controlled' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Light weight, controlled' },
          ],
        },
        {
          name: 'Bird Dog',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: '10 each side - core stability' },
            { weight: 0, reps: 10, setType: 'standard', notes: '10 each side - core stability' },
          ],
        },
        {
          name: 'Cat-Cow Stretch',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Spinal mobility' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Spinal mobility' },
          ],
        },
        {
          name: 'Wall Slides',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Shoulder mobility' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Shoulder mobility' },
          ],
        },
      ],
    },

    // ==================== INTERMEDIATE WORKOUTS ====================
    {
      name: 'Classic Push Workout',
      description: 'Target chest, shoulders, and triceps with classic push movements',
      difficulty: 'intermediate',
      duration_min: 60,
      tags: ['push', 'chest', 'shoulders', 'triceps', 'hypertrophy'],
      exercises: [
        {
          name: 'Barbell Bench Press',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
          ],
        },
        {
          name: 'Incline Dumbbell Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Upper chest focus' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Upper chest focus' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Upper chest focus' },
          ],
        },
        {
          name: 'Overhead Press',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: 'Barbell or dumbbell' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Barbell or dumbbell' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Barbell or dumbbell' },
          ],
        },
        {
          name: 'Chest Flyes',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Stretch at bottom' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Stretch at bottom' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Stretch at bottom' },
          ],
        },
        {
          name: 'Lateral Raises',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Control the eccentric' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Control the eccentric' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Control the eccentric' },
          ],
        },
        {
          name: 'Tricep Dips',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Bodyweight or weighted' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Bodyweight or weighted' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Bodyweight or weighted' },
          ],
        },
        {
          name: 'Cable Rope Tricep Extension',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Pump finisher' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Pump finisher' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Pump finisher' },
          ],
        },
      ],
    },

    {
      name: 'Classic Pull Workout',
      description: 'Build back thickness and biceps with essential pull movements',
      difficulty: 'intermediate',
      duration_min: 60,
      tags: ['pull', 'back', 'biceps', 'hypertrophy', 'thickness'],
      exercises: [
        {
          name: 'Deadlift',
          sets: [
            { weight: 0, reps: 6, setType: 'standard', notes: '75-80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '75-80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '75-80% of 1RM' },
          ],
        },
        {
          name: 'Pull-ups',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: 'Assisted if needed' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Assisted if needed' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Assisted if needed' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Assisted if needed' },
          ],
        },
        {
          name: 'Barbell Row',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Pull to lower chest' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Pull to lower chest' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Pull to lower chest' },
          ],
        },
        {
          name: 'Lat Pulldown',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Wide grip' },
          ],
        },
        {
          name: 'Cable Seated Row',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Squeeze shoulder blades' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Squeeze shoulder blades' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Squeeze shoulder blades' },
          ],
        },
        {
          name: 'Barbell Bicep Curl',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Strict form' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Strict form' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Strict form' },
          ],
        },
        {
          name: 'Hammer Curls',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Neutral grip' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Neutral grip' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Neutral grip' },
          ],
        },
        {
          name: 'Face Pulls',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Rear delts & posture' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Rear delts & posture' },
          ],
        },
      ],
    },

    {
      name: 'Classic Leg Workout',
      description: 'Complete lower body development with squats, deadlifts, and isolation work',
      difficulty: 'intermediate',
      duration_min: 65,
      tags: ['legs', 'lower_body', 'strength', 'quads', 'hamstrings'],
      exercises: [
        {
          name: 'Barbell Squat',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
            { weight: 0, reps: 8, setType: 'standard', notes: '75% of 1RM' },
          ],
        },
        {
          name: 'Romanian Deadlift',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Hamstring stretch' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Hamstring stretch' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Hamstring stretch' },
          ],
        },
        {
          name: 'Leg Press',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full range of motion' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full range of motion' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full range of motion' },
          ],
        },
        {
          name: 'Walking Lunges',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: '12 each leg' },
            { weight: 0, reps: 12, setType: 'standard', notes: '12 each leg' },
            { weight: 0, reps: 12, setType: 'standard', notes: '12 each leg' },
          ],
        },
        {
          name: 'Leg Curl',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Hamstring isolation' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Hamstring isolation' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Hamstring isolation' },
          ],
        },
        {
          name: 'Leg Extension',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Quad pump' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Quad pump' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Quad pump' },
          ],
        },
        {
          name: 'Calf Raises',
          sets: [
            { weight: 0, reps: 20, setType: 'standard', notes: 'Full stretch and contraction' },
            { weight: 0, reps: 20, setType: 'standard', notes: 'Full stretch and contraction' },
            { weight: 0, reps: 20, setType: 'standard', notes: 'Full stretch and contraction' },
          ],
        },
      ],
    },

    // ==================== ADVANCED WORKOUT ====================
    {
      name: 'Advanced Chest & Triceps Blast',
      description: 'High-volume chest and triceps destroyer with advanced techniques',
      difficulty: 'advanced',
      duration_min: 75,
      tags: ['chest', 'triceps', 'hypertrophy', 'advanced', 'volume'],
      exercises: [
        {
          name: 'Barbell Bench Press',
          sets: [
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
            { weight: 0, reps: 6, setType: 'standard', notes: '80% of 1RM' },
          ],
        },
        {
          name: 'Incline Dumbbell Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Upper chest' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Upper chest' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
          ],
        },
        {
          name: 'Cable Flyes',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'High to low angle' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Middle angle' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Low to high angle' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Drop weight' },
          ],
        },
        {
          name: 'Dips',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Weighted if possible' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Weighted if possible' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Weighted if possible' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop3', notes: 'Bodyweight to failure' },
          ],
        },
        {
          name: 'Close-Grip Bench Press',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: 'Tricep focus' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Tricep focus' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Tricep focus' },
          ],
        },
        {
          name: 'Overhead Dumbbell Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Long head stretch' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Long head stretch' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Long head stretch' },
          ],
        },
        {
          name: 'Cable Rope Tricep Extension',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Pump finisher' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop4', notes: 'Drop weight' },
            { weight: 0, reps: 25, setType: 'dropset', dropsetGroupId: 'drop4', notes: 'To failure' },
          ],
        },
      ],
    },
  ];

  for (const workout of workouts) {
    await prisma.repsetgo_workouts.create({
      data: workout,
    });
    console.log(`✅ Created: ${workout.name}`);
  }

  console.log('✅ 8 Additional workouts seeding complete!');
}

seed8AdditionalWorkouts()
  .catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
