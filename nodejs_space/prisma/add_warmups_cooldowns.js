const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Standard warm-up for all workouts (5-7 minutes)
const STANDARD_WARMUP = [
  {
    exerciseName: 'Treadmill',
    sets: [
      {
        weight: '5', // Duration in minutes (stored as 'weight' for cardio)
        reps: '0.5', // Distance in km (stored as 'reps' for cardio)
        speed: '6',
        resistance_or_incline: '1',
        notes: 'Light jog to warm up',
        setType: 'standard',
      },
    ],
  },
  {
    exerciseName: 'Arm Circles',
    sets: [
      {
        weight: '1', // Duration in minutes
        reps: '0', // Hold time (not applicable for dynamic stretches)
        notes: 'Forward and backward',
        setType: 'standard',
      },
    ],
  },
  {
    exerciseName: 'Leg Swings',
    sets: [
      {
        weight: '1', // Duration in minutes
        reps: '0', // Hold time
        notes: 'Front to back, side to side',
        setType: 'standard',
      },
    ],
  },
];

// Standard cool-down for all workouts (5-7 minutes)
const STANDARD_COOLDOWN = [
  {
    exerciseName: 'Hamstring Stretch',
    sets: [
      {
        weight: '0.5', // Duration in minutes
        reps: '30', // Hold time in seconds
        notes: 'Hold each side',
        setType: 'standard',
      },
    ],
  },
  {
    exerciseName: 'Quad Stretch',
    sets: [
      {
        weight: '0.5',
        reps: '30',
        notes: 'Hold each side',
        setType: 'standard',
      },
    ],
  },
  {
    exerciseName: 'Chest Stretch',
    sets: [
      {
        weight: '0.5',
        reps: '30',
        notes: 'Doorway or wall stretch',
        setType: 'standard',
      },
    ],
  },
  {
    exerciseName: 'Child\'s Pose',
    sets: [
      {
        weight: '1',
        reps: '60',
        notes: 'Deep breathing',
        setType: 'standard',
      },
    ],
  },
];

async function addWarmupsCooldowns() {
  console.log('Adding warm-ups and cool-downs to RepSetGo workouts...');
  
  // Update all RepSetGo workouts
  const repsetgoWorkouts = await prisma.repsetgo_workouts.findMany();
  
  for (const workout of repsetgoWorkouts) {
    const updatedExercises = [
      ...STANDARD_WARMUP,
      ...workout.exercises,
      ...STANDARD_COOLDOWN,
    ];
    
    await prisma.repsetgo_workouts.update({
      where: { id: workout.id },
      data: { exercises: updatedExercises },
    });
    console.log(`✓ Updated "${workout.name}" with warm-up and cool-down`);
  }
  
  console.log('\nAdding warm-ups and cool-downs to workout programs...');
  
  // Update all program workouts
  const programs = await prisma.workout_programs.findMany();
  
  for (const program of programs) {
    const programWeeks = Array.isArray(program.program_weeks) 
      ? program.program_weeks
      : JSON.parse(JSON.stringify(program.program_weeks));
    
    // Add warm-up and cool-down to each workout in each week
    const updatedWeeks = programWeeks.map((week) => ({
      ...week,
      workouts: week.workouts.map((workout) => {
        // Convert old exercise format to new format with warm-up/cool-down
        const mainExercises = workout.exercises.map((ex) => {
          // Handle old 'lift' field or new 'name' field
          const exerciseName =
            ex.lift === 'squat' ? 'Barbell Squat' :
            ex.lift === 'bench' ? 'Barbell Bench Press' :
            ex.lift === 'deadlift' ? 'Barbell Deadlift' :
            ex.lift === 'ohp' ? 'Overhead Press' :
            ex.name || ex.lift;
          
          // Create standard sets
          const sets = Array(ex.sets || 3).fill(null).map(() => ({
            weight: ex.weight?.toString() || '0',
            reps: ex.reps?.toString() || '0',
            notes: ex.notes || '',
            setType: 'standard',
          }));
          
          return {
            exerciseName,
            sets,
          };
        });
        
        return {
          ...workout,
          exercises: [
            ...STANDARD_WARMUP,
            ...mainExercises,
            ...STANDARD_COOLDOWN,
          ],
        };
      }),
    }));
    
    await prisma.workout_programs.update({
      where: { id: program.id },
      data: { program_weeks: updatedWeeks },
    });
    console.log(`✓ Updated program "${program.name}"`);
  }
  
  console.log('\n✅ All workouts and programs updated with warm-ups and cool-downs!');
}

addWarmupsCooldowns()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error('Error:', e);
    prisma.$disconnect();
    process.exit(1);
  });
