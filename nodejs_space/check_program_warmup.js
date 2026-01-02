const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkProgram() {
  try {
    // Get first workout from Beginner program
    const program = await prisma.workout_program.findFirst({
      where: { name: { contains: 'Beginner' } },
      include: {
        weeks: {
          take: 1,
          include: {
            workouts: {
              take: 1,
              select: {
                name: true,
                exercises: true
              }
            }
          }
        }
      }
    });
    
    if (!program) {
      console.log('No program found');
      return;
    }
    
    const workout = program.weeks[0]?.workouts[0];
    if (!workout) {
      console.log('No workout found');
      return;
    }
    
    console.log('=== WORKOUT:', workout.name, '===');
    console.log('Exercises:', JSON.stringify(workout.exercises, null, 2));
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkProgram();
