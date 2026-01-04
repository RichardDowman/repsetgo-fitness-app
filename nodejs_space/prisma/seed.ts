import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding RepSetGo workouts...');

  // Beginner workouts
  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Beginner Full Body',
      description: 'Perfect starter workout for building foundation strength',
      difficulty: 'beginner',
      tags: ['full_body', 'strength', 'beginner_friendly'],
      duration_min: 45,
      exercises: [
        { exerciseName: 'Barbell Squat', sets: 3, category: 'legs' },
        { exerciseName: 'Push Ups', sets: 3, category: 'chest' },
        { exerciseName: 'One Arm Dumbbell Row', sets: 3, category: 'back' },
        { exerciseName: 'Plank', sets: 3, category: 'core' },
        { exerciseName: 'Walking Lunges', sets: 3, category: 'legs' },
      ],
    },
  });

  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Upper Body Basics',
      description: 'Build upper body strength with simple compound movements',
      difficulty: 'beginner',
      tags: ['upper_body', 'chest', 'back', 'arms'],
      duration_min: 40,
      exercises: [
        { exerciseName: 'Dumbbell Bench Press', sets: 3, category: 'chest' },
        { exerciseName: 'Seated Cable Row', sets: 3, category: 'back' },
        { exerciseName: 'Dumbbell Shoulder Press', sets: 3, category: 'shoulders' },
        { exerciseName: 'Dumbbell Curl', sets: 3, category: 'arms' },
        { exerciseName: 'Tricep Pushdown', sets: 3, category: 'arms' },
      ],
    },
  });

  // Intermediate workouts
  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Push Day',
      description: 'Chest, shoulders, and triceps focused workout',
      difficulty: 'intermediate',
      tags: ['push', 'chest', 'shoulders', 'triceps'],
      duration_min: 60,
      exercises: [
        { exerciseName: 'Barbell Bench Press', sets: 4, category: 'chest' },
        { exerciseName: 'Incline Dumbbell Press', sets: 3, category: 'chest' },
        { exerciseName: 'Dumbbell Shoulder Press', sets: 4, category: 'shoulders' },
        { exerciseName: 'Lateral Raises', sets: 3, category: 'shoulders' },
        { exerciseName: 'Cable Flyes', sets: 3, category: 'chest' },
        { exerciseName: 'Dips', sets: 3, category: 'arms' },
      ],
    },
  });

  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Pull Day',
      description: 'Back and biceps hypertrophy workout',
      difficulty: 'intermediate',
      tags: ['pull', 'back', 'biceps'],
      duration_min: 60,
      exercises: [
        { exerciseName: 'Pull Ups', sets: 4, category: 'back' },
        { exerciseName: 'Barbell Row', sets: 4, category: 'back' },
        { exerciseName: 'Lat Pulldown', sets: 3, category: 'back' },
        { exerciseName: 'Face Pulls', sets: 3, category: 'back' },
        { exerciseName: 'Barbell Curl', sets: 3, category: 'arms' },
        { exerciseName: 'Hammer Curl', sets: 3, category: 'arms' },
      ],
    },
  });

  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Leg Day',
      description: 'Comprehensive lower body workout',
      difficulty: 'intermediate',
      tags: ['legs', 'lower_body', 'strength'],
      duration_min: 65,
      exercises: [
        { exerciseName: 'Barbell Squat', sets: 4, category: 'legs' },
        { exerciseName: 'Romanian Deadlift', sets: 4, category: 'legs' },
        { exerciseName: 'Leg Press', sets: 3, category: 'legs' },
        { exerciseName: 'Leg Curl', sets: 3, category: 'legs' },
        { exerciseName: 'Calf Raises', sets: 4, category: 'legs' },
      ],
    },
  });

  // Advanced workouts
  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Advanced Chest & Triceps',
      description: 'High-volume chest and triceps specialization',
      difficulty: 'advanced',
      tags: ['chest', 'triceps', 'hypertrophy', 'advanced'],
      duration_min: 75,
      exercises: [
        { exerciseName: 'Barbell Bench Press', sets: 5, category: 'chest' },
        { exerciseName: 'Incline Dumbbell Press', sets: 4, category: 'chest' },
        { exerciseName: 'Decline Barbell Bench Press', sets: 4, category: 'chest' },
        { exerciseName: 'Cable Flyes', sets: 3, category: 'chest' },
        { exerciseName: 'Close Grip Bench Press', sets: 4, category: 'arms' },
        { exerciseName: 'Dips', sets: 4, category: 'arms' },
        { exerciseName: 'Overhead Tricep Extension', sets: 3, category: 'arms' },
      ],
    },
  });

  // Wheelchair accessible workouts
  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Seated Upper Body Strength',
      description: 'Complete upper body workout for wheelchair users',
      difficulty: 'beginner',
      tags: ['wheelchair', 'upper_body', 'accessible', 'adaptive'],
      duration_min: 45,
      exercises: [
        { exerciseName: 'Dumbbell Shoulder Press', sets: 3, category: 'shoulders' },
        { exerciseName: 'Seated Cable Row', sets: 3, category: 'back' },
        { exerciseName: 'Chest Press Machine', sets: 3, category: 'chest' },
        { exerciseName: 'Dumbbell Curl', sets: 3, category: 'arms' },
        { exerciseName: 'Tricep Pushdown', sets: 3, category: 'arms' },
      ],
    },
  });

  // Rehabilitation/Recovery workout
  await prisma.repsetgo_workouts.create({
    data: {
      name: 'Injury Recovery - Lower Impact',
      description: 'Low-impact movements for injury rehabilitation',
      difficulty: 'beginner',
      tags: ['rehabilitation', 'injury_recovery', 'low_impact', 'mobility'],
      duration_min: 30,
      exercises: [
        { exerciseName: 'Face Pulls', sets: 3, category: 'back' },
        { exerciseName: 'Push Ups', sets: 3, category: 'chest' },
        { exerciseName: 'Leg Extension', sets: 3, category: 'legs' },
        { exerciseName: 'Ankle Mobility Drills', sets: 3, category: 'mobility' },
        { exerciseName: 'Hip Thrust', sets: 3, category: 'legs' },
      ],
    },
  });

  // Seed achievements for Phase 2C
  console.log('Seeding achievements...');
  
  const achievements = [
    {
      name: 'First Workout',
      description: 'Complete your first workout',
      badge_icon: 'trophy',
      category: 'workout_count',
      requirement: { type: 'workout_count', value: 1 },
      points: 10,
    },
    {
      name: '10 Workouts',
      description: 'Complete 10 workouts',
      badge_icon: 'star',
      category: 'workout_count',
      requirement: { type: 'workout_count', value: 10 },
      points: 50,
    },
    {
      name: '50 Workouts',
      description: 'Complete 50 workouts',
      badge_icon: 'fire',
      category: 'workout_count',
      requirement: { type: 'workout_count', value: 50 },
      points: 100,
    },
    {
      name: '100 Workouts',
      description: 'Complete 100 workouts - Elite status!',
      badge_icon: 'crown',
      category: 'workout_count',
      requirement: { type: 'workout_count', value: 100 },
      points: 250,
    },
    {
      name: '7 Day Streak',
      description: 'Work out 7 days in a row',
      badge_icon: 'flame',
      category: 'streak',
      requirement: { type: 'streak', value: 7 },
      points: 75,
    },
    {
      name: '30 Day Streak',
      description: 'Work out 30 days in a row - Unstoppable!',
      badge_icon: 'lightning',
      category: 'streak',
      requirement: { type: 'streak', value: 30 },
      points: 200,
    },
    {
      name: 'First PR',
      description: 'Set your first personal record',
      badge_icon: 'medal',
      category: 'pr',
      requirement: { type: 'pr_count', value: 1 },
      points: 25,
    },
    {
      name: '10 PRs',
      description: 'Set 10 personal records',
      badge_icon: 'award',
      category: 'pr',
      requirement: { type: 'pr_count', value: 10 },
      points: 100,
    },
    {
      name: 'Volume King',
      description: 'Lift 10,000 kg total volume in one workout',
      badge_icon: 'weight',
      category: 'volume',
      requirement: { type: 'single_workout_volume', value: 10000 },
      points: 150,
    },
    {
      name: 'Consistent Athlete',
      description: 'Work out at least 3 times per week for 4 weeks',
      badge_icon: 'calendar',
      category: 'consistency',
      requirement: { type: 'weekly_consistency', weeks: 4, min_per_week: 3 },
      points: 100,
    },
  ];

  for (const achievement of achievements) {
    await prisma.achievements.create({
      data: achievement,
    });
  }

  console.log(`Seeded ${achievements.length} achievements`);

  // Seed a sample workout program for Phase 2C
  console.log('Seeding sample workout program...');
  
  await prisma.workout_programs.create({
    data: {
      name: '12-Week Beginner Strength Program',
      description: 'Perfect for those new to strength training. Build a solid foundation with progressive overload.',
      duration_weeks: 12,
      difficulty: 'beginner',
      goal: 'strength',
      workouts_per_week: 3,
      program_weeks: [
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { exerciseName: 'Barbell Squat', sets: 3, reps: '8-10', category: 'legs' },
                { exerciseName: 'Barbell Bench Press', sets: 3, reps: '8-10', category: 'chest' },
                { exerciseName: 'Bent Over Dumbbell Row', sets: 3, reps: '8-10', category: 'back' },
                { exerciseName: 'Plank', sets: 3, reps: '30s hold', category: 'core' },
              ],
            },
            {
              day: 3,
              name: 'Full Body B',
              exercises: [
                { exerciseName: 'Deadlift', sets: 3, reps: '8-10', category: 'back' },
                { exerciseName: 'Overhead Press', sets: 3, reps: '8-10', category: 'shoulders' },
                { exerciseName: 'Leg Press', sets: 3, reps: '10-12', category: 'legs' },
                { exerciseName: 'Pull Ups', sets: 3, reps: 'AMRAP', category: 'back' },
              ],
            },
            {
              day: 5,
              name: 'Full Body C',
              exercises: [
                { exerciseName: 'Front Squat', sets: 3, reps: '8-10', category: 'legs' },
                { exerciseName: 'Incline Dumbbell Press', sets: 3, reps: '10-12', category: 'chest' },
                { exerciseName: 'Seated Cable Row', sets: 3, reps: '10-12', category: 'back' },
                { exerciseName: 'Barbell Curl', sets: 3, reps: '10-12', category: 'arms' },
              ],
            },
          ],
        },
        // Weeks 2-12 would follow similar pattern with progressive overload
      ],
    },
  });

  console.log('Seeded sample workout program');

  console.log('✅ Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
