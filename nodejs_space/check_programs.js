const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const programs = await prisma.workout_programs.findMany({
    select: { id: true, name: true, difficulty: true }
  });
  console.log('Total programs:', programs.length);
  console.log(JSON.stringify(programs, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
