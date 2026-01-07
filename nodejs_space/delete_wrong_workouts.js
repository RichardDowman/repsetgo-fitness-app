const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const workoutsToDelete = [
    'Beginner Full Body',
    'Upper Body Basics',
    'Push Day',
    'Pull Day',
    'Leg Day',
    'Advanced Chest & Triceps',
    'Seated Upper Body Strength',
    'Injury Recovery - Lower Impact'
  ];

  console.log('🗑️  Deleting incorrect workouts...');
  
  for (const name of workoutsToDelete) {
    const result = await prisma.repsetgo_workouts.deleteMany({
      where: { name }
    });
    console.log(`✅ Deleted: ${name} (${result.count} records)`);
  }
  
  const remaining = await prisma.repsetgo_workouts.findMany({
    select: { name: true, difficulty: true }
  });
  
  console.log('\n=== REMAINING WORKOUTS ===');
  console.log('Total:', remaining.length);
  remaining.forEach(w => console.log(`- ${w.name} (${w.difficulty})`));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
