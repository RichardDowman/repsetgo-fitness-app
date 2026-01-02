const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const program = await prisma.workout_programs.findFirst({
    where: { name: { contains: 'Beginner' } },
    include: {
      weeks: {
        take: 1,
        include: {
          workouts: {
            take: 1,
            select: { name: true, exercises: true }
          }
        }
      }
    }
  });
  
  const workout = program.weeks[0]?.workouts[0];
  console.log('WORKOUT:', workout.name);
  console.log('Exercises:');
  workout.exercises.forEach((ex, i) => {
    console.log(`${i + 1}. ${ex.exerciseName || ex.name} - Sets:`, ex.sets);
  });
  await prisma.$disconnect();
}

check();