const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const exercises = await prisma.exercise.findMany({
    select: { name: true, muscle_group: true },
    orderBy: { name: 'asc' }
  });
  
  console.log('\n📋 Total exercises in database:', exercises.length);
  console.log('\n🔍 Checking program exercises:');
  
  const programExercises = [
    'Barbell Row', 'Plank', 'Goblet Squat', 'Face Pulls',
    'Dumbbell Bench Press', 'Lat Pulldown', 'Leg Curl'
  ];
  
  for (const exName of programExercises) {
    const found = exercises.find(e => e.name === exName);
    if (found) {
      console.log(`✅ ${exName} - Found (${found.muscle_group})`);
    } else {
      console.log(`❌ ${exName} - NOT FOUND`);
      const similar = exercises.filter(e => e.name.toLowerCase().includes(exName.toLowerCase().split(' ')[0]));
      if (similar.length > 0) {
        console.log(`   Similar: ${similar.map(e => e.name).join(', ')}`);
      }
    }
  }
  
  await prisma.$disconnect();
}

main();
