const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkExercises() {
  try {
    // Check specific exercises
    const exercises = await prisma.exercise_library.findMany({
      where: {
        name: {
          in: ['Treadmill', 'Arm Circles', 'Leg Swings']
        }
      },
      select: {
        id: true,
        name: true,
        type: true,
        category: true
      }
    });
    
    console.log('=== FOUND EXERCISES ===');
    exercises.forEach(ex => {
      console.log(`${ex.name}: type=${ex.type}, category=${ex.category}`);
    });
    
    // Check all cardio exercises
    const cardioExercises = await prisma.exercise_library.findMany({
      where: { type: 'CARDIO' },
      select: { name: true }
    });
    
    console.log('\n=== ALL CARDIO EXERCISES ===');
    cardioExercises.forEach(ex => console.log(`- ${ex.name}`));
    
    // Check all stretching exercises
    const stretchingExercises = await prisma.exercise_library.findMany({
      where: { type: 'STRETCHING' },
      select: { name: true }
    });
    
    console.log('\n=== ALL STRETCHING EXERCISES ===');
    stretchingExercises.forEach(ex => console.log(`- ${ex.name}`));
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkExercises();
