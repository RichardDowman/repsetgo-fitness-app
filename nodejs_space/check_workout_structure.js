const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const workout = await prisma.repsetgo_workouts.findFirst({
    where: { name: 'Power Builder' }
  });
  console.log('Power Builder structure:');
  console.log(JSON.stringify(workout, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
