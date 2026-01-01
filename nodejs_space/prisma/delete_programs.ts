import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function deletePrograms() {
  console.log('🗑️  Deleting old programs...');
  
  await prisma.workout_programs.deleteMany({
    where: {
      name: {
        in: ['Beginner Strength Builder', 'Hypertrophy Builder', 'Powerlifting Protocol']
      }
    }
  });
  
  console.log('✅ Old programs deleted');
  await prisma.$disconnect();
}

deletePrograms().catch(console.error);
