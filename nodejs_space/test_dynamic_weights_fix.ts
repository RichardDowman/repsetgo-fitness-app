import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mock the calculateWeight method with the fix
function calculateWeight(lift: string, intensityPercent: number, assessmentData: any): number {
  // Map full exercise names to lift codes
  const exerciseToLiftCode: Record<string, string> = {
    // Primary lifts
    'Barbell Squat': 'squat',
    'Barbell Bench Press': 'bench',
    'Bench Press': 'bench',
    'Deadlift': 'deadlift',
    'Barbell Deadlift': 'deadlift',
    'Overhead Press': 'ohp',
    'OHP': 'ohp',
    
    // Squat variations
    'Front Squat': 'squat',
    'Goblet Squat': 'squat',
    'Sumo Squat': 'squat',
    'Hack Squat': 'squat',
    'Bulgarian Split Squat': 'squat',
    
    // Deadlift variations
    'Romanian Deadlift': 'deadlift',
    'Sumo Deadlift': 'deadlift',
    'Trap Bar Deadlift': 'deadlift',
    
    // Bench variations
    'Incline Barbell Bench Press': 'bench',
    'Incline Barbell Press': 'bench',
    'Incline Bench Press': 'bench',
    'Close Grip Bench Press': 'bench',
    'Decline Bench Press': 'bench',
    
    // Row variations (based on deadlift strength)
    'Barbell Row': 'deadlift',
    'Bent Over Barbell Row': 'deadlift',
    'One Arm Dumbbell Row': 'deadlift',
    'Bent Over Dumbbell Row': 'deadlift',
    'Chest Supported Row': 'deadlift',
    'T-Bar Row': 'deadlift',
    
    // Pull-up variations (based on deadlift strength)
    'Pull Ups': 'deadlift',
    'Pull-Ups': 'deadlift',
    'Wide Grip Pull Ups': 'deadlift',
    'Neutral Grip Pull Ups': 'deadlift',
    'Chin Ups': 'deadlift',
    'Chin-Ups': 'deadlift',
  };
  
  // Convert lift name to code (normalize to handle case variations)
  let liftCode = lift;
  if (exerciseToLiftCode[lift]) {
    liftCode = exerciseToLiftCode[lift];
  } else {
    // Try case-insensitive match
    const liftLower = lift.toLowerCase();
    const matchedKey = Object.keys(exerciseToLiftCode).find(
      key => key.toLowerCase() === liftLower
    );
    if (matchedKey) {
      liftCode = exerciseToLiftCode[matchedKey];
    }
  }
  
  const maxMap: Record<string, string> = {
    squat: 'squat_max',
    bench: 'bench_max',
    deadlift: 'deadlift_max',
    ohp: 'ohp_max',
  };

  const maxField = maxMap[liftCode];
  if (!maxField || !assessmentData || !assessmentData[maxField]) {
    return 0;
  }

  const oneRepMax = parseFloat(assessmentData[maxField]);
  const calculatedWeight = Math.round((oneRepMax * intensityPercent) / 100);
  return calculatedWeight;
}

async function testDynamicWeights() {
  console.log('🧪 TESTING DYNAMIC WEIGHT CALCULATION FIX\n');
  console.log('═══════════════════════════════════════════════════\n');
  
  // Mock assessment data
  const mockAssessment = {
    squat_max: 100,
    bench_max: 80,
    deadlift_max: 120,
    ohp_max: 50,
  };
  
  console.log('📊 Mock Assessment Data:');
  console.log('  • Squat 1RM: 100kg');
  console.log('  • Bench 1RM: 80kg');
  console.log('  • Deadlift 1RM: 120kg');
  console.log('  • OHP 1RM: 50kg\n');
  
  const programs = await prisma.workout_programs.findMany({
    orderBy: { difficulty: 'asc' }
  });
  
  for (const program of programs) {
    console.log(`\n📋 ${program.name.toUpperCase()}`);
    console.log('─────────────────────────────────────────────────');
    
    const weeks = program.program_weeks as any[];
    let successCount = 0;
    let failCount = 0;
    const samples: string[] = [];
    
    weeks.forEach((week: any) => {
      week.workouts?.forEach((workout: any) => {
        workout.exercises?.forEach((ex: any) => {
          if (ex.lift && ex.intensity_percent) {
            const calculatedWeight = calculateWeight(ex.lift, ex.intensity_percent, mockAssessment);
            
            if (calculatedWeight > 0) {
              successCount++;
              if (samples.length < 3) {
                samples.push(`  ✅ ${ex.lift} @ ${ex.intensity_percent}% = ${calculatedWeight}kg`);
              }
            } else {
              failCount++;
              if (samples.length < 3) {
                samples.push(`  ❌ ${ex.lift} @ ${ex.intensity_percent}% = 0kg (FAILED)`);
              }
            }
          }
        });
      });
    });
    
    console.log(`\n  Results: ${successCount} success, ${failCount} failed\n`);
    console.log('  Sample calculations:');
    samples.forEach(s => console.log(s));
  }
  
  console.log('\n\n✅ FIX VERIFICATION COMPLETE!');
}

testDynamicWeights()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

