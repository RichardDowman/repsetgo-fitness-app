const { PrismaClient } = require('@prisma/client');

async function addMissingExercises() {
  const prisma = new PrismaClient();
  
  try {
    const missingExercises = [
      // Squat variations
      {
        name: 'Goblet Squat',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Quads',
        secondary_muscles: ['Glutes', 'Core'],
        equipment: 'Dumbbell',
        difficulty: 'BEGINNER',
        description: 'Hold a dumbbell or kettlebell at chest height and perform a squat'
      },
      {
        name: 'Sumo Squat',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Quads',
        secondary_muscles: ['Glutes', 'Adductors'],
        equipment: 'Barbell',
        difficulty: 'INTERMEDIATE',
        description: 'Wide stance squat variation targeting inner thighs and glutes'
      },
      // Deadlift variations
      {
        name: 'Sumo Deadlift',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Glutes',
        secondary_muscles: ['Hamstrings', 'Lower Back', 'Quads'],
        equipment: 'Barbell',
        difficulty: 'INTERMEDIATE',
        description: 'Wide stance deadlift variation with hands inside the legs'
      },
      {
        name: 'Trap Bar Deadlift',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Quads',
        secondary_muscles: ['Glutes', 'Hamstrings', 'Lower Back'],
        equipment: 'Trap Bar',
        difficulty: 'INTERMEDIATE',
        description: 'Deadlift performed with a hexagonal trap bar for more quad emphasis'
      },
      // Row variations
      {
        name: 'One Arm Dumbbell Row',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Lats',
        secondary_muscles: ['Rhomboids', 'Traps', 'Biceps'],
        equipment: 'Dumbbell',
        difficulty: 'BEGINNER',
        description: 'Unilateral rowing movement with dumbbell, knee on bench'
      },
      {
        name: 'Bent Over Dumbbell Row',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Lats',
        secondary_muscles: ['Rhomboids', 'Traps', 'Biceps'],
        equipment: 'Dumbbells',
        difficulty: 'INTERMEDIATE',
        description: 'Row both dumbbells simultaneously in a bent-over position'
      },
      // Pull-up variations
      {
        name: 'Wide Grip Pull Ups',
        type: 'RESISTANCE',
        category: 'BODYWEIGHT',
        primary_muscle: 'Lats',
        secondary_muscles: ['Traps', 'Biceps', 'Rear Delts'],
        equipment: 'Pull-up Bar',
        difficulty: 'INTERMEDIATE',
        description: 'Pull-ups with hands wider than shoulder width for lat emphasis'
      },
      {
        name: 'Neutral Grip Pull Ups',
        type: 'RESISTANCE',
        category: 'BODYWEIGHT',
        primary_muscle: 'Lats',
        secondary_muscles: ['Biceps', 'Traps'],
        equipment: 'Pull-up Bar',
        difficulty: 'INTERMEDIATE',
        description: 'Pull-ups with palms facing each other, easier on shoulders'
      },
      // Additional compound movements
      {
        name: 'Hack Squat',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Quads',
        secondary_muscles: ['Glutes', 'Hamstrings'],
        equipment: 'Hack Squat Machine',
        difficulty: 'INTERMEDIATE',
        description: 'Machine squat variation with back support'
      },
      {
        name: 'Chest Supported Row',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Lats',
        secondary_muscles: ['Rhomboids', 'Traps', 'Biceps'],
        equipment: 'Machine',
        difficulty: 'BEGINNER',
        description: 'Row variation with chest support to isolate back muscles'
      },
      {
        name: 'Hip Thrust',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Glutes',
        secondary_muscles: ['Hamstrings', 'Core'],
        equipment: 'Barbell',
        difficulty: 'INTERMEDIATE',
        description: 'Hip extension movement with shoulders elevated on bench'
      },
      {
        name: 'Skull Crushers',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Triceps',
        secondary_muscles: [],
        equipment: 'Barbell',
        difficulty: 'INTERMEDIATE',
        description: 'Lying tricep extension, bar lowered to forehead'
      },
      {
        name: 'Cable Lateral Raises',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Shoulders',
        secondary_muscles: [],
        equipment: 'Cable',
        difficulty: 'INTERMEDIATE',
        description: 'Lateral raise using cable for constant tension'
      },
      {
        name: 'Concentration Curl',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Biceps',
        secondary_muscles: [],
        equipment: 'Dumbbell',
        difficulty: 'BEGINNER',
        description: 'Isolated bicep curl performed seated with elbow braced on thigh'
      },
      {
        name: 'Good Mornings',
        type: 'RESISTANCE',
        category: 'STRENGTH',
        primary_muscle: 'Hamstrings',
        secondary_muscles: ['Glutes', 'Lower Back'],
        equipment: 'Barbell',
        difficulty: 'ADVANCED',
        description: 'Hip hinge movement with barbell on back, emphasizes posterior chain'
      }
    ];

    console.log(`Adding ${missingExercises.length} missing exercises...\n`);

    for (const exercise of missingExercises) {
      const existing = await prisma.exercise_library.findFirst({
        where: { name: exercise.name }
      });

      if (existing) {
        console.log(`✓ ${exercise.name} already exists`);
      } else {
        await prisma.exercise_library.create({
          data: exercise
        });
        console.log(`+ Added: ${exercise.name}`);
      }
    }

    // Get final count
    const totalResistance = await prisma.exercise_library.count({
      where: { type: 'RESISTANCE' }
    });

    console.log(`\n✓ Complete! Total resistance exercises: ${totalResistance}`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

addMissingExercises();
