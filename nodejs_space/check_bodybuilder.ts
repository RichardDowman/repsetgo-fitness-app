import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkBodybuilder() {
  const program = await prisma.workout_programs.findFirst({
    where: { name: "Bodybuilder's Blueprint" }
  });
  
  if (!program) {
    console.log('Program not found');
    return;
  }
  
  const weeks = program.program_weeks as any[];
  const week1 = weeks[0];
  const day1 = week1.workouts[0];
  
  console.log("\nBodybuilder's Blueprint - Week 1, Day 1 Exercises:");
  console.log(JSON.stringify(day1.exercises, null, 2));
  
  await prisma.$disconnect();
}

checkBodybuilder().catch(console.error);
