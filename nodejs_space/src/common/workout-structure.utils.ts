/**
 * Industry-Standard Workout Structure Utilities
 * Automatically adds warm-up, pre-stretch, cool-down, and post-stretch to all workouts
 */

export interface Exercise {
  name?: string;
  exerciseName?: string;
  lift?: string;
  sets: number;
  reps?: number | string;
  weight?: number;
  duration?: number;  // For cardio/stretching in seconds
  distance?: number;  // For cardio in km
  intensity_percent?: number;
  notes?: string;
  category?: string;
  type?: 'RESISTANCE' | 'CARDIO' | 'STRETCHING';
}

export interface Workout {
  name?: string;
  workout_name?: string;
  exercises: Exercise[];
  duration_min?: number;
  [key: string]: any;
}

/**
 * Standard warm-up protocol (5-7 minutes)
 * - 5 minutes light cardio
 * - 2 minutes dynamic stretching
 */
const WARM_UP_EXERCISES: Exercise[] = [
  {
    name: 'Treadmill Jog',
    exerciseName: 'Treadmill',
    sets: 1,
    duration: 300,  // 5 minutes
    distance: 0,
    type: 'CARDIO',
    category: 'cardio',
    notes: 'Light pace to increase heart rate and warm muscles',
  },
  {
    name: 'Arm Circles',
    exerciseName: 'Arm Circles',
    sets: 1,
    reps: 20,
    type: 'STRETCHING',
    category: 'stretching',
    notes: 'Dynamic shoulder mobility - 10 forward, 10 backward',
  },
  {
    name: 'Leg Swings',
    exerciseName: 'Leg Swings',
    sets: 1,
    reps: 20,
    type: 'STRETCHING',
    category: 'stretching',
    notes: 'Dynamic hip mobility - 10 each leg forward/back',
  },
];

/**
 * Standard cool-down protocol (5-7 minutes)
 * - 3 minutes light cardio walk
 * - 4 minutes static stretching
 */
const COOL_DOWN_EXERCISES: Exercise[] = [
  {
    name: 'Treadmill Walk',
    exerciseName: 'Treadmill',
    sets: 1,
    duration: 180,  // 3 minutes
    distance: 0,
    type: 'CARDIO',
    category: 'cardio',
    notes: 'Slow walk to gradually lower heart rate',
  },
  {
    name: 'Quad Stretch',
    exerciseName: 'Quad Stretch',
    sets: 1,
    duration: 30,
    type: 'STRETCHING',
    category: 'stretching',
    notes: 'Hold 30 seconds each leg',
  },
  {
    name: 'Hamstring Stretch',
    exerciseName: 'Hamstring Stretch',
    sets: 1,
    duration: 30,
    type: 'STRETCHING',
    category: 'stretching',
    notes: 'Hold 30 seconds each leg',
  },
  {
    name: 'Chest Stretch',
    exerciseName: 'Chest Stretch',
    sets: 1,
    duration: 30,
    type: 'STRETCHING',
    category: 'stretching',
    notes: 'Hold 30 seconds each side',
  },
  {
    name: 'Shoulder Stretch',
    exerciseName: 'Shoulder Stretch',
    sets: 1,
    duration: 30,
    type: 'STRETCHING',
    category: 'stretching',
    notes: 'Hold 30 seconds each arm',
  },
];

/**
 * Adds industry-standard warm-up and cool-down to a workout
 * @param workout The workout to enhance
 * @param options Configuration options
 * @returns Enhanced workout with warm-up and cool-down
 */
export function addWorkoutStructure(
  workout: Workout,
  options: {
    includeWarmUp?: boolean;
    includeCoolDown?: boolean;
    adjustDuration?: boolean;  // Remove 1-2 sets from main workout if time is critical
  } = {}
): Workout {
  const {
    includeWarmUp = true,
    includeCoolDown = true,
    adjustDuration = false,
  } = options;

  let exercises = [...workout.exercises];
  let totalAdded = 0;

  // Add warm-up at the beginning
  if (includeWarmUp) {
    exercises = [...WARM_UP_EXERCISES, ...exercises];
    totalAdded += 7;  // 7 minutes for warm-up
  }

  // Add cool-down at the end
  if (includeCoolDown) {
    exercises = [...exercises, ...COOL_DOWN_EXERCISES];
    totalAdded += 7;  // 7 minutes for cool-down
  }

  // Adjust main workout if time is critical
  if (adjustDuration && totalAdded > 0) {
    exercises = adjustWorkoutDuration(exercises, includeWarmUp ? 3 : 0, includeCoolDown ? 3 : 0);
  }

  // Update duration
  let newDuration = workout.duration_min || 60;
  if (!adjustDuration) {
    newDuration += totalAdded;
  }

  return {
    ...workout,
    exercises,
    duration_min: newDuration,
    has_warmup: includeWarmUp,
    has_cooldown: includeCoolDown,
  };
}

/**
 * Adjusts main workout duration by reducing sets if needed
 * @param exercises All exercises including warm-up/cool-down
 * @param warmUpCount Number of warm-up exercises
 * @param coolDownCount Number of cool-down exercises
 * @returns Adjusted exercises
 */
function adjustWorkoutDuration(
  exercises: Exercise[],
  warmUpCount: number,
  coolDownCount: number
): Exercise[] {
  const mainExercises = exercises.slice(warmUpCount, exercises.length - coolDownCount);
  const adjustedMainExercises = mainExercises.map((exercise, index) => {
    // Reduce sets by 1 for every 3rd-4th exercise if they have 4+ sets
    if ((index + 1) % 3 === 0 && exercise.sets >= 4) {
      return {
        ...exercise,
        sets: exercise.sets - 1,
        notes: `${exercise.notes || ''} (adjusted for warm-up/cool-down)`.trim(),
      };
    }
    return exercise;
  });

  return [
    ...exercises.slice(0, warmUpCount),
    ...adjustedMainExercises,
    ...exercises.slice(exercises.length - coolDownCount),
  ];
}

/**
 * Adds warm-up and cool-down to all workouts in a program
 * @param program The program with week structure
 * @param options Configuration options
 * @returns Enhanced program
 */
export function addProgramStructure(
  program: any,
  options: { adjustDuration?: boolean } = {}
): any {
  if (!program.program_weeks) {
    return program;
  }

  const enhancedWeeks = program.program_weeks.map((week: any) => ({
    ...week,
    workouts: week.workouts.map((workout: any) => 
      addWorkoutStructure(workout, options)
    ),
  }));

  return {
    ...program,
    program_weeks: enhancedWeeks,
  };
}

/**
 * Adds warm-up and cool-down to RepSetGo workouts
 * @param workout RepSetGo workout object
 * @param options Configuration options
 * @returns Enhanced workout
 */
export function addRepSetGoStructure(
  workout: any,
  options: { adjustDuration?: boolean } = {}
): any {
  const exercises = workout.exercises || [];
  const enhancedWorkout = addWorkoutStructure(
    {
      name: workout.name,
      exercises,
      duration_min: workout.duration_min,
    },
    options
  );

  return {
    ...workout,
    exercises: enhancedWorkout.exercises,
    duration_min: enhancedWorkout.duration_min,
    has_warmup: enhancedWorkout.has_warmup,
    has_cooldown: enhancedWorkout.has_cooldown,
  };
}
