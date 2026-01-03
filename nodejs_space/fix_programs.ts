import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * This script:
 * 1. Deletes corrupted programs (those with sets as arrays)
 * 2. Re-seeds them with correct structure
 */

async function fixPrograms() {
  console.log('🔧 Fixing corrupted programs...');
  
  // Delete the 3 corrupted programs
  const corruptedPrograms = [
    'Beginner Strength Builder',
    'Hypertrophy Builder',
    'Powerlifting Protocol',
  ];
  
  for (const programName of corruptedPrograms) {
    const deleted = await prisma.workout_programs.deleteMany({
      where: { name: programName }
    });
    console.log(`✅ Deleted ${deleted.count} record(s) for: ${programName}`);
  }
  
  console.log('\n✅ Corrupted programs deleted. Now run: npx ts-node prisma/seed_programs_complete.ts');
  
  await prisma.$disconnect();
}

fixPrograms().catch((e) => {
  console.error(e);
  process.exit(1);
});
