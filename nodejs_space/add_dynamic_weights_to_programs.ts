import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Mapping of exercises that should have dynamic weights
const DYNAMIC_WEIGHT_EXERCISES: Record<string, { baseLift: string; multiplier: number }> = {
  // Primary lifts (already correct)
  'Barbell Squat': { baseLift: 'squat', multiplier: 1.0 },
  'Barbell Bench Press': { baseLift: 'bench', multiplier: 1.0 },
  'Deadlift': { baseLift: 'deadlift', multiplier: 1.0 },
  'Overhead Press': { baseLift: 'ohp', multiplier: 1.0 },
  
  // Secondary compounds (add these)
  'Front Squat': { baseLift: 'squat', multiplier: 0.85 },
  'Romanian Deadlift': { baseLift: 'deadlift', multiplier: 0.70 },
  'Barbell Row': { baseLift: 'deadlift', multiplier: 0.65 },
  'Incline Barbell Bench Press': { baseLift: 'bench', multiplier: 0.85 },
  'Incline Barbell Press': { baseLift: 'bench', multiplier: 0.85 },
  'Close Grip Bench Press': { baseLift: 'bench', multiplier: 0.90 },
  'Sumo Deadlift': { baseLift: 'deadlift', multiplier: 0.95 },
  'Pull Ups': { baseLift: 'deadlift', multiplier: 0.50 },
};

async function addDynamicWeights() {
  console.log('🔧 Adding dynamic weights to compound exercises in programs...\n');
  
  const programs = await prisma.workout_programs.findMany();
  
  for (const program of programs) {
    console.log(`Processing: ${program.name}`);
    const weeks = program.program_weeks as any[];
    let changesCount = 0;
    
    const updatedWeeks = weeks.map((week: any) => {
      const updatedWorkouts = week.workouts?.map((workout: any) => {
        const updatedExercises = workout.exercises?.map((exercise: any) => {
          const exerciseName = exercise.name || exercise.lift;
          
          // Check if this exercise should have dynamic weights
          if (exerciseName && DYNAMIC_WEIGHT_EXERCISES[exerciseName]) {
            const config = DYNAMIC_WEIGHT_EXERCISES[exerciseName];
            
            // If it doesn't have lift field yet, add it
            if (!exercise.lift && exercise.name) {
              changesCount++;
              
              // Calculate intensity percent based on original weight or use default
              const defaultIntensity = 
                program.difficulty === 'beginner' ? 70 :
                program.difficulty === 'intermediate' ? 65 :
                70;
              
              // Apply multiplier to intensity if it's a secondary lift
              const adjustedIntensity = Math.round(defaultIntensity * config.multiplier);
              
              return {
                lift: exerciseName,
                sets: exercise.sets,
                reps: exercise.reps,
                intensity_percent: adjustedIntensity,
                notes: exercise.notes,
              };
            }
          }
          
          return exercise;
        });
        
        return { ...workout, exercises: updatedExercises };
      });
      
      return { ...week, workouts: updatedWorkouts };
    });
    
    if (changesCount > 0) {
      await prisma.workout_programs.update({
        where: { id: program.id },
        data: { program_weeks: updatedWeeks }
      });
      console.log(`  ✅ Updated ${changesCount} exercises\n`);
    } else {
      console.log(`  ✓ No changes needed\n`);
    }
  }
  
  console.log('✅ Dynamic weights addition complete!');
}

addDynamicWeights()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

