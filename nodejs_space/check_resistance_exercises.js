const { PrismaClient } = require('@prisma/client');

async function checkExercises() {
  const prisma = new PrismaClient();
  
  try {
    // Get all resistance exercises grouped by category
    const resistanceExercises = await prisma.exercise_library.findMany({
      where: {
        type: 'RESISTANCE'
      },
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    });
    
    console.log('\n=== RESISTANCE EXERCISES BY CATEGORY ===\n');
    
    const byCategory = {};
    resistanceExercises.forEach(ex => {
      if (!byCategory[ex.category]) {
        byCategory[ex.category] = [];
      }
      byCategory[ex.category].push(ex.name);
    });
    
    Object.keys(byCategory).sort().forEach(category => {
      console.log(`\n${category.toUpperCase()} (${byCategory[category].length} exercises):`);
      byCategory[category].forEach((name, idx) => {
        console.log(`  ${idx + 1}. ${name}`);
      });
    });
    
    console.log(`\n\nTOTAL RESISTANCE EXERCISES: ${resistanceExercises.length}`);
    
    // Check for key compound movements
    const keyMovements = {
      'Squats': ['squat', 'back squat', 'front squat', 'goblet squat', 'bulgarian split squat'],
      'Deadlifts': ['deadlift', 'romanian deadlift', 'sumo deadlift', 'trap bar deadlift'],
      'Bench Press': ['bench press', 'incline bench', 'decline bench', 'dumbbell press'],
      'Rows': ['barbell row', 'dumbbell row', 'cable row', 't-bar row', 'pendlay row'],
      'Shoulder Press': ['overhead press', 'military press', 'dumbbell shoulder press', 'arnold press'],
      'Pull-ups/Chin-ups': ['pull-up', 'chin-up', 'wide grip', 'neutral grip']
    };
    
    console.log('\n\n=== KEY COMPOUND MOVEMENTS CHECK ===\n');
    
    Object.keys(keyMovements).forEach(movement => {
      console.log(`\n${movement}:`);
      const found = [];
      const missing = [];
      
      keyMovements[movement].forEach(variant => {
        const exists = resistanceExercises.some(ex => 
          ex.name.toLowerCase().includes(variant.toLowerCase())
        );
        if (exists) {
          found.push(variant);
        } else {
          missing.push(variant);
        }
      });
      
      if (found.length > 0) {
        console.log(`  ✓ Found: ${found.join(', ')}`);
      }
      if (missing.length > 0) {
        console.log(`  ✗ Missing: ${missing.join(', ')}`);
      }
    });
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkExercises();
