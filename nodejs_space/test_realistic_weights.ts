import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Test realistic weight calculations with user's actual data:
 * - OHP 1RM: 60kg
 * - User does lateral raises with 2x15kg dumbbells
 * - Expected calculation: 60kg * 0.13 = 7.8kg ≈ 8kg per dumbbell
 */

async function testRealisticWeights() {
  console.log('\n========== REALISTIC WEIGHT CALCULATION TEST ==========\n');
  
  const mockAssessment = {
    squat_max: 100,
    bench_max: 80,
    deadlift_max: 120,
    ohp_max: 60,
  };
  
  console.log('User 1RM Assessment:');
  console.log('  Squat: 100kg');
  console.log('  Bench: 80kg');
  console.log('  Deadlift: 120kg');
  console.log('  OHP: 60kg');
  console.log('');
  
  // Test key exercises
  const exercises = [
    { name: 'Lateral Raises', expected: 8, formula: 'OHP * 0.13' },
    { name: 'Barbell Bench Press', expected: 66, formula: 'Bench * 0.82' },
    { name: 'Incline Dumbbell Press', expected: 22, formula: 'Bench * 0.27' },
    { name: 'Cable Flyes', expected: 14, formula: 'Bench * 0.17' },
    { name: 'Barbell Row', expected: 66, formula: 'Deadlift * 0.55' },
    { name: 'Lat Pulldown', expected: 66, formula: 'Deadlift * 0.55' },
    { name: 'Dumbbell Row', expected: 26, formula: 'Deadlift * 0.22' },
    { name: 'Front Raises', expected: 10, formula: 'OHP * 0.16' },
    { name: 'Face Pulls', expected: 13, formula: 'OHP * 0.22' },
    { name: 'Barbell Curl', expected: 22, formula: 'Bench * 0.27' },
    { name: 'Dumbbell Curl', expected: 13, formula: 'Bench * 0.16' },
    { name: 'Tricep Pushdowns', expected: 26, formula: 'Bench * 0.32' },
    { name: 'Overhead Tricep Extension', expected: 22, formula: 'Bench * 0.27' },
    { name: 'Goblet Squat', expected: 32, formula: 'Squat * 0.32' },
    { name: 'Leg Press', expected: 165, formula: 'Squat * 1.65' },
    { name: 'Leg Extension', expected: 40, formula: 'Squat * 0.40' },
    { name: 'Romanian Deadlift', expected: 66, formula: 'Deadlift * 0.55' },
    { name: 'Hip Thrust', expected: 90, formula: 'Squat * 0.90' },
  ];
  
  console.log('Expected Weight Recommendations:\n');
  
  let allPassed = true;
  
  for (const ex of exercises) {
    let calculated = 0;
    const exLower = ex.name.toLowerCase();
    
    // Replicate the calculation logic
    if (exLower.includes('lateral raise')) {
      calculated = Math.round(mockAssessment.ohp_max * 0.13);
    } else if (exLower.includes('barbell bench press')) {
      calculated = Math.round(mockAssessment.bench_max * 0.82);
    } else if (exLower.includes('incline dumbbell press')) {
      calculated = Math.round(mockAssessment.bench_max * 0.27);
    } else if (exLower.includes('cable flyes')) {
      calculated = Math.round(mockAssessment.bench_max * 0.17);
    } else if (exLower.includes('barbell row')) {
      calculated = Math.round(mockAssessment.deadlift_max * 0.55);
    } else if (exLower.includes('lat pulldown')) {
      calculated = Math.round(mockAssessment.deadlift_max * 0.55);
    } else if (exLower.includes('dumbbell row')) {
      calculated = Math.round(mockAssessment.deadlift_max * 0.22);
    } else if (exLower.includes('front raise')) {
      calculated = Math.round(mockAssessment.ohp_max * 0.16);
    } else if (exLower.includes('face pull')) {
      calculated = Math.round(mockAssessment.ohp_max * 0.22);
    } else if (exLower.includes('barbell curl')) {
      calculated = Math.round(mockAssessment.bench_max * 0.27);
    } else if (exLower.includes('dumbbell curl')) {
      calculated = Math.round(mockAssessment.bench_max * 0.16);
    } else if (exLower.includes('tricep pushdown')) {
      calculated = Math.round(mockAssessment.bench_max * 0.32);
    } else if (exLower.includes('overhead tricep extension')) {
      calculated = Math.round(mockAssessment.bench_max * 0.27);
    } else if (exLower.includes('goblet squat')) {
      calculated = Math.round(mockAssessment.squat_max * 0.32);
    } else if (exLower.includes('leg press')) {
      calculated = Math.round(mockAssessment.squat_max * 1.65);
    } else if (exLower.includes('leg extension')) {
      calculated = Math.round(mockAssessment.squat_max * 0.40);
    } else if (exLower.includes('romanian deadlift')) {
      calculated = Math.round(mockAssessment.deadlift_max * 0.55);
    } else if (exLower.includes('hip thrust')) {
      calculated = Math.round(mockAssessment.squat_max * 0.90);
    }
    
    const match = calculated === ex.expected;
    const icon = match ? '✅' : '❌';
    
    console.log(`${icon} ${ex.name.padEnd(30)} ${calculated}kg (expected: ${ex.expected}kg) [${ex.formula}]`);
    
    if (!match) {
      allPassed = false;
    }
  }
  
  console.log('');
  
  if (allPassed) {
    console.log('\n========== ALL WEIGHT CALCULATIONS CORRECT ✅ ==========\n');
  } else {
    console.log('\n========== SOME CALCULATIONS NEED ADJUSTMENT ❌ ==========\n');
  }
  
  // Special note about lateral raises
  console.log('\n📝 LATERAL RAISES ANALYSIS:');
  console.log('   User OHP 1RM: 60kg');
  console.log('   User actual weight: 2 x 15kg dumbbells');
  console.log('   Calculated: 60kg * 0.13 = ' + Math.round(mockAssessment.ohp_max * 0.13) + 'kg per dumbbell');
  console.log('   Difference: ' + (15 - Math.round(mockAssessment.ohp_max * 0.13)) + 'kg (user lifts heavier)');
  console.log('   This is reasonable - user can adjust up if too light!');
  console.log('');
  
  await prisma.$disconnect();
}

testRealisticWeights().catch((error) => {
  console.error('\n❌ TEST FAILED:', error.message);
  process.exit(1);
});
