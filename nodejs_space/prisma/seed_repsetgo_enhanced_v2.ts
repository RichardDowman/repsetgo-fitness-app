import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedEnhancedRepSetGoWorkoutsV2() {
  console.log('🏋️ Seeding Enhanced RepSetGo Workouts V2 with Expanded Exercise Library...');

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
        {
          name: 'Barbell Row',
          sets: [
            { weight: 0, reps: 6, setType: 'standard', notes: 'Explosive pull' },
            { weight: 0, reps: 6, setType: 'standard', notes: 'Explosive pull' },
            { weight: 0, reps: 6, setType: 'standard', notes: 'Explosive pull' },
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
        {
          name: 'Pendlay Row',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: 'Explosive from floor' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Explosive from floor' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Explosive from floor' },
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
          name: 'Barbell Squat',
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
            { weight: 0, reps: 3, setType: 'standard', notes: '90% of 1RM - 3 min rest' },
          ],
        },
        {
          name: 'Sumo Deadlift',
          sets: [
            { weight: 0, reps: 2, setType: 'standard', notes: '92% of 1RM - 4 min rest' },
            { weight: 0, reps: 2, setType: 'standard', notes: '92% of 1RM - 4 min rest' },
            { weight: 0, reps: 2, setType: 'standard', notes: '92% of 1RM - 4 min rest' },
            { weight: 0, reps: 2, setType: 'standard', notes: '92% of 1RM - 4 min rest' },
          ],
        },
        {
          name: 'Close Grip Bench Press',
          sets: [
            { weight: 0, reps: 5, setType: 'standard', notes: '85% bench max' },
            { weight: 0, reps: 5, setType: 'standard', notes: '85% bench max' },
            { weight: 0, reps: 5, setType: 'standard', notes: '85% bench max' },
          ],
        },
      ],
    },

    // ==================== HYPERTROPHY FOCUS ====================
    {
      name: 'Pump Chaser',
      description: 'High volume muscle-building with supersets and dropsets',
      difficulty: 'intermediate',
      duration_min: 65,
      tags: ['hypertrophy', 'pump', 'volume'],
      exercises: [
        {
          name: 'Incline Barbell Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: '70% of 1RM' },
            { weight: 0, reps: 10, setType: 'standard', notes: '70% of 1RM' },
            { weight: 0, reps: 10, setType: 'standard', notes: '70% of 1RM' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
          ],
        },
        {
          name: 'Incline Dumbbell Flyes',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Stretch at bottom' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Stretch at bottom' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Stretch at bottom' },
          ],
        },
        {
          name: 'Push Ups',
          sets: [
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'ss1', notes: 'To failure' },
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'ss1', notes: 'To failure' },
            { weight: 0, reps: 20, setType: 'superset', supersetGroupId: 'ss1', notes: 'To failure' },
          ],
        },
        {
          name: 'Incline Cable Flyes',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Constant tension' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Constant tension' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Constant tension' },
          ],
        },
      ],
    },
    {
      name: 'Upper/Lower Split',
      description: 'Balanced upper body development with compounds and isolation',
      difficulty: 'beginner',
      duration_min: 50,
      tags: ['hypertrophy', 'split', 'balanced'],
      exercises: [
        {
          name: 'Dumbbell Bench Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control the weight' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control the weight' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control the weight' },
          ],
        },
        {
          name: 'Wide Grip Lat Pulldown',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full stretch' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full stretch' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Full stretch' },
          ],
        },
        {
          name: 'Dumbbell Shoulder Press',
          sets: [
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'ss1', notes: 'Full lockout' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'ss1', notes: 'Full lockout' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'ss1', notes: 'Full lockout' },
          ],
        },
        {
          name: 'Lateral Raises',
          sets: [
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss1', notes: 'Slight bend in elbow' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss1', notes: 'Slight bend in elbow' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss1', notes: 'Slight bend in elbow' },
          ],
        },
        {
          name: 'Barbell Curl',
          sets: [
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'ss2', notes: 'No swinging' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'ss2', notes: 'No swinging' },
            { weight: 0, reps: 10, setType: 'superset', supersetGroupId: 'ss2', notes: 'No swinging' },
          ],
        },
        {
          name: 'Rope Tricep Pushdown',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Split rope at bottom' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Split rope at bottom' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Split rope at bottom' },
          ],
        },
      ],
    },
    {
      name: 'Push/Pull/Legs - Push Day',
      description: 'Complete push day with chest, shoulders, and triceps',
      difficulty: 'intermediate',
      duration_min: 70,
      tags: ['hypertrophy', 'ppl', 'push'],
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
          name: 'Decline Cable Flyes',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Lower chest squeeze' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Lower chest squeeze' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Lower chest squeeze' },
          ],
        },
        {
          name: 'Push Press',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: 'Explosive drive' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Explosive drive' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Explosive drive' },
          ],
        },
        {
          name: 'Cable Lateral Raises',
          sets: [
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss1', notes: 'Constant tension' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss1', notes: 'Constant tension' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss1', notes: 'Constant tension' },
          ],
        },
        {
          name: 'Front Raises',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Thumbs up position' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Thumbs up position' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Thumbs up position' },
          ],
        },
        {
          name: 'JM Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Tricep mass builder' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Tricep mass builder' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Tricep mass builder' },
          ],
        },
        {
          name: 'Overhead Tricep Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Stretch triceps' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 30%' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 30%' },
          ],
        },
      ],
    },

    // ==================== FUNCTIONAL/ATHLETIC ====================
    {
      name: 'Athletic Performance',
      description: 'Explosive power and athletic conditioning',
      difficulty: 'intermediate',
      duration_min: 55,
      tags: ['athletic', 'power', 'explosive'],
      exercises: [
        {
          name: 'Power Clean',
          sets: [
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive triple extension' },
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive triple extension' },
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive triple extension' },
            { weight: 0, reps: 5, setType: 'standard', notes: 'Explosive triple extension' },
          ],
        },
        {
          name: 'Box Jumps',
          sets: [
            { weight: 0, reps: 8, setType: 'standard', notes: 'Max height' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Max height' },
            { weight: 0, reps: 8, setType: 'standard', notes: 'Max height' },
          ],
        },
        {
          name: 'Hang Power Clean',
          sets: [
            { weight: 0, reps: 6, setType: 'standard', notes: 'From mid-thigh' },
            { weight: 0, reps: 6, setType: 'standard', notes: 'From mid-thigh' },
            { weight: 0, reps: 6, setType: 'standard', notes: 'From mid-thigh' },
          ],
        },
        {
          name: 'Medicine Ball Slams',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Explosive core' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Explosive core' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Explosive core' },
          ],
        },
        {
          name: 'Kettlebell Swings',
          sets: [
            { weight: 0, reps: 20, setType: 'standard', notes: 'Hip hinge power' },
            { weight: 0, reps: 20, setType: 'standard', notes: 'Hip hinge power' },
            { weight: 0, reps: 20, setType: 'standard', notes: 'Hip hinge power' },
          ],
        },
      ],
    },
    {
      name: 'Metabolic Conditioning',
      description: 'High-intensity conditioning circuit with functional movements',
      difficulty: 'advanced',
      duration_min: 45,
      tags: ['conditioning', 'hiit', 'functional'],
      exercises: [
        {
          name: 'Burpees',
          sets: [
            { weight: 0, reps: 15, setType: 'standard', notes: 'Full body explosive' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Full body explosive' },
            { weight: 0, reps: 15, setType: 'standard', notes: 'Full body explosive' },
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
        {
          name: 'Prowler Push',
          sets: [
            { weight: 0, reps: 1, setType: 'standard', notes: '40 yards sprint' },
            { weight: 0, reps: 1, setType: 'standard', notes: '40 yards sprint' },
            { weight: 0, reps: 1, setType: 'standard', notes: '40 yards sprint' },
          ],
        },
        {
          name: 'Mountain Climbers',
          sets: [
            { weight: 0, reps: 40, setType: 'standard', notes: 'Rapid alternating' },
            { weight: 0, reps: 40, setType: 'standard', notes: 'Rapid alternating' },
            { weight: 0, reps: 40, setType: 'standard', notes: 'Rapid alternating' },
          ],
        },
        {
          name: 'Sled Push',
          sets: [
            { weight: 0, reps: 1, setType: 'standard', notes: '50 yards heavy' },
            { weight: 0, reps: 1, setType: 'standard', notes: '50 yards heavy' },
            { weight: 0, reps: 1, setType: 'standard', notes: '50 yards heavy' },
          ],
        },
      ],
    },

    // ==================== BEGINNER FRIENDLY ====================
    {
      name: 'Full Body Basics',
      description: 'Simple full-body routine perfect for beginners',
      difficulty: 'beginner',
      duration_min: 40,
      tags: ['beginner', 'full-body', 'basics'],
      exercises: [
        {
          name: 'Goblet Squat',
          sets: [
            { weight: 0, reps: 12, setType: 'standard', notes: 'Hold DB at chest' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Hold DB at chest' },
            { weight: 0, reps: 12, setType: 'standard', notes: 'Hold DB at chest' },
          ],
        },
        {
          name: 'Dumbbell Bench Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control descent' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control descent' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Control descent' },
          ],
        },
        {
          name: 'Inverted Rows',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Bodyweight pull' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Bodyweight pull' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Bodyweight pull' },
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
          name: 'Plank',
          sets: [
            { weight: 0, reps: 45, setType: 'standard', notes: '45-60 seconds' },
            { weight: 0, reps: 45, setType: 'standard', notes: '45-60 seconds' },
            { weight: 0, reps: 45, setType: 'standard', notes: '45-60 seconds' },
          ],
        },
      ],
    },
    {
      name: 'Introduction to Dropsets',
      description: 'Learn dropset technique with manageable weights',
      difficulty: 'beginner',
      duration_min: 45,
      tags: ['beginner', 'dropsets', 'technique'],
      exercises: [
        {
          name: 'Leg Press',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Working weight' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Working weight' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop1', notes: 'Drop 25%' },
          ],
        },
        {
          name: 'Chest Press Machine',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Machine for safety' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Machine for safety' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Drop 2 plates' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop2', notes: 'Drop 2 plates' },
          ],
        },
        {
          name: 'Lat Pulldown',
          sets: [
            { weight: 0, reps: 10, setType: 'standard', notes: 'Medium grip' },
            { weight: 0, reps: 10, setType: 'standard', notes: 'Medium grip' },
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop3', notes: 'Drop 25%' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop3', notes: 'Drop 25%' },
          ],
        },
        {
          name: 'Barbell Curl',
          sets: [
            { weight: 0, reps: 12, setType: 'dropset', dropsetGroupId: 'drop4', notes: 'Start moderate' },
            { weight: 0, reps: 15, setType: 'dropset', dropsetGroupId: 'drop4', notes: 'Drop 2 plates' },
            { weight: 0, reps: 20, setType: 'dropset', dropsetGroupId: 'drop4', notes: 'Drop 2 plates' },
          ],
        },
      ],
    },
    {
      name: 'Beginner Supersets',
      description: 'Master superset timing with simple movements',
      difficulty: 'beginner',
      duration_min: 40,
      tags: ['beginner', 'supersets', 'time-efficient'],
      exercises: [
        {
          name: 'Leg Extension',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Quads isolation' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Quads isolation' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Quads isolation' },
          ],
        },
        {
          name: 'Leg Curl',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Hamstrings isolation' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Hamstrings isolation' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss1', notes: 'Hamstrings isolation' },
          ],
        },
        {
          name: 'Dumbbell Curl',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Biceps' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Biceps' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Biceps' },
          ],
        },
        {
          name: 'Tricep Pushdown',
          sets: [
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Triceps' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Triceps' },
            { weight: 0, reps: 12, setType: 'superset', supersetGroupId: 'ss2', notes: 'Triceps' },
          ],
        },
        {
          name: 'Lateral Raises',
          sets: [
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss3', notes: 'Side delts' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss3', notes: 'Side delts' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss3', notes: 'Side delts' },
          ],
        },
        {
          name: 'Rear Delt Flyes',
          sets: [
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss3', notes: 'Rear delts' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss3', notes: 'Rear delts' },
            { weight: 0, reps: 15, setType: 'superset', supersetGroupId: 'ss3', notes: 'Rear delts' },
          ],
        },
      ],
    },
  ];

  // Delete existing RepSetGo workouts
  await prisma.repsetgo_workouts.deleteMany({});
  console.log('🗑️  Deleted old RepSetGo workouts');

  // Insert new workouts
  for (const workout of workouts) {
    await prisma.repsetgo_workouts.create({
      data: {
        name: workout.name,
        description: workout.description,
        difficulty: workout.difficulty,
        duration_min: workout.duration_min,
        tags: workout.tags,
        exercises: workout.exercises,
      },
    });
    console.log(`✅ Created: ${workout.name}`);
  }

  console.log(`\n🎉 Successfully seeded ${workouts.length} enhanced RepSetGo workouts!`);
}

seedEnhancedRepSetGoWorkoutsV2()
  .catch((e) => {
    console.error('Error seeding enhanced workouts:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
