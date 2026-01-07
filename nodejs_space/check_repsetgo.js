const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const workouts = await prisma.repsetgo_workouts.findMany({
    select: { id: true, name: true, difficulty: true, tags: true, duration_min: true }
  });
  console.log('=== CURRENT REPSETGO WORKOUTS ===');
  console.log('Total:', workouts.length);
  workouts.forEach(w => {
    console.log(`- ${w.name} (${w.difficulty}) - ${w.tags.join(', ')} - ${w.duration_min}min`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
