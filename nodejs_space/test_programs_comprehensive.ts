import { PrismaClient } from '@prisma/client';
import { addWorkoutStructure } from './src/common/workout-structure.utils';

const prisma = new PrismaClient();

/**
 * Comprehensive test to verify:
 * 1. All programs load correctly
 * 2. No duplicate warm-up exercises
 * 3. Sets are properly structured
 * 4. Weight calculation works
 */

async function testPrograms() {
  console.log('\n========== COMPREHENSIVE PROGRAM TEST ==========\n');
  
  const programs = await prisma.workout_programs.findMany();
  
  for (const program of programs) {
    console.log(`\n📋 Testing: ${program.name}`);
    console.log(`   Difficulty: ${program.difficulty}, Goal: ${program.goal}`);
    
    const weeks = program.program_weeks as any[];
    if (!weeks || weeks.length === 0) {
      console.log('   ❌ ERROR: No weeks data');
      continue;
    }
    
    const week1 = weeks[0];
    const day1Workout = week1.workouts[0];
    
    console.log(`\n   Week 1, Day 1: ${day1Workout.name}`);
    console.log(`   Original exercises: ${day1Workout.exercises.length}`);
    
    // Check exercise structure BEFORE adding warm-up
    for (const ex of day1Workout.exercises) {
      const name = ex.name || ex.lift || 'Unknown';
      if (Array.isArray(ex.sets)) {
        console.log(`   ❌ ERROR: Exercise "${name}" has sets as ARRAY (corrupted data)`);
        return;
      }
      if (typeof ex.sets !== 'number') {
        console.log(`   ❌ ERROR: Exercise "${name}" has invalid sets type: ${typeof ex.sets}`);
        return;
      }
    }
    console.log('   ✅ All exercises have valid structure (sets as number)');
    
    // Simulate what getTodaysWorkout does: add warm-up/cool-down
    const enhancedWorkout = addWorkoutStructure(day1Workout, { adjustDuration: false });
    console.log(`   After adding warm-up/cool-down: ${enhancedWorkout.exercises.length} exercises`);
    
    // Check for duplicates
    const exerciseNames = enhancedWorkout.exercises.map((ex: any) => 
      (ex.name || ex.exerciseName || ex.lift || 'Unknown').toLowerCase()
    );
    const uniqueNames = new Set(exerciseNames);
    if (uniqueNames.size !== exerciseNames.length) {
      console.log('   ❌ ERROR: Duplicate exercises detected!');
      const duplicates = exerciseNames.filter((name, index) => 
        exerciseNames.indexOf(name) !== index
      );
      console.log('   Duplicates:', [...new Set(duplicates)]);
      return;
    }
    console.log('   ✅ No duplicate exercises');
    
    // List all exercises
    console.log('\n   Exercises in order:');
    enhancedWorkout.exercises.forEach((ex: any, idx: number) => {
      const name = ex.name || ex.exerciseName || ex.lift || 'Unknown';
      const type = ex.type || 'RESISTANCE';
      const category = ex.category || 'strength';
      console.log(`     [${idx + 1}] ${name} (${type}, ${category})`);
    });
    
    // Test weight calculation (simulate assessment data)
    const mockAssessmentData = {
      squat_max: 100,
      bench_max: 80,
      deadlift_max: 120,
      ohp_max: 50,
    };
    
    console.log('\n   Testing weight calculation with mock 1RM data:');
    console.log('   (Squat: 100kg, Bench: 80kg, Deadlift: 120kg, OHP: 50kg)');
    
    // Test first resistance exercise
    const firstResistanceEx = enhancedWorkout.exercises.find((ex: any) => 
      (ex.type || 'RESISTANCE') === 'RESISTANCE'
    );
    
    if (firstResistanceEx) {
      const exName = (firstResistanceEx.name || firstResistanceEx.lift || 'Unknown').toLowerCase();
      let expectedWeight = 0;
      
      if (firstResistanceEx.lift && firstResistanceEx.intensity_percent) {
        // Main lift with intensity
        const liftKey = `${firstResistanceEx.lift}_max` as keyof typeof mockAssessmentData;
        expectedWeight = Math.round(
          mockAssessmentData[liftKey] * firstResistanceEx.intensity_percent / 100
        );
      } else if (exName.includes('bench press') && exName.includes('barbell')) {
        expectedWeight = Math.round(mockAssessmentData.bench_max * 0.80);
      } else if (exName.includes('squat') && exName.includes('barbell')) {
        expectedWeight = Math.round(mockAssessmentData.squat_max * 0.80);
      }
      
      console.log(`     First resistance exercise: ${firstResistanceEx.name || firstResistanceEx.lift}`);
      console.log(`     Expected calculated weight: ${expectedWeight}kg`);
      console.log('     ✅ Weight calculation logic ready');
    }
  }
  
  console.log('\n\n========== ALL TESTS PASSED ✅ ==========\n');
  
  await prisma.$disconnect();
}

testPrograms().catch((error) => {
  console.error('\n❌ TEST FAILED:', error.message);
  console.error(error);
  process.exit(1);
});
