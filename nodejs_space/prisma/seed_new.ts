import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Clearing existing seed data...');
  
  // Clear existing data in correct order (respecting foreign keys)
  await prisma.user_achievements.deleteMany({});
  await prisma.achievements.deleteMany({});
  await prisma.program_assignments.deleteMany({});
  await prisma.workout_programs.deleteMany({});
  await prisma.repsetgo_workouts.deleteMany({});
  
  console.log('✅ Cleared existing data');
  console.log('🌱 Seeding RepSetGo workouts...');

  // BEGINNER WORKOUTS (3 variations)
  const beginnerWorkouts = [
    {
      name: 'Beginner Full Body',
      description: 'Perfect starter workout for building foundation strength',
      difficulty: 'beginner',
      tags: ['full_body', 'strength', 'beginner_friendly'],
      duration_min: 45,
      exercises: [
        { exerciseName: 'Bodyweight Squats', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Push-ups (knee)', sets: 3, reps: '8-12', category: 'chest' },
        { exerciseName: 'Dumbbell Rows', sets: 3, reps: '10-12', category: 'back' },
        { exerciseName: 'Plank', sets: 3, reps: '20-30s', category: 'core' },
        { exerciseName: 'Lunges', sets: 3, reps: '10 each leg', category: 'legs' },
      ],
    },
    {
      name: 'Upper Body Basics',
      description: 'Build upper body strength with simple compound movements',
      difficulty: 'beginner',
      tags: ['upper_body', 'chest', 'back', 'arms'],
      duration_min: 40,
      exercises: [
        { exerciseName: 'Dumbbell Bench Press', sets: 3, reps: '10-12', category: 'chest' },
        { exerciseName: 'Seated Cable Rows', sets: 3, reps: '10-12', category: 'back' },
        { exerciseName: 'Dumbbell Shoulder Press', sets: 3, reps: '8-10', category: 'shoulders' },
        { exerciseName: 'Dumbbell Bicep Curl', sets: 3, reps: '12-15', category: 'arms' },
        { exerciseName: 'Tricep Pushdowns', sets: 3, reps: '12-15', category: 'arms' },
      ],
    },
    {
      name: 'Lower Body Strength Intro',
      description: 'Build leg strength with fundamental exercises',
      difficulty: 'beginner',
      tags: ['lower_body', 'legs', 'strength'],
      duration_min: 40,
      exercises: [
        { exerciseName: 'Goblet Squats', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Leg Press', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Leg Curls', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Calf Raises', sets: 3, reps: '15-20', category: 'legs' },
        { exerciseName: 'Glute Bridges', sets: 3, reps: '15-20', category: 'legs' },
      ],
    },
  ];

  // INTERMEDIATE WORKOUTS (5 variations - Push/Pull/Legs split)
  const intermediateWorkouts = [
    {
      name: 'Push Day - Chest Focus',
      description: 'Chest, shoulders, and triceps with emphasis on chest development',
      difficulty: 'intermediate',
      tags: ['push', 'chest', 'shoulders', 'triceps', 'hypertrophy'],
      duration_min: 60,
      exercises: [
        { exerciseName: 'Barbell Bench Press', sets: 4, reps: '8-10', category: 'chest' },
        { exerciseName: 'Incline Dumbbell Press', sets: 3, reps: '10-12', category: 'chest' },
        { exerciseName: 'Cable Flyes', sets: 3, reps: '12-15', category: 'chest' },
        { exerciseName: 'Dumbbell Shoulder Press', sets: 3, reps: '10-12', category: 'shoulders' },
        { exerciseName: 'Lateral Raises', sets: 3, reps: '12-15', category: 'shoulders' },
        { exerciseName: 'Tricep Dips', sets: 3, reps: '10-12', category: 'arms' },
      ],
    },
    {
      name: 'Pull Day - Back Thickness',
      description: 'Back and biceps hypertrophy workout focusing on thickness',
      difficulty: 'intermediate',
      tags: ['pull', 'back', 'biceps', 'hypertrophy'],
      duration_min: 60,
      exercises: [
        { exerciseName: 'Pull-ups', sets: 4, reps: '8-10', category: 'back' },
        { exerciseName: 'Barbell Rows', sets: 4, reps: '8-10', category: 'back' },
        { exerciseName: 'Lat Pulldowns', sets: 3, reps: '10-12', category: 'back' },
        { exerciseName: 'Face Pulls', sets: 3, reps: '15-20', category: 'back' },
        { exerciseName: 'Barbell Bicep Curl', sets: 3, reps: '10-12', category: 'arms' },
        { exerciseName: 'Hammer Curls', sets: 3, reps: '12-15', category: 'arms' },
      ],
    },
    {
      name: 'Leg Day - Quad Emphasis',
      description: 'Comprehensive lower body workout with quad focus',
      difficulty: 'intermediate',
      tags: ['legs', 'lower_body', 'strength', 'hypertrophy'],
      duration_min: 65,
      exercises: [
        { exerciseName: 'Barbell Squats', sets: 4, reps: '8-10', category: 'legs' },
        { exerciseName: 'Leg Press', sets: 4, reps: '12-15', category: 'legs' },
        { exerciseName: 'Walking Lunges', sets: 3, reps: '12 each leg', category: 'legs' },
        { exerciseName: 'Leg Extensions', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Leg Curls', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Calf Raises', sets: 4, reps: '15-20', category: 'legs' },
      ],
    },
    {
      name: 'Athletic Performance',
      description: 'Sport-specific training for explosiveness and power',
      difficulty: 'intermediate',
      tags: ['athletic', 'power', 'sport', 'functional'],
      duration_min: 55,
      exercises: [
        { exerciseName: 'Box Jumps', sets: 4, reps: '8-10', category: 'legs' },
        { exerciseName: 'Power Cleans', sets: 4, reps: '5-6', category: 'full_body' },
        { exerciseName: 'Medicine Ball Slams', sets: 3, reps: '10-12', category: 'core' },
        { exerciseName: 'Battle Ropes', sets: 3, reps: '30s', category: 'cardio' },
        { exerciseName: 'Sled Push', sets: 4, reps: '20m', category: 'legs' },
      ],
    },
    {
      name: 'Functional Strength',
      description: 'Practical movements for everyday strength and mobility',
      difficulty: 'intermediate',
      tags: ['functional', 'full_body', 'mobility', 'strength'],
      duration_min: 50,
      exercises: [
        { exerciseName: 'Deadlifts', sets: 4, reps: '8-10', category: 'back' },
        { exerciseName: 'Overhead Squats', sets: 3, reps: '10-12', category: 'legs' },
        { exerciseName: 'Turkish Get-Ups', sets: 3, reps: '5 each side', category: 'core' },
        { exerciseName: 'Farmers Walk', sets: 3, reps: '40m', category: 'grip' },
        { exerciseName: 'Kettlebell Swings', sets: 3, reps: '15-20', category: 'legs' },
      ],
    },
  ];

  // ADVANCED WORKOUTS (5 variations)
  const advancedWorkouts = [
    {
      name: 'Advanced Chest & Triceps',
      description: 'High-volume chest and triceps specialization',
      difficulty: 'advanced',
      tags: ['chest', 'triceps', 'hypertrophy', 'advanced'],
      duration_min: 75,
      exercises: [
        { exerciseName: 'Barbell Bench Press', sets: 5, reps: '6-8', category: 'chest' },
        { exerciseName: 'Incline Dumbbell Press', sets: 4, reps: '8-10', category: 'chest' },
        { exerciseName: 'Decline Bench Press', sets: 4, reps: '8-10', category: 'chest' },
        { exerciseName: 'Cable Flyes (high to low)', sets: 3, reps: '12-15', category: 'chest' },
        { exerciseName: 'Close-Grip Bench Press', sets: 4, reps: '8-10', category: 'arms' },
        { exerciseName: 'Weighted Dips', sets: 4, reps: '8-10', category: 'arms' },
        { exerciseName: 'Overhead Tricep Extension', sets: 3, reps: '12-15', category: 'arms' },
      ],
    },
    {
      name: 'Back & Biceps Annihilator',
      description: 'Complete back development with bicep destruction',
      difficulty: 'advanced',
      tags: ['back', 'biceps', 'hypertrophy', 'advanced'],
      duration_min: 75,
      exercises: [
        { exerciseName: 'Weighted Pull-ups', sets: 5, reps: '6-8', category: 'back' },
        { exerciseName: 'Barbell Rows', sets: 4, reps: '8-10', category: 'back' },
        { exerciseName: 'T-Bar Rows', sets: 4, reps: '8-10', category: 'back' },
        { exerciseName: 'Straight Arm Pulldowns', sets: 3, reps: '12-15', category: 'back' },
        { exerciseName: 'Barbell Curl', sets: 4, reps: '8-10', category: 'arms' },
        { exerciseName: 'Preacher Curls', sets: 3, reps: '10-12', category: 'arms' },
        { exerciseName: 'Cable Curls', sets: 3, reps: '12-15', category: 'arms' },
      ],
    },
    {
      name: 'Leg Devastation',
      description: 'Extreme leg hypertrophy and strength',
      difficulty: 'advanced',
      tags: ['legs', 'lower_body', 'hypertrophy', 'advanced'],
      duration_min: 80,
      exercises: [
        { exerciseName: 'Barbell Back Squats', sets: 5, reps: '6-8', category: 'legs' },
        { exerciseName: 'Front Squats', sets: 4, reps: '8-10', category: 'legs' },
        { exerciseName: 'Romanian Deadlifts', sets: 4, reps: '8-10', category: 'legs' },
        { exerciseName: 'Bulgarian Split Squats', sets: 4, reps: '10-12 each', category: 'legs' },
        { exerciseName: 'Leg Press', sets: 4, reps: '15-20', category: 'legs' },
        { exerciseName: 'Leg Extensions (dropset)', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Seated Calf Raises', sets: 5, reps: '15-20', category: 'legs' },
      ],
    },
    {
      name: 'Powerlifting - Meet Prep',
      description: 'Competition-focused training for the big three',
      difficulty: 'advanced',
      tags: ['powerlifting', 'strength', 'advanced', 'competition'],
      duration_min: 90,
      exercises: [
        { exerciseName: 'Competition Squat', sets: 5, reps: '3-5', category: 'legs' },
        { exerciseName: 'Pause Squats', sets: 3, reps: '5-6', category: 'legs' },
        { exerciseName: 'Competition Bench Press', sets: 5, reps: '3-5', category: 'chest' },
        { exerciseName: 'Board Press', sets: 3, reps: '5-6', category: 'chest' },
        { exerciseName: 'Competition Deadlift', sets: 5, reps: '3-5', category: 'back' },
        { exerciseName: 'Deficit Deadlifts', sets: 3, reps: '5-6', category: 'back' },
      ],
    },
    {
      name: 'Olympic Lifting Focus',
      description: 'Technical training for Olympic weightlifting',
      difficulty: 'advanced',
      tags: ['olympic_lifting', 'power', 'advanced', 'technical'],
      duration_min: 70,
      exercises: [
        { exerciseName: 'Snatch', sets: 5, reps: '3-4', category: 'full_body' },
        { exerciseName: 'Clean & Jerk', sets: 5, reps: '3-4', category: 'full_body' },
        { exerciseName: 'Front Squats', sets: 4, reps: '6-8', category: 'legs' },
        { exerciseName: 'Push Press', sets: 4, reps: '6-8', category: 'shoulders' },
        { exerciseName: 'Snatch Pulls', sets: 3, reps: '5-6', category: 'back' },
      ],
    },
  ];

  // SPECIAL POPULATION WORKOUTS (2)
  const specialWorkouts = [
    {
      name: 'Wheelchair Upper Body Strength',
      description: 'Complete upper body workout for wheelchair users',
      difficulty: 'beginner',
      tags: ['wheelchair', 'upper_body', 'accessible', 'adaptive'],
      duration_min: 45,
      exercises: [
        { exerciseName: 'Seated Dumbbell Press', sets: 3, reps: '10-12', category: 'shoulders' },
        { exerciseName: 'Seated Cable Rows', sets: 3, reps: '10-12', category: 'back' },
        { exerciseName: 'Seated Chest Press', sets: 3, reps: '10-12', category: 'chest' },
        { exerciseName: 'Dumbbell Bicep Curl', sets: 3, reps: '12-15', category: 'arms' },
        { exerciseName: 'Tricep Pushdowns', sets: 3, reps: '12-15', category: 'arms' },
        { exerciseName: 'Seated Lateral Raises', sets: 3, reps: '12-15', category: 'shoulders' },
      ],
    },
    {
      name: 'Injury Recovery - Low Impact',
      description: 'Low-impact movements for injury rehabilitation',
      difficulty: 'beginner',
      tags: ['rehabilitation', 'injury_recovery', 'low_impact', 'mobility'],
      duration_min: 30,
      exercises: [
        { exerciseName: 'Resistance Band Pull-aparts', sets: 3, reps: '15-20', category: 'back' },
        { exerciseName: 'Wall Push-ups', sets: 3, reps: '10-15', category: 'chest' },
        { exerciseName: 'Seated Leg Extensions', sets: 3, reps: '12-15', category: 'legs' },
        { exerciseName: 'Ankle Mobility Drills', sets: 3, reps: '10-12 each', category: 'mobility' },
        { exerciseName: 'Glute Bridges', sets: 3, reps: '15-20', category: 'legs' },
      ],
    },
  ];

  // Create all workouts
  for (const workout of [...beginnerWorkouts, ...intermediateWorkouts, ...advancedWorkouts, ...specialWorkouts]) {
    await prisma.repsetgo_workouts.create({ data: workout });
  }

  console.log(`✅ Seeded ${beginnerWorkouts.length + intermediateWorkouts.length + advancedWorkouts.length + specialWorkouts.length} RepSetGo workouts`);

  // Seed achievements
  console.log('🏆 Seeding achievements...');
  
  const achievements = [
    { name: 'First Workout', description: 'Complete your first workout', badge_icon: 'trophy', category: 'workout_count', requirement: { type: 'workout_count', value: 1 }, points: 10 },
    { name: '10 Workouts', description: 'Complete 10 workouts', badge_icon: 'star', category: 'workout_count', requirement: { type: 'workout_count', value: 10 }, points: 50 },
    { name: '50 Workouts', description: 'Complete 50 workouts', badge_icon: 'fire', category: 'workout_count', requirement: { type: 'workout_count', value: 50 }, points: 100 },
    { name: '100 Workouts', description: 'Complete 100 workouts - Elite status!', badge_icon: 'crown', category: 'workout_count', requirement: { type: 'workout_count', value: 100 }, points: 250 },
    { name: '7 Day Streak', description: 'Work out 7 days in a row', badge_icon: 'flame', category: 'streak', requirement: { type: 'streak', value: 7 }, points: 75 },
    { name: '30 Day Streak', description: 'Work out 30 days in a row - Unstoppable!', badge_icon: 'lightning', category: 'streak', requirement: { type: 'streak', value: 30 }, points: 200 },
    { name: 'First PR', description: 'Set your first personal record', badge_icon: 'medal', category: 'pr', requirement: { type: 'pr_count', value: 1 }, points: 25 },
    { name: '10 PRs', description: 'Set 10 personal records', badge_icon: 'award', category: 'pr', requirement: { type: 'pr_count', value: 10 }, points: 100 },
    { name: 'Volume King', description: 'Lift 10,000 kg total volume in one workout', badge_icon: 'weight', category: 'volume', requirement: { type: 'single_workout_volume', value: 10000 }, points: 150 },
    { name: 'Consistent Athlete', description: 'Work out at least 3 times per week for 4 weeks', badge_icon: 'calendar', category: 'consistency', requirement: { type: 'weekly_consistency', weeks: 4, min_per_week: 3 }, points: 100 },
  ];

  for (const achievement of achievements) {
    await prisma.achievements.create({ data: achievement });
  }

  console.log(`✅ Seeded ${achievements.length} achievements`);

  // Seed 5 workout programs for different goals
  console.log('📋 Seeding workout programs...');

  const programs = [
    {
      name: '12-Week Beginner Strength',
      description: 'Perfect for those new to strength training. Build a solid foundation with progressive overload.',
      duration_weeks: 12,
      difficulty: 'beginner',
      goal: 'strength',
      workouts_per_week: 3,
      program_weeks: [
        {
          week: 1,
          workouts: [
            { day: 1, name: 'Full Body A', exercises: [{ exerciseName: 'Squat', sets: 3, reps: '8-10', category: 'legs' }, { exerciseName: 'Bench Press', sets: 3, reps: '8-10', category: 'chest' }, { exerciseName: 'Bent Over Row', sets: 3, reps: '8-10', category: 'back' }] },
            { day: 3, name: 'Full Body B', exercises: [{ exerciseName: 'Deadlift', sets: 3, reps: '8-10', category: 'back' }, { exerciseName: 'Overhead Press', sets: 3, reps: '8-10', category: 'shoulders' }, { exerciseName: 'Leg Press', sets: 3, reps: '10-12', category: 'legs' }] },
            { day: 5, name: 'Full Body C', exercises: [{ exerciseName: 'Front Squat', sets: 3, reps: '8-10', category: 'legs' }, { exerciseName: 'Incline Press', sets: 3, reps: '10-12', category: 'chest' }, { exerciseName: 'Cable Row', sets: 3, reps: '10-12', category: 'back' }] },
          ],
        },
      ],
    },
    {
      name: '8-Week Weight Loss Accelerator',
      description: 'High-intensity circuit training combined with strength work to maximize fat loss while preserving muscle.',
      duration_weeks: 8,
      difficulty: 'intermediate',
      goal: 'weight_loss',
      workouts_per_week: 4,
      program_weeks: [
        {
          week: 1,
          workouts: [
            { day: 1, name: 'HIIT Circuit A', exercises: [{ exerciseName: 'Burpees', sets: 4, reps: '15', category: 'cardio' }, { exerciseName: 'Kettlebell Swings', sets: 4, reps: '20', category: 'legs' }, { exerciseName: 'Mountain Climbers', sets: 4, reps: '30', category: 'core' }] },
            { day: 2, name: 'Strength Circuit', exercises: [{ exerciseName: 'Goblet Squats', sets: 3, reps: '12', category: 'legs' }, { exerciseName: 'Push-ups', sets: 3, reps: '15', category: 'chest' }, { exerciseName: 'Dumbbell Rows', sets: 3, reps: '12', category: 'back' }] },
            { day: 4, name: 'HIIT Circuit B', exercises: [{ exerciseName: 'Jump Squats', sets: 4, reps: '15', category: 'legs' }, { exerciseName: 'Battle Ropes', sets: 4, reps: '30s', category: 'cardio' }, { exerciseName: 'Box Jumps', sets: 4, reps: '12', category: 'legs' }] },
            { day: 6, name: 'Full Body Blast', exercises: [{ exerciseName: 'Thrusters', sets: 4, reps: '12', category: 'full_body' }, { exerciseName: 'Pull-ups', sets: 4, reps: '8-10', category: 'back' }, { exerciseName: 'Plank', sets: 4, reps: '45s', category: 'core' }] },
          ],
        },
      ],
    },
    {
      name: '10-Week Muscle Building Program',
      description: 'Hypertrophy-focused program with progressive overload and strategic volume for maximum muscle growth.',
      duration_weeks: 10,
      difficulty: 'intermediate',
      goal: 'muscle_gain',
      workouts_per_week: 4,
      program_weeks: [
        {
          week: 1,
          workouts: [
            { day: 1, name: 'Chest & Triceps', exercises: [{ exerciseName: 'Barbell Bench Press', sets: 4, reps: '8-10', category: 'chest' }, { exerciseName: 'Incline Dumbbell Press', sets: 3, reps: '10-12', category: 'chest' }, { exerciseName: 'Cable Flyes', sets: 3, reps: '12-15', category: 'chest' }, { exerciseName: 'Tricep Dips', sets: 3, reps: '10-12', category: 'arms' }] },
            { day: 2, name: 'Back & Biceps', exercises: [{ exerciseName: 'Pull-ups', sets: 4, reps: '8-10', category: 'back' }, { exerciseName: 'Barbell Rows', sets: 4, reps: '8-10', category: 'back' }, { exerciseName: 'Lat Pulldowns', sets: 3, reps: '10-12', category: 'back' }, { exerciseName: 'Barbell Curl', sets: 3, reps: '10-12', category: 'arms' }] },
            { day: 4, name: 'Legs', exercises: [{ exerciseName: 'Barbell Squats', sets: 4, reps: '8-10', category: 'legs' }, { exerciseName: 'Romanian Deadlifts', sets: 4, reps: '10-12', category: 'legs' }, { exerciseName: 'Leg Press', sets: 3, reps: '12-15', category: 'legs' }, { exerciseName: 'Leg Curls', sets: 3, reps: '12-15', category: 'legs' }] },
            { day: 6, name: 'Shoulders & Arms', exercises: [{ exerciseName: 'Overhead Press', sets: 4, reps: '8-10', category: 'shoulders' }, { exerciseName: 'Lateral Raises', sets: 3, reps: '12-15', category: 'shoulders' }, { exerciseName: 'Face Pulls', sets: 3, reps: '15-20', category: 'back' }, { exerciseName: 'Hammer Curls', sets: 3, reps: '10-12', category: 'arms' }] },
          ],
        },
      ],
    },
    {
      name: '6-Week Athletic Performance',
      description: 'Explosive power, speed, and agility training for athletes. Improve your sport performance.',
      duration_weeks: 6,
      difficulty: 'advanced',
      goal: 'athletic_performance',
      workouts_per_week: 4,
      program_weeks: [
        {
          week: 1,
          workouts: [
            { day: 1, name: 'Lower Power', exercises: [{ exerciseName: 'Box Jumps', sets: 5, reps: '6', category: 'legs' }, { exerciseName: 'Power Cleans', sets: 5, reps: '5', category: 'full_body' }, { exerciseName: 'Bulgarian Split Squats', sets: 3, reps: '8 each', category: 'legs' }] },
            { day: 2, name: 'Upper Power', exercises: [{ exerciseName: 'Medicine Ball Throws', sets: 4, reps: '8', category: 'chest' }, { exerciseName: 'Explosive Push-ups', sets: 4, reps: '10', category: 'chest' }, { exerciseName: 'Overhead Med Ball Slams', sets: 4, reps: '10', category: 'core' }] },
            { day: 4, name: 'Speed & Agility', exercises: [{ exerciseName: 'Sprint Intervals', sets: 6, reps: '30s', category: 'cardio' }, { exerciseName: 'Lateral Bounds', sets: 4, reps: '10 each', category: 'legs' }, { exerciseName: 'Cone Drills', sets: 5, reps: '45s', category: 'agility' }] },
            { day: 6, name: 'Olympic Lifting', exercises: [{ exerciseName: 'Hang Snatch', sets: 4, reps: '5', category: 'full_body' }, { exerciseName: 'Clean & Jerk', sets: 4, reps: '5', category: 'full_body' }, { exerciseName: 'Front Squats', sets: 4, reps: '6', category: 'legs' }] },
          ],
        },
      ],
    },
    {
      name: '12-Week Powerlifting Peak',
      description: 'Advanced program to maximize your squat, bench press, and deadlift for competition or personal bests.',
      duration_weeks: 12,
      difficulty: 'advanced',
      goal: 'powerlifting',
      workouts_per_week: 4,
      program_weeks: [
        {
          week: 1,
          workouts: [
            { day: 1, name: 'Squat Focus', exercises: [{ exerciseName: 'Competition Squat', sets: 5, reps: '5', category: 'legs' }, { exerciseName: 'Pause Squats', sets: 3, reps: '5', category: 'legs' }, { exerciseName: 'Leg Press', sets: 3, reps: '10', category: 'legs' }] },
            { day: 2, name: 'Bench Focus', exercises: [{ exerciseName: 'Competition Bench Press', sets: 5, reps: '5', category: 'chest' }, { exerciseName: 'Close-Grip Bench', sets: 3, reps: '6', category: 'chest' }, { exerciseName: 'Board Press', sets: 3, reps: '5', category: 'chest' }] },
            { day: 4, name: 'Deadlift Focus', exercises: [{ exerciseName: 'Competition Deadlift', sets: 5, reps: '5', category: 'back' }, { exerciseName: 'Deficit Deadlifts', sets: 3, reps: '5', category: 'back' }, { exerciseName: 'Romanian Deadlifts', sets: 3, reps: '8', category: 'legs' }] },
            { day: 6, name: 'Accessory Work', exercises: [{ exerciseName: 'Front Squats', sets: 4, reps: '6', category: 'legs' }, { exerciseName: 'Incline Bench', sets: 4, reps: '8', category: 'chest' }, { exerciseName: 'Barbell Rows', sets: 4, reps: '8', category: 'back' }] },
          ],
        },
      ],
    },
  ];

  for (const program of programs) {
    await prisma.workout_programs.create({ data: program });
  }

  console.log(`✅ Seeded ${programs.length} workout programs`);

  console.log('✅ Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
