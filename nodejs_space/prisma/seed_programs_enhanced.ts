import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedEnhancedPrograms() {
  console.log('📅 Seeding Enhanced 6-Week Progressive Programs with Expanded Exercise Library...');

  const programs = [
    // ==================== BEGINNER STRENGTH BUILDER ====================
    {
      name: 'Beginner Strength Builder',
      description: 'Perfect for those new to strength training. Build a solid foundation with progressive loading and exercise variety across 6 weeks.',
      duration_weeks: 6,
      difficulty: 'beginner',
      goal: 'strength',
      workouts_per_week: 3,
      program_weeks: [
        // Week 1
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 70, notes: 'Focus on form' },
                { lift: 'Barbell Bench Press', sets: 3, reps: 8, intensity_percent: 70, notes: 'Control the descent' },
                { name: 'Dumbbell Row', sets: 3, reps: 10, weight: 0, notes: 'Single arm rows' },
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
                { name: 'Inverted Rows', sets: 3, reps: 8, weight: 0, notes: 'Bodyweight pull' },
                { name: 'Bird Dogs', sets: 3, reps: 10, weight: 0, notes: 'Core stability' },
              ],
            },
          ],
        },
        // Week 2
        {
          week: 2,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 72, notes: 'Slight increase' },
                { lift: 'Barbell Bench Press', sets: 3, reps: 8, intensity_percent: 72, notes: 'Maintain control' },
                { name: 'Seated Cable Row', sets: 3, reps: 10, weight: 0, notes: 'Squeeze shoulder blades' },
                { name: 'Dead Bugs', sets: 3, reps: 12, weight: 0, notes: 'Alternating sides' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 3, reps: 6, intensity_percent: 72, notes: 'Slight increase' },
                { lift: 'Overhead Press', sets: 3, reps: 8, intensity_percent: 72, notes: 'Maintain form' },
                { name: 'Bulgarian Split Squat', sets: 3, reps: 10, weight: 0, notes: 'Each leg' },
                { name: 'Band Pull-Aparts', sets: 3, reps: 20, weight: 0, notes: 'Rear delts' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 8, intensity_percent: 72, notes: 'Building confidence' },
                { name: 'Incline Dumbbell Press', sets: 3, reps: 10, weight: 0, notes: 'Upper chest' },
                { name: 'Lat Pulldown', sets: 3, reps: 10, weight: 0, notes: 'Wide grip' },
                { name: 'Pallof Press', sets: 3, reps: 12, weight: 0, notes: 'Anti-rotation' },
              ],
            },
          ],
        },
        // Week 3
        {
          week: 3,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 75, notes: 'More sets, higher intensity' },
                { lift: 'Barbell Bench Press', sets: 4, reps: 6, intensity_percent: 75, notes: 'Building strength' },
                { name: 'T-Bar Row', sets: 4, reps: 8, weight: 0, notes: 'Thick back' },
                { name: 'Hanging Knee Raises', sets: 3, reps: 10, weight: 0, notes: 'Lower abs' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 5, intensity_percent: 75, notes: 'Heavy pulls' },
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 75, notes: 'Press power' },
                { name: 'Walking Lunges', sets: 3, reps: 12, weight: 0, notes: 'Each leg' },
                { name: 'Lateral Raises', sets: 3, reps: 15, weight: 0, notes: 'Side delts' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 75, notes: 'Consistent load' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 8, weight: 0, notes: 'Heavier DBs' },
                { name: 'Pull Ups', sets: 3, reps: 6, weight: 0, notes: 'Or assisted' },
                { name: 'Russian Twists', sets: 3, reps: 20, weight: 0, notes: 'Obliques' },
              ],
            },
          ],
        },
        // Week 4
        {
          week: 4,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 77, notes: 'Keep building' },
                { lift: 'Barbell Bench Press', sets: 4, reps: 6, intensity_percent: 77, notes: 'Stay strong' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'Power rows' },
                { name: 'Cable Crunches', sets: 3, reps: 15, weight: 0, notes: 'Weighted abs' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 5, intensity_percent: 77, notes: 'Heavy and steady' },
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 77, notes: 'Overhead power' },
                { name: 'Leg Press', sets: 3, reps: 12, weight: 0, notes: 'Quad focus' },
                { name: 'Dumbbell Shrugs', sets: 3, reps: 15, weight: 0, notes: 'Trap work' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 6, intensity_percent: 77, notes: 'Maintain form' },
                { name: 'Incline Barbell Press', sets: 4, reps: 8, weight: 0, notes: 'Upper chest focus' },
                { name: 'Wide Grip Pulldown', sets: 3, reps: 10, weight: 0, notes: 'Lat width' },
                { name: 'Side Plank', sets: 3, reps: 30, weight: 0, notes: 'Each side' },
              ],
            },
          ],
        },
        // Week 5
        {
          week: 5,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 80, notes: 'Peak intensity' },
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 80, notes: 'Heavy presses' },
                { name: 'Pendlay Row', sets: 4, reps: 6, weight: 0, notes: 'Explosive rows' },
                { name: 'Leg Raises', sets: 3, reps: 12, weight: 0, notes: 'Strict form' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 3, intensity_percent: 80, notes: 'Max effort' },
                { lift: 'Overhead Press', sets: 5, reps: 5, intensity_percent: 80, notes: 'Press heavy' },
                { name: 'Front Squat', sets: 3, reps: 8, weight: 0, notes: 'Quad dominant' },
                { name: 'Face Pulls', sets: 4, reps: 15, weight: 0, notes: 'Shoulder health' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 80, notes: 'Stay tight' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 6, weight: 0, notes: 'Heavy dumbbells' },
                { name: 'Chin Ups', sets: 3, reps: 5, weight: 0, notes: 'Add weight if possible' },
                { name: 'Ab Wheel Rollout', sets: 3, reps: 8, weight: 0, notes: 'Core strength' },
              ],
            },
          ],
        },
        // Week 6
        {
          week: 6,
          workouts: [
            {
              day: 1,
              name: 'Full Body A',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 82, notes: 'Program peak' },
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 82, notes: 'Final push' },
                { name: 'Single Arm Cable Row', sets: 4, reps: 8, weight: 0, notes: 'Each arm' },
                { name: 'Hollow Body Holds', sets: 3, reps: 30, weight: 0, notes: 'Advanced core' },
              ],
            },
            {
              day: 2,
              name: 'Full Body B',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 3, intensity_percent: 82, notes: 'Heaviest week' },
                { lift: 'Overhead Press', sets: 5, reps: 5, intensity_percent: 82, notes: 'Max strength' },
                { name: 'Romanian Deadlift', sets: 3, reps: 8, weight: 0, notes: 'Hamstring work' },
                { name: 'Y-Raises', sets: 3, reps: 12, weight: 0, notes: 'Shoulder stability' },
              ],
            },
            {
              day: 3,
              name: 'Full Body C',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 82, notes: 'Finish strong' },
                { name: 'Close Grip Bench Press', sets: 4, reps: 6, weight: 0, notes: 'Tricep emphasis' },
                { name: 'Pull Ups', sets: 3, reps: 8, weight: 0, notes: 'Weighted if possible' },
                { name: 'Copenhagen Plank', sets: 3, reps: 20, weight: 0, notes: 'Each side' },
              ],
            },
          ],
        },
      ],
    },

    // ==================== HYPERTROPHY BUILDER ====================
    {
      name: 'Hypertrophy Builder',
      description: 'Maximize muscle growth with high volume and variety. 4 workouts per week targeting all muscle groups with optimal hypertrophy rep ranges.',
      duration_weeks: 6,
      difficulty: 'intermediate',
      goal: 'hypertrophy',
      workouts_per_week: 4,
      program_weeks: [
        // Week 1
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 4, reps: 10, intensity_percent: 65, notes: 'Chest focus' },
                { name: 'Incline Dumbbell Press', sets: 3, reps: 12, weight: 0, notes: 'Upper chest' },
                { name: 'Cable Flyes', sets: 3, reps: 15, weight: 0, notes: 'Stretch and squeeze' },
                { lift: 'Overhead Press', sets: 3, reps: 10, intensity_percent: 65, notes: 'Shoulder mass' },
                { name: 'Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Side delts' },
                { name: 'Rope Tricep Pushdown', sets: 3, reps: 12, weight: 0, notes: 'Tricep pump' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 8, intensity_percent: 65, notes: 'Back thickness' },
                { name: 'Wide Grip Pulldown', sets: 4, reps: 12, weight: 0, notes: 'Lat width' },
                { name: 'Seated Cable Row', sets: 3, reps: 12, weight: 0, notes: 'Mid back' },
                { name: 'Face Pulls', sets: 4, reps: 15, weight: 0, notes: 'Rear delts' },
                { name: 'Barbell Curl', sets: 3, reps: 12, weight: 0, notes: 'Bicep mass' },
                { name: 'Hammer Curl', sets: 3, reps: 15, weight: 0, notes: 'Brachialis' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 12, intensity_percent: 65, notes: 'Quad growth' },
                { name: 'Leg Press', sets: 3, reps: 15, weight: 0, notes: 'High volume' },
                { name: 'Romanian Deadlift', sets: 4, reps: 12, weight: 0, notes: 'Hamstrings' },
                { name: 'Leg Curl', sets: 3, reps: 15, weight: 0, notes: 'Isolation' },
                { name: 'Calf Raises', sets: 4, reps: 20, weight: 0, notes: 'Calves' },
              ],
            },
            {
              day: 4,
              name: 'Upper Body',
              exercises: [
                { name: 'Dumbbell Bench Press', sets: 4, reps: 10, weight: 0, notes: 'Full ROM' },
                { name: 'Incline Cable Flyes', sets: 3, reps: 12, weight: 0, notes: 'Constant tension' },
                { name: 'T-Bar Row', sets: 4, reps: 10, weight: 0, notes: 'Thick back' },
                { name: 'Dumbbell Shoulder Press', sets: 3, reps: 12, weight: 0, notes: 'Delts' },
                { name: 'Incline Dumbbell Curl', sets: 3, reps: 12, weight: 0, notes: 'Stretched biceps' },
                { name: 'Overhead Tricep Extension', sets: 3, reps: 12, weight: 0, notes: 'Long head' },
              ],
            },
          ],
        },
        // Week 2
        {
          week: 2,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 4, reps: 10, intensity_percent: 67, notes: 'Slight increase' },
                { name: 'Decline Dumbbell Press', sets: 3, reps: 12, weight: 0, notes: 'Lower chest' },
                { name: 'Pec Deck Machine', sets: 3, reps: 15, weight: 0, notes: 'Chest isolation' },
                { lift: 'Overhead Press', sets: 3, reps: 10, intensity_percent: 67, notes: 'More weight' },
                { name: 'Cable Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Constant tension' },
                { name: 'JM Press', sets: 3, reps: 10, weight: 0, notes: 'Tricep mass' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 8, intensity_percent: 67, notes: 'Building power' },
                { name: 'Pull Ups', sets: 4, reps: 10, weight: 0, notes: 'Weighted if possible' },
                { name: 'Barbell Row', sets: 3, reps: 10, weight: 0, notes: 'Power rows' },
                { name: 'Reverse Flyes', sets: 4, reps: 15, weight: 0, notes: 'Rear delts' },
                { name: 'Barbell Curl', sets: 3, reps: 12, weight: 0, notes: 'Peak contraction' },
                { name: 'Spider Curl', sets: 3, reps: 15, weight: 0, notes: 'Bicep pump' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 12, intensity_percent: 67, notes: 'Progressive overload' },
                { name: 'Hack Squat', sets: 3, reps: 15, weight: 0, notes: 'Quad focus' },
                { name: 'Single Leg RDL', sets: 3, reps: 12, weight: 0, notes: 'Each leg' },
                { name: 'Nordic Curls', sets: 3, reps: 8, weight: 0, notes: 'Advanced hamstrings' },
                { name: 'Calf Raises', sets: 4, reps: 20, weight: 0, notes: 'Soleus' },
              ],
            },
            {
              day: 4,
              name: 'Upper Body',
              exercises: [
                { name: 'Incline Barbell Press', sets: 4, reps: 10, weight: 0, notes: 'Upper chest' },
                { name: 'Decline Cable Flyes', sets: 3, reps: 12, weight: 0, notes: 'Lower chest' },
                { name: 'Meadows Row', sets: 4, reps: 10, weight: 0, notes: 'Single arm' },
                { name: 'Arnold Press', sets: 3, reps: 12, weight: 0, notes: 'Full delt rotation' },
                { name: 'Concentration Curl', sets: 3, reps: 12, weight: 0, notes: 'Peak contraction' },
                { name: 'Skull Crushers', sets: 3, reps: 12, weight: 0, notes: 'Elbow extension' },
              ],
            },
          ],
        },
        // Week 3
        {
          week: 3,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 4, reps: 8, intensity_percent: 70, notes: 'Heavier weight' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 10, weight: 0, notes: 'More volume' },
                { name: 'Incline Cable Flyes', sets: 3, reps: 15, weight: 0, notes: 'Pump work' },
                { lift: 'Overhead Press', sets: 4, reps: 8, intensity_percent: 70, notes: 'Strength building' },
                { name: 'Front Raises', sets: 4, reps: 12, weight: 0, notes: 'Front delts' },
                { name: 'Close Grip Bench Press', sets: 3, reps: 10, weight: 0, notes: 'Tricep power' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 4, reps: 6, intensity_percent: 70, notes: 'Heavy pulls' },
                { name: 'Close Grip Pulldown', sets: 4, reps: 12, weight: 0, notes: 'Lower lats' },
                { name: 'T-Bar Row', sets: 4, reps: 8, weight: 0, notes: 'Back thickness' },
                { name: 'Lu Raises', sets: 3, reps: 12, weight: 0, notes: 'Advanced shoulder' },
                { name: 'Preacher Curl', sets: 3, reps: 12, weight: 0, notes: 'Bicep isolation' },
                { name: 'Dumbbell Curl', sets: 3, reps: 15, weight: 0, notes: 'Full range' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 4, reps: 10, intensity_percent: 70, notes: 'More intensity' },
                { name: 'Bulgarian Split Squat', sets: 3, reps: 12, weight: 0, notes: 'Each leg' },
                { name: 'Leg Curl', sets: 4, reps: 12, weight: 0, notes: 'Hamstring growth' },
                { name: 'Leg Extension', sets: 4, reps: 15, weight: 0, notes: 'Quad isolation' },
                { name: 'Standing Calf Raises', sets: 5, reps: 15, weight: 0, notes: 'Gastrocnemius' },
              ],
            },
            {
              day: 4,
              name: 'Upper Body',
              exercises: [
                { name: 'Smith Machine Bench Press', sets: 4, reps: 10, weight: 0, notes: 'Stable press' },
                { name: 'Cable Flyes', sets: 3, reps: 15, weight: 0, notes: 'Constant tension' },
                { name: 'Pendlay Row', sets: 4, reps: 8, weight: 0, notes: 'Explosive' },
                { name: 'Push Press', sets: 3, reps: 8, weight: 0, notes: 'Power shoulders' },
                { name: 'Barbell Curl', sets: 4, reps: 10, weight: 0, notes: 'Heavy curls' },
                { name: 'Dips', sets: 3, reps: 12, weight: 0, notes: 'Bodyweight or weighted' },
              ],
            },
          ],
        },
        // Week 4
        {
          week: 4,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 8, intensity_percent: 72, notes: 'Progressive load' },
                { name: 'Incline Dumbbell Press', sets: 4, reps: 10, weight: 0, notes: 'Upper chest' },
                { name: 'Dumbbell Flyes', sets: 3, reps: 12, weight: 0, notes: 'Deep stretch' },
                { lift: 'Overhead Press', sets: 4, reps: 8, intensity_percent: 72, notes: 'Heavy presses' },
                { name: 'Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Side delts' },
                { name: 'Overhead Tricep Extension', sets: 4, reps: 12, weight: 0, notes: 'Long head' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 6, intensity_percent: 72, notes: 'Heavy work' },
                { name: 'Chin Ups', sets: 4, reps: 8, weight: 0, notes: 'Add weight' },
                { name: 'Dumbbell Row', sets: 4, reps: 10, weight: 0, notes: 'Single arm' },
                { name: 'Face Pulls', sets: 4, reps: 20, weight: 0, notes: 'Rear delt volume' },
                { name: 'Hammer Curl', sets: 4, reps: 12, weight: 0, notes: 'Brachialis' },
                { name: 'Incline Dumbbell Curl', sets: 3, reps: 15, weight: 0, notes: 'Stretched position' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 10, intensity_percent: 72, notes: 'Volume work' },
                { name: 'Front Squat', sets: 3, reps: 10, weight: 0, notes: 'Quad focus' },
                { name: 'Romanian Deadlift', sets: 4, reps: 10, weight: 0, notes: 'Hamstring mass' },
                { name: 'Walking Lunges', sets: 3, reps: 12, weight: 0, notes: 'Each leg' },
                { name: 'Calf Raises', sets: 5, reps: 20, weight: 0, notes: 'High volume' },
              ],
            },
            {
              day: 4,
              name: 'Upper Body',
              exercises: [
                { name: 'Decline Barbell Press', sets: 4, reps: 10, weight: 0, notes: 'Lower chest' },
                { name: 'Incline Cable Flyes', sets: 3, reps: 15, weight: 0, notes: 'Upper chest' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'Heavy rows' },
                { name: 'Dumbbell Shoulder Press', sets: 4, reps: 10, weight: 0, notes: 'Shoulder mass' },
                { name: 'Barbell Curl', sets: 4, reps: 12, weight: 0, notes: 'Peak contraction' },
                { name: 'Rope Tricep Pushdown', sets: 4, reps: 15, weight: 0, notes: 'Tri pump' },
              ],
            },
          ],
        },
        // Week 5
        {
          week: 5,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 6, intensity_percent: 75, notes: 'Peak intensity' },
                { name: 'Dumbbell Bench Press', sets: 4, reps: 8, weight: 0, notes: 'Heavy DBs' },
                { name: 'Pec Deck Machine', sets: 4, reps: 12, weight: 0, notes: 'Isolation' },
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 75, notes: 'Max press' },
                { name: 'Cable Lateral Raises', sets: 5, reps: 12, weight: 0, notes: 'Side delts' },
                { name: 'JM Press', sets: 4, reps: 10, weight: 0, notes: 'Tricep builder' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 5, intensity_percent: 75, notes: 'Max effort' },
                { name: 'Pull Ups', sets: 5, reps: 8, weight: 0, notes: 'Heavy weight' },
                { name: 'Seated Cable Row', sets: 4, reps: 10, weight: 0, notes: 'Mid back' },
                { name: 'Band Pull-Aparts', sets: 4, reps: 20, weight: 0, notes: 'Rear delts' },
                { name: 'Barbell Curl', sets: 4, reps: 10, weight: 0, notes: 'Mass builder' },
                { name: 'Spider Curl', sets: 3, reps: 12, weight: 0, notes: 'Contraction' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 8, intensity_percent: 75, notes: 'Heavy squats' },
                { name: 'Leg Press', sets: 4, reps: 12, weight: 0, notes: 'Volume' },
                { name: 'Leg Curl', sets: 5, reps: 12, weight: 0, notes: 'Hamstrings' },
                { name: 'Hip Thrust', sets: 4, reps: 15, weight: 0, notes: 'Glutes' },
                { name: 'Calf Raises', sets: 5, reps: 20, weight: 0, notes: 'Soleus' },
              ],
            },
            {
              day: 4,
              name: 'Upper Body',
              exercises: [
                { name: 'Incline Barbell Press', sets: 5, reps: 8, weight: 0, notes: 'Upper chest' },
                { name: 'Cable Flyes', sets: 4, reps: 15, weight: 0, notes: 'Pump' },
                { name: 'T-Bar Row', sets: 5, reps: 8, weight: 0, notes: 'Thick back' },
                { name: 'Arnold Press', sets: 4, reps: 10, weight: 0, notes: 'All delts' },
                { name: 'Concentration Curl', sets: 4, reps: 12, weight: 0, notes: 'Peak' },
                { name: 'Skull Crushers', sets: 4, reps: 10, weight: 0, notes: 'Tri mass' },
              ],
            },
          ],
        },
        // Week 6
        {
          week: 6,
          workouts: [
            {
              day: 1,
              name: 'Push Day',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 6, intensity_percent: 78, notes: 'Program peak' },
                { name: 'Incline Dumbbell Press', sets: 4, reps: 8, weight: 0, notes: 'Heavy upper' },
                { name: 'Decline Cable Flyes', sets: 4, reps: 12, weight: 0, notes: 'Lower chest' },
                { lift: 'Overhead Press', sets: 5, reps: 6, intensity_percent: 78, notes: 'Final push' },
                { name: 'Front Raises', sets: 4, reps: 12, weight: 0, notes: 'Front delts' },
                { name: 'Close Grip Bench Press', sets: 4, reps: 8, weight: 0, notes: 'Tri strength' },
              ],
            },
            {
              day: 2,
              name: 'Pull Day',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 5, intensity_percent: 78, notes: 'Peak week' },
                { name: 'Wide Grip Pulldown', sets: 5, reps: 10, weight: 0, notes: 'Lat width' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'Heavy' },
                { name: 'Reverse Flyes', sets: 4, reps: 15, weight: 0, notes: 'Rear delts' },
                { name: 'Preacher Curl', sets: 4, reps: 10, weight: 0, notes: 'Isolation' },
                { name: 'Hammer Curl', sets: 4, reps: 12, weight: 0, notes: 'Finish strong' },
              ],
            },
            {
              day: 3,
              name: 'Leg Day',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 8, intensity_percent: 78, notes: 'Final week' },
                { name: 'Hack Squat', sets: 4, reps: 12, weight: 0, notes: 'Quad focus' },
                { name: 'Romanian Deadlift', sets: 4, reps: 10, weight: 0, notes: 'Hamstrings' },
                { name: 'Bulgarian Split Squat', sets: 3, reps: 10, weight: 0, notes: 'Each leg' },
                { name: 'Standing Calf Raises', sets: 5, reps: 20, weight: 0, notes: 'Complete' },
              ],
            },
            {
              day: 4,
              name: 'Upper Body',
              exercises: [
                { name: 'Dumbbell Bench Press', sets: 5, reps: 8, weight: 0, notes: 'Heavy' },
                { name: 'Incline Cable Flyes', sets: 4, reps: 12, weight: 0, notes: 'Pump' },
                { name: 'Meadows Row', sets: 4, reps: 8, weight: 0, notes: 'Single arm' },
                { name: 'Push Press', sets: 4, reps: 8, weight: 0, notes: 'Power' },
                { name: 'Barbell Curl', sets: 4, reps: 12, weight: 0, notes: 'Contraction' },
                { name: 'Overhead Tricep Extension', sets: 4, reps: 12, weight: 0, notes: 'Finish' },
              ],
            },
          ],
        },
      ],
    },

    // ==================== POWERLIFTING PROTOCOL ====================
    {
      name: 'Powerlifting Protocol',
      description: 'Competition-focused training with the big 3 lifts and key assistance work. Build maximum strength across 6 weeks.',
      duration_weeks: 6,
      difficulty: 'advanced',
      goal: 'strength',
      workouts_per_week: 4,
      program_weeks: [
        // Week 1
        {
          week: 1,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 5, intensity_percent: 75, notes: 'Competition stance' },
                { name: 'Front Squat', sets: 3, reps: 8, weight: 0, notes: 'Quad focus' },
                { name: 'Leg Press', sets: 3, reps: 12, weight: 0, notes: 'Volume' },
                { name: 'Ab Wheel Rollout', sets: 3, reps: 10, weight: 0, notes: 'Core strength' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 5, intensity_percent: 75, notes: 'Competition grip' },
                { name: 'Close Grip Bench Press', sets: 4, reps: 8, weight: 0, notes: 'Lockout strength' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: 10, weight: 0, notes: 'Stabilizers' },
                { name: 'Dips', sets: 3, reps: 12, weight: 0, notes: 'Weighted' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 5, intensity_percent: 75, notes: 'Competition form' },
                { name: 'Romanian Deadlift', sets: 3, reps: 8, weight: 0, notes: 'Hamstrings' },
                { name: 'Barbell Row', sets: 4, reps: 8, weight: 0, notes: 'Back thickness' },
                { name: 'Power Shrug', sets: 3, reps: 10, weight: 0, notes: 'Explosive traps' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { lift: 'Overhead Press', sets: 4, reps: 8, intensity_percent: 70, notes: 'Shoulder strength' },
                { name: 'Dumbbell Row', sets: 4, reps: 10, weight: 0, notes: 'Back width' },
                { name: 'Lateral Raises', sets: 4, reps: 15, weight: 0, notes: 'Side delts' },
                { name: 'Face Pulls', sets: 4, reps: 20, weight: 0, notes: 'Rear delts' },
              ],
            },
          ],
        },
        // Week 2
        {
          week: 2,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 4, intensity_percent: 78, notes: 'Heavier singles' },
                { name: 'Box Squats', sets: 4, reps: 5, weight: 0, notes: 'Explosive power' },
                { name: 'Bulgarian Split Squat', sets: 3, reps: 8, weight: 0, notes: 'Each leg' },
                { name: 'Pallof Press', sets: 3, reps: 12, weight: 0, notes: 'Anti-rotation' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 4, intensity_percent: 78, notes: 'Progressive load' },
                { name: 'Incline Barbell Press', sets: 4, reps: 6, weight: 0, notes: 'Upper chest' },
                { name: 'Dumbbell Flyes', sets: 3, reps: 12, weight: 0, notes: 'Stretch' },
                { name: 'JM Press', sets: 4, reps: 8, weight: 0, notes: 'Tricep mass' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 4, intensity_percent: 78, notes: 'Heavier pulls' },
                { name: 'Deficit Deadlift', sets: 3, reps: 5, weight: 0, notes: 'From 2" deficit' },
                { name: 'Pendlay Row', sets: 4, reps: 6, weight: 0, notes: 'Explosive' },
                { name: 'Snatch Grip Deadlift', sets: 3, reps: 8, weight: 0, notes: 'Wide grip' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { lift: 'Overhead Press', sets: 4, reps: 6, intensity_percent: 72, notes: 'Heavy presses' },
                { name: 'Pull Ups', sets: 4, reps: 8, weight: 0, notes: 'Weighted' },
                { name: 'Dumbbell Shoulder Press', sets: 4, reps: 10, weight: 0, notes: 'Volume' },
                { name: 'Band Pull-Aparts', sets: 5, reps: 20, weight: 0, notes: 'Rear delts' },
              ],
            },
          ],
        },
        // Week 3
        {
          week: 3,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 3, intensity_percent: 82, notes: 'Heavy triples' },
                { name: 'Front Squat', sets: 4, reps: 5, weight: 0, notes: 'Quad strength' },
                { name: 'Leg Extension', sets: 4, reps: 15, weight: 0, notes: 'Quad pump' },
                { name: 'Hanging Knee Raises', sets: 4, reps: 12, weight: 0, notes: 'Core' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 3, intensity_percent: 82, notes: 'Heavy work' },
                { name: 'Smith Machine Bench Press', sets: 4, reps: 6, weight: 0, notes: 'Overload' },
                { name: 'Incline Dumbbell Press', sets: 3, reps: 8, weight: 0, notes: 'Upper chest' },
                { name: 'Skull Crushers', sets: 4, reps: 10, weight: 0, notes: 'Triceps' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 3, intensity_percent: 82, notes: 'Peak intensity' },
                { name: 'Sumo Deadlift', sets: 4, reps: 5, weight: 0, notes: 'Variation' },
                { name: 'T-Bar Row', sets: 4, reps: 8, weight: 0, notes: 'Back work' },
                { name: 'Hyperextensions', sets: 4, reps: 12, weight: 0, notes: 'Lower back' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { lift: 'Overhead Press', sets: 5, reps: 5, intensity_percent: 75, notes: 'Press heavy' },
                { name: 'Wide Grip Pulldown', sets: 4, reps: 10, weight: 0, notes: 'Lats' },
                { name: 'Push Press', sets: 4, reps: 6, weight: 0, notes: 'Explosive' },
                { name: 'Dumbbell Shrugs', sets: 4, reps: 15, weight: 0, notes: 'Traps' },
              ],
            },
          ],
        },
        // Week 4
        {
          week: 4,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 6, reps: 3, intensity_percent: 85, notes: 'Heavy volume' },
                { name: 'Box Squats', sets: 5, reps: 3, weight: 0, notes: 'Explosive' },
                { name: 'Walking Lunges', sets: 3, reps: 10, weight: 0, notes: 'Each leg' },
                { name: 'Ab Wheel Rollout', sets: 4, reps: 10, weight: 0, notes: 'Core strength' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 6, reps: 3, intensity_percent: 85, notes: 'Volume work' },
                { name: 'Close Grip Bench Press', sets: 5, reps: 5, weight: 0, notes: 'Lockout' },
                { name: 'Decline Barbell Press', sets: 3, reps: 8, weight: 0, notes: 'Lower chest' },
                { name: 'Overhead Tricep Extension', sets: 4, reps: 10, weight: 0, notes: 'Long head' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 6, reps: 3, intensity_percent: 85, notes: 'Heavy sets' },
                { name: 'Deficit Deadlift', sets: 4, reps: 3, weight: 0, notes: 'Strength off floor' },
                { name: 'Barbell Row', sets: 5, reps: 6, weight: 0, notes: 'Power rows' },
                { name: 'Snatch Grip Deadlift', sets: 3, reps: 6, weight: 0, notes: 'Upper back' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { lift: 'Overhead Press', sets: 5, reps: 4, intensity_percent: 78, notes: 'Heavy press' },
                { name: 'Chin Ups', sets: 5, reps: 6, weight: 0, notes: 'Heavy weight' },
                { name: 'Arnold Press', sets: 4, reps: 8, weight: 0, notes: 'All delts' },
                { name: 'Face Pulls', sets: 5, reps: 20, weight: 0, notes: 'Shoulder health' },
              ],
            },
          ],
        },
        // Week 5
        {
          week: 5,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 5, reps: 2, intensity_percent: 88, notes: 'Near max doubles' },
                { name: 'Front Squat', sets: 4, reps: 3, weight: 0, notes: 'Heavy work' },
                { name: 'Leg Press', sets: 4, reps: 10, weight: 0, notes: 'Volume' },
                { name: 'Hollow Body Holds', sets: 4, reps: 30, weight: 0, notes: 'Core' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 5, reps: 2, intensity_percent: 88, notes: 'Heavy doubles' },
                { name: 'Incline Barbell Press', sets: 4, reps: 5, weight: 0, notes: 'Upper strength' },
                { name: 'Dumbbell Bench Press', sets: 3, reps: 8, weight: 0, notes: 'Stabilizers' },
                { name: 'JM Press', sets: 4, reps: 6, weight: 0, notes: 'Tricep power' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 5, reps: 2, intensity_percent: 88, notes: 'Max effort pulls' },
                { name: 'Romanian Deadlift', sets: 4, reps: 6, weight: 0, notes: 'Hamstrings' },
                { name: 'Pendlay Row', sets: 5, reps: 5, weight: 0, notes: 'Explosive' },
                { name: 'Power Shrug', sets: 4, reps: 8, weight: 0, notes: 'Trap power' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { lift: 'Overhead Press', sets: 5, reps: 3, intensity_percent: 82, notes: 'Heavy triples' },
                { name: 'Pull Ups', sets: 5, reps: 5, weight: 0, notes: 'Max weight' },
                { name: 'Push Press', sets: 4, reps: 5, weight: 0, notes: 'Power' },
                { name: 'Y-Raises', sets: 4, reps: 12, weight: 0, notes: 'Shoulder stability' },
              ],
            },
          ],
        },
        // Week 6
        {
          week: 6,
          workouts: [
            {
              day: 1,
              name: 'Squat Focus',
              exercises: [
                { lift: 'Barbell Squat', sets: 3, reps: 1, intensity_percent: 93, notes: 'Peak singles' },
                { lift: 'Barbell Squat', sets: 2, reps: 2, intensity_percent: 88, notes: 'Back-off sets' },
                { name: 'Box Squats', sets: 4, reps: 3, weight: 0, notes: 'Speed work' },
                { name: 'Copenhagen Plank', sets: 3, reps: 20, weight: 0, notes: 'Each side' },
              ],
            },
            {
              day: 2,
              name: 'Bench Focus',
              exercises: [
                { lift: 'Barbell Bench Press', sets: 3, reps: 1, intensity_percent: 93, notes: 'Peak week' },
                { lift: 'Barbell Bench Press', sets: 2, reps: 2, intensity_percent: 88, notes: 'Back-off' },
                { name: 'Close Grip Bench Press', sets: 4, reps: 5, weight: 0, notes: 'Lockout work' },
                { name: 'Dips', sets: 4, reps: 10, weight: 0, notes: 'Heavy weight' },
              ],
            },
            {
              day: 3,
              name: 'Deadlift Focus',
              exercises: [
                { lift: 'Deadlift', sets: 3, reps: 1, intensity_percent: 93, notes: 'Peak performance' },
                { lift: 'Deadlift', sets: 2, reps: 2, intensity_percent: 88, notes: 'Back-off' },
                { name: 'Deficit Deadlift', sets: 3, reps: 3, weight: 0, notes: 'Speed off floor' },
                { name: 'Snatch Grip Deadlift', sets: 3, reps: 5, weight: 0, notes: 'Final back work' },
              ],
            },
            {
              day: 4,
              name: 'Accessory Day',
              exercises: [
                { lift: 'Overhead Press', sets: 4, reps: 3, intensity_percent: 85, notes: 'Final heavy work' },
                { name: 'Chin Ups', sets: 4, reps: 6, weight: 0, notes: 'Weighted' },
                { name: 'Dumbbell Shoulder Press', sets: 3, reps: 8, weight: 0, notes: 'Volume' },
                { name: 'Band Pull-Aparts', sets: 5, reps: 25, weight: 0, notes: 'Finish strong' },
              ],
            },
          ],
        },
      ],
    },
  ];

  // Delete existing programs
  await prisma.workout_programs.deleteMany({});
  console.log('🗑️  Deleted old programs');

  // Insert new programs
  for (const program of programs) {
    await prisma.workout_programs.create({
      data: {
        name: program.name,
        description: program.description,
        duration_weeks: program.duration_weeks,
        difficulty: program.difficulty,
        goal: program.goal,
        workouts_per_week: program.workouts_per_week,
        program_weeks: program.program_weeks,
      },
    });
    console.log(`✅ Created: ${program.name}`);
  }

  console.log(`\n🎉 Successfully seeded ${programs.length} enhanced programs!`);
}

seedEnhancedPrograms()
  .catch((e) => {
    console.error('Error seeding enhanced programs:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
