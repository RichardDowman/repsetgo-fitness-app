import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkExercises() {
  const exercises = await prisma.exercise.findMany({
    where: {
      OR: [
        { name: { contains: 'Barbell Row', mode: 'insensitive' } },
        { name: { contains: 'Plank', mode: 'insensitive' } },
        { name: { contains: 'Goblet', mode: 'insensitive' } },
        { name: { contains: 'Face Pull', mode: 'insensitive' } },
        { name: { contains: 'Dumbbell Bench', mode: 'insensitive' } },
        { name: { contains: 'Lat Pulldown', mode: 'insensitive' } },
        { name: { contains: 'Leg Curl', mode: 'insensitive' } },
      ]
    },
    select: { name: true }
  });
  
  console.log('\n📋 Found', exercises.length, 'exercises:');
  exercises.forEach(e => console.log('  -', e.name));
  
  await prisma.$disconnect();
}

checkExercises();
