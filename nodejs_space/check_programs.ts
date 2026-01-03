import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkPrograms() {
  const programs = await prisma.workout_programs.findMany();
  
  console.log('\n===== PROGRAMS IN DATABASE =====');
  programs.forEach((program, idx) => {
    console.log(`\n[${idx + 1}] ${program.name}`);
    console.log(`   Difficulty: ${program.difficulty}`);
    console.log(`   Goal: ${program.goal}`);
    console.log(`   Weeks: ${program.duration_weeks}`);
    
    const weeks = program.program_weeks as any[];
    if (weeks && weeks.length > 0) {
      const week1 = weeks[0];
      if (week1.workouts && week1.workouts.length > 0) {
        const day1 = week1.workouts[0];
        console.log(`   Week 1, Day 1: ${day1.name}`);
        console.log(`   Exercises in Week 1 Day 1:`);
        day1.exercises.forEach((ex: any, exIdx: number) => {
          const exName = ex.name || ex.lift || 'Unknown';
          console.log(`     [${exIdx}] ${exName}: ${ex.sets} sets, type: ${ex.type}, category: ${ex.category}`);
        });
      }
    }
  });
  
  await prisma.$disconnect();
}

checkPrograms().catch(console.error);
