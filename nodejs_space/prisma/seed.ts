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
        { exerciseName: 'Bodyweight Squats', sets: 3, category: 'legs' },
        { exerciseName: 'Push-ups (knee)', sets: 3, category: 'chest' },
        { exerciseName: 'Dumbbell Rows', sets: 3, category: 'back' },
        { exerciseName: 'Plank', sets: 3, category: 'core' },
        { exerciseName: 'Lunges', sets: 3, category: 'legs' },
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
        { exerciseName: 'Seated Cable Rows', sets: 3, category: 'back' },
        { exerciseName: 'Dumbbell Shoulder Press', sets: 3, category: 'shoulders' },
        { exerciseName: 'Dumbbell Bicep Curl', sets: 3, category: 'arms' },
        { exerciseName: 'Tricep Pushdowns', sets: 3, category: 'arms' },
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
        { exerciseName: 'Tricep Dips', sets: 3, category: 'arms' },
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
        { exerciseName: 'Pull-ups', sets: 4, category: 'back' },
        { exerciseName: 'Barbell Rows', sets: 4, category: 'back' },
        { exerciseName: 'Lat Pulldowns', sets: 3, category: 'back' },
        { exerciseName: 'Face Pulls', sets: 3, category: 'back' },
        { exerciseName: 'Barbell Bicep Curl', sets: 3, category: 'arms' },
        { exerciseName: 'Hammer Curls', sets: 3, category: 'arms' },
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
        { exerciseName: 'Barbell Squats', sets: 4, category: 'legs' },
        { exerciseName: 'Romanian Deadlifts', sets: 4, category: 'legs' },
        { exerciseName: 'Leg Press', sets: 3, category: 'legs' },
        { exerciseName: 'Leg Curls', sets: 3, category: 'legs' },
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
        { exerciseName: 'Decline Bench Press', sets: 4, category: 'chest' },
        { exerciseName: 'Cable Flyes', sets: 3, category: 'chest' },
        { exerciseName: 'Close-Grip Bench Press', sets: 4, category: 'arms' },
        { exerciseName: 'Tricep Dips', sets: 4, category: 'arms' },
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
        { exerciseName: 'Seated Dumbbell Press', sets: 3, category: 'shoulders' },
        { exerciseName: 'Seated Cable Rows', sets: 3, category: 'back' },
        { exerciseName: 'Seated Chest Press', sets: 3, category: 'chest' },
        { exerciseName: 'Dumbbell Bicep Curl', sets: 3, category: 'arms' },
        { exerciseName: 'Tricep Pushdowns', sets: 3, category: 'arms' },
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
        { exerciseName: 'Resistance Band Pull-aparts', sets: 3, category: 'back' },
        { exerciseName: 'Wall Push-ups', sets: 3, category: 'chest' },
        { exerciseName: 'Seated Leg Extensions', sets: 3, category: 'legs' },
        { exerciseName: 'Ankle Circles', sets: 3, category: 'mobility' },
        { exerciseName: 'Bodyweight Glute Bridges', sets: 3, category: 'legs' },
      ],
    },
  });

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
