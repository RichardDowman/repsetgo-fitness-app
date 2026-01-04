import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPrograms() {
  console.log('📅 Seeding 6-Week Progressive Programs...');

  const programs = [
    // ==================== BEGINNER STRENGTH BUILDER ====================
    {
      name: 'Beginner Strength Builder',
      description: 'Perfect for those new to strength training. Build a solid foundation with progressive loading across 6 weeks.',
      duration_weeks: 6,
      difficulty: 'beginner',
      goal: 'strength',
      workouts_per_week: 3,
      program_weeks: [
        // Week 1-2: Build Foundation (70% of max)
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 70, notes: 'Focus on form' },
                { lift: 'Barbell Bench Press', sets: 3, reps: 8, intensity_percent: 70, notes: 'Control the descent' },
                { name: 'Barbell Row', sets: 3, reps: 10, weight: 0, notes: 'Squeeze at top' },
                { name: 'Plank', sets: 3, reps: 30, weight: 0, notes: '30-45 seconds' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 3, reps: 6, intensity_percent: 70, notes: 'Keep back straight' },
                { lift: 'Overhead Press', sets: 3, reps: 8, intensity_percent: 70, notes: 'Full lockout' },
                { name: 'Goblet Squat', sets: 3, reps: 12, weight: 0, notes: 'Deep as comfortable' },
                { name: 'Face Pulls', sets: 3, reps: 15, weight: 0, notes: 'Shoulder health' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 70, notes: 'Same as Day 1' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: 10, weight: 0, notes: 'Alternative angle' },
                { name: 'Lat Pulldown', sets: 3, reps: 10, weight: 0, notes: 'Wide grip' },
                { name: 'Leg Curl', sets: 3, reps: 12, weight: 0, notes: 'Hamstrings' },
              ],
            },
          ],
        },
        {
          week: 2,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 72, notes: 'Slight increase' },
                { lift: 'Barbell Bench Press', sets: 3, reps: 8, intensity_percent: 72, notes: 'Maintain control' },
                { name: 'Barbell Row', sets: 3, reps: 10, weight: 0, notes: 'Increase weight if easy' },
                { name: 'Plank', sets: 3, reps: 40, weight: 0, notes: '40-50 seconds' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 3, reps: 6, intensity_percent: 72, notes: 'Slight increase' },
                { lift: 'Overhead Press', sets: 3, reps: 8, intensity_percent: 72, notes: 'Maintain form' },
                { name: 'Goblet Squat', sets: 3, reps: 12, weight: 0, notes: 'Increase weight' },
                { name: 'Face Pulls', sets: 3, reps: 15, weight: 0, notes: 'Higher resistance' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 72, notes: 'Building confidence' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: 10, weight: 0, notes: 'Heavier DBs' },
                { name: 'Lat Pulldown', sets: 3, reps: 10, weight: 0, notes: 'Increase resistance' },
                { name: 'Leg Curl', sets: 3, reps: 12, weight: 0, notes: 'More weight' },
              ],
            },
          ],
        },
        // Week 3-4: Add Volume (75% of max)
        {
          week: 3,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 75, notes: 'More sets, higher intensity' },
                { lift: 'Barbell Bench Press', sets: 4, reps: 6, intensity_percent: 75, notes: 'Building strength' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'More sets' },
                { name: 'Plank', sets: 3, reps: 50, weight: 0, notes: '50-60 seconds' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 5, intensity_percent: 75, notes: 'Heavy but controlled' },
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 75, notes: 'More sets' },
                { name: 'Goblet Squat', sets: 4, reps: 10, weight: 0, notes: 'Volume week' },
                { name: 'Face Pulls', sets: 4, reps: 15, weight: 0, notes: 'Extra set' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 75, notes: 'Same as Day 1' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 8, weight: 0, notes: 'More sets' },
                { name: 'Lat Pulldown', sets: 4, reps: 8, weight: 0, notes: 'Heavier weight' },
                { name: 'Leg Curl', sets: 4, reps: 10, weight: 0, notes: 'More volume' },
              ],
            },
          ],
        },
        {
          week: 4,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 77, notes: 'Progressive overload' },
                { lift: 'Barbell Bench Press', sets: 4, reps: 6, intensity_percent: 77, notes: 'Getting stronger!' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'Increase weight' },
                { name: 'Plank', sets: 3, reps: 60, weight: 0, notes: '60+ seconds' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 5, intensity_percent: 77, notes: 'Strong pulls' },
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 77, notes: 'Overhead power' },
                { name: 'Goblet Squat', sets: 4, reps: 10, weight: 0, notes: 'Heavier' },
                { name: 'Face Pulls', sets: 4, reps: 15, weight: 0, notes: 'Maintain health' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 77, notes: 'Consistency' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 8, weight: 0, notes: 'Heavier DBs' },
                { name: 'Lat Pulldown', sets: 4, reps: 8, weight: 0, notes: 'Almost BW' },
                { name: 'Leg Curl', sets: 4, reps: 10, weight: 0, notes: 'Balanced legs' },
              ],
            },
          ],
        },
        // Week 5-6: Peak Strength (80% of max)
        {
          week: 5,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 80, notes: 'Peak week!' },
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 80, notes: 'Heavy but safe' },
                { name: 'Barbell Row', sets: 4, reps: 6, weight: 0, notes: 'Heavy rows' },
                { name: 'Plank', sets: 3, reps: 60, weight: 0, notes: 'Hold strong' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 4, intensity_percent: 80, notes: 'Heavy deadlifts' },
                { lift: 'Overhead Press', sets: 5, reps: 5, intensity_percent: 80, notes: 'Strict form' },
                { name: 'Goblet Squat', sets: 3, reps: 10, weight: 0, notes: 'Lighter accessory' },
                { name: 'Face Pulls', sets: 3, reps: 15, weight: 0, notes: 'Recovery work' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 80, notes: 'Second heavy squat' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 6, weight: 0, notes: 'Heavy DBs' },
                { name: 'Lat Pulldown', sets: 4, reps: 6, weight: 0, notes: 'Near max' },
                { name: 'Leg Curl', sets: 3, reps: 10, weight: 0, notes: 'Keep hamstrings fresh' },
              ],
            },
          ],
        },
        {
          week: 6,
          workouts: [
            {
              day: 1,
              name: 'Full Body A - Final Test',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 82, notes: 'Final push!' },
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 82, notes: 'New PR territory' },
                { name: 'Barbell Row', sets: 4, reps: 6, weight: 0, notes: 'Finish strong' },
                { name: 'Plank', sets: 3, reps: 60, weight: 0, notes: 'Core solid' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B - Final Test',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 3, intensity_percent: 82, notes: 'Heavy triple!' },
                { lift: 'Overhead Press', sets: 5, reps: 5, intensity_percent: 82, notes: 'Strong finish' },
                { name: 'Goblet Squat', sets: 3, reps: 10, weight: 0, notes: 'Final reps' },
                { name: 'Face Pulls', sets: 3, reps: 15, weight: 0, notes: 'Stay healthy' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C - Celebration',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 5, intensity_percent: 80, notes: 'Deload slightly' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: 8, weight: 0, notes: 'Feel the strength' },
                { name: 'Lat Pulldown', sets: 3, reps: 8, weight: 0, notes: 'Pump' },
                { name: 'Leg Curl', sets: 3, reps: 12, weight: 0, notes: 'You did it!' },
              ],
            },
          ],
        },
      ],
    },

    // ==================== HYPERTROPHY PROGRAM ====================
    {
      name: 'Hypertrophy Builder',
      description: 'Build serious muscle with progressive volume and intensity techniques. Perfect for intermediate lifters.',
      duration_weeks: 6,
      difficulty: 'intermediate',
      goal: 'muscle_gain',
      workouts_per_week: 4,
      program_weeks: [
        // Week 1-2: Volume Foundation (65-70%)
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 4, reps: 10, intensity_percent: 65, notes: 'Controlled reps' },
                { name: 'Incline Dumbbell Press', sets: 4, reps: 12, weight: 0, notes: 'Upper chest' },
                { lift: 'Overhead Press', sets: 3, reps: 10, intensity_percent: 65, notes: 'Strict form' },
                { name: 'Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Side delts' },
                { name: 'Tricep Pushdown', sets: 4, reps: 15, weight: 0, notes: 'Squeeze' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 8, intensity_percent: 65, notes: 'Build back' },
                { name: 'Barbell Row', sets: 4, reps: 10, weight: 0, notes: 'Thickness' },
                { name: 'Lat Pulldown', sets: 4, reps: 12, weight: 0, notes: 'Width' },
                { name: 'Face Pulls', sets: 4, reps: 15, weight: 0, notes: 'Rear delts' },
                { name: 'Barbell Curl', sets: 4, reps: 12, weight: 0, notes: 'Bicep peak' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 10, intensity_percent: 65, notes: 'Quad focus' },
                { name: 'Leg Press', sets: 4, reps: 15, weight: 0, notes: 'High reps' },
                { name: 'Romanian Deadlift', sets: 4, reps: 10, weight: 0, notes: 'Hamstrings' },
                { name: 'Leg Curl', sets: 4, reps: 12, weight: 0, notes: 'Hamstring isolation' },
                { name: 'Calf Raises', sets: 5, reps: 20, weight: 0, notes: 'Calves' },
              ],
            },
            {
              day: 4,
              name: 'Upper Power',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 4, reps: 8, intensity_percent: 70, notes: 'Heavier than Day 1' },
                { name: 'Cable Flyes', sets: 4, reps: 15, weight: 0, notes: 'Chest stretch' },
                { name: 'Dumbbell Row', sets: 4, reps: 10, weight: 0, notes: 'Each arm' },
                { name: 'Overhead Tricep Extension', sets: 4, reps: 12, weight: 0, notes: 'Long head' },
                { name: 'Hammer Curl', sets: 4, reps: 12, weight: 0, notes: 'Brachialis' },
              ],
            },
          ],
        },
        // ... (Continue for weeks 2-6 with progressive loading)
        // For brevity, showing week 6 peak:
        {
          week: 6,
          workouts: [
            {
              day: 1,
              name: 'Push Day - Peak Week',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 4, reps: 8, intensity_percent: 75, notes: 'Heavy sets' },
                { name: 'Incline Dumbbell Press', sets: 4, reps: 10, weight: 0, notes: 'Upper chest pump' },
                { lift: 'Overhead Press', sets: 3, reps: 8, intensity_percent: 75, notes: 'Strong shoulders' },
                { name: 'Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Side delts' },
                { name: 'Tricep Pushdown', sets: 4, reps: 12, weight: 0, notes: 'To failure' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day - Peak Week',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 6, intensity_percent: 75, notes: 'Power' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'Heavy' },
                { name: 'Lat Pulldown', sets: 4, reps: 10, weight: 0, notes: 'Near bodyweight' },
                { name: 'Face Pulls', sets: 4, reps: 15, weight: 0, notes: 'Shoulders healthy' },
                { name: 'Barbell Curl', sets: 4, reps: 10, weight: 0, notes: 'Strength' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day - Peak Week',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 6, intensity_percent: 78, notes: 'Heavy squats' },
                { name: 'Leg Press', sets: 4, reps: 12, weight: 0, notes: 'Volume' },
                { name: 'Romanian Deadlift', sets: 4, reps: 8, weight: 0, notes: 'Hamstring strength' },
                { name: 'Leg Curl', sets: 4, reps: 10, weight: 0, notes: 'Isolation' },
                { name: 'Calf Raises', sets: 5, reps: 20, weight: 0, notes: 'Pump' },
              ],
            },
            {
              day: 4,
              name: 'Upper Power - Final',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 80, notes: 'Test strength' },
                { name: 'Cable Flyes', sets: 4, reps: 15, weight: 0, notes: 'Finish chest' },
                { name: 'Dumbbell Row', sets: 4, reps: 8, weight: 0, notes: 'Heavy rows' },
                { name: 'Overhead Tricep Extension', sets: 4, reps: 12, weight: 0, notes: 'Tricep pump' },
                { name: 'Hammer Curl', sets: 4, reps: 10, weight: 0, notes: 'Arm finish' },
              ],
            },
          ],
        },
      ],
    },

    // ==================== POWERLIFTING PROTOCOL ====================
    {
      name: 'Powerlifting Protocol',
      description: 'Peak your big 3 lifts with a 6-week peaking program. For advanced lifters preparing for a meet or PR attempt.',
      duration_weeks: 6,
      difficulty: 'advanced',
      goal: 'strength',
      workouts_per_week: 4,
      program_weeks: [
        // Week 1: Build Phase (75%)
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 75, notes: 'Competition stance' },
                { name: 'Barbell Squat', sets: 3, reps: 3, weight: 0, notes: '2 second pause at bottom' },
                { name: 'Leg Press', sets: 3, reps: 12, weight: 0, notes: 'Accessory volume' },
                { name: 'Ab Wheel Rollout', sets: 4, reps: 15, weight: 0, notes: 'Core strength' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 75, notes: 'Competition grip' },
                { name: 'Barbell Bench Press', sets: 3, reps: 5, weight: 0, notes: '1 inch off chest pause' },
                { name: 'Incline Barbell Bench Press', sets: 4, reps: 8, weight: 0, notes: 'Upper chest' },
                { name: 'Dips', sets: 4, reps: 10, weight: 0, notes: 'Close grip bench or dips' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 5, intensity_percent: 75, notes: 'Competition style' },
                { name: 'Deadlift', sets: 3, reps: 5, weight: 0, notes: '1-2 inch deficit' },
                { name: 'Romanian Deadlift', sets: 4, reps: 8, weight: 0, notes: 'Hamstring strength' },
                { name: 'Seated Cable Row', sets: 4, reps: 10, weight: 0, notes: 'Rows for thickness' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { name: 'Front Squat', sets: 4, reps: 6, weight: 0, notes: 'Quad emphasis' },
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 75, notes: 'Overhead strength' },
                { name: 'T-Bar Row', sets: 4, reps: 10, weight: 0, notes: 'Back thickness' },
                { name: 'Barbell Curl', sets: 3, reps: 12, weight: 0, notes: 'Arm pump' },
              ],
            },
          ],
        },
        // ... (Continue progression)
        // Week 6: Peaking (90%+)
        {
          week: 6,
          workouts: [
            {
              day: 1,
              name: 'Squat Peak',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 2, intensity_percent: 90, notes: 'Heavy doubles' },
                { lift: 'Barbell Squat', sets: 1, reps: 1, intensity_percent: 95, notes: 'Opener weight' },
                { name: 'Barbell Squat', sets: 2, reps: 5, weight: 0, notes: '50% for speed' },
              ],
            },
            {
              day: 2,
              name: 'Bench Peak',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 3, reps: 2, intensity_percent: 90, notes: 'Heavy doubles' },
                { lift: 'Barbell Bench Press', sets: 1, reps: 1, intensity_percent: 95, notes: 'Opener weight' },
                { name: 'Barbell Bench Press', sets: 2, reps: 5, weight: 0, notes: '50% for speed' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Peak',
              exercises: [
                { lift: 'Deadlift', sets: 3, reps: 2, intensity_percent: 90, notes: 'Heavy doubles' },
                { lift: 'Deadlift', sets: 1, reps: 1, intensity_percent: 95, notes: 'Opener weight' },
                { name: 'Deadlift', sets: 2, reps: 3, weight: 0, notes: '50% for speed' },
              ],
            },
            {
              day: 4,
              name: 'Deload & Prep',
              exercises: [
                { name: 'Treadmill Walking', sets: 2, reps: 10, weight: 0, notes: 'Blood flow only' },
                { name: 'Hip Circles', sets: 3, reps: 10, weight: 0, notes: 'Prep for meet/test' },
              ],
            },
          ],
        },
      ],
    },
  ];

  for (const program of programs) {
    try {
      const existing = await prisma.workout_programs.findFirst({
        where: { name: program.name },
      });

      if (existing) {
        console.log(`⏭️  Skipping existing program: ${program.name}`);
        continue;
      }

      await prisma.workout_programs.create({
        data: {
          name: program.name,
          description: program.description,
          duration_weeks: program.duration_weeks,
          difficulty: program.difficulty,
          goal: program.goal,
          workouts_per_week: program.workouts_per_week,
          program_weeks: program.program_weeks as any,
        },
      });

      console.log(`✅ Created program: ${program.name}`);
    } catch (error) {
      console.error(`❌ Failed to create ${program.name}:`, error);
    }
  }

  console.log('✅ Program seeding complete!');
}

seedPrograms()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
