export interface ExerciseData {
  name: string;
  category: string;
  keywords: string[];
}

export const EXERCISE_DATABASE: ExerciseData[] = [
  // Chest Exercises
  { name: 'Barbell Bench Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper'] },
  { name: 'Dumbbell Bench Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper'] },
  { name: 'Incline Barbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper', 'incline'] },
  { name: 'Incline Dumbbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper', 'incline'] },
  { name: 'Decline Barbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'lower'] },
  { name: 'Decline Dumbbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'lower'] },
  { name: 'Dumbbell Flyes', category: 'Chest', keywords: ['chest', 'push', 'upper', 'fly'] },
  { name: 'Cable Flyes', category: 'Chest', keywords: ['chest', 'push', 'cable', 'fly'] },
  { name: 'Pec Deck Machine', category: 'Chest', keywords: ['chest', 'push', 'machine'] },
  { name: 'Push Ups', category: 'Chest', keywords: ['chest', 'push', 'bodyweight'] },
  { name: 'Dips (Chest Focus)', category: 'Chest', keywords: ['chest', 'push', 'bodyweight', 'dip'] },
  { name: 'Chest Press Machine', category: 'Chest', keywords: ['chest', 'push', 'machine', 'press'] },

  // Back Exercises
  { name: 'Deadlift', category: 'Back', keywords: ['back', 'pull', 'lower', 'deadlift', 'compound'] },
  { name: 'Barbell Row', category: 'Back', keywords: ['back', 'pull', 'row', 'compound'] },
  { name: 'Dumbbell Row', category: 'Back', keywords: ['back', 'pull', 'row'] },
  { name: 'T-Bar Row', category: 'Back', keywords: ['back', 'pull', 'row'] },
  { name: 'Seated Cable Row', category: 'Back', keywords: ['back', 'pull', 'row', 'cable'] },
  { name: 'Lat Pulldown', category: 'Back', keywords: ['back', 'pull', 'lat', 'pulldown'] },
  { name: 'Pull Ups', category: 'Back', keywords: ['back', 'pull', 'lat', 'bodyweight', 'pullup'] },
  { name: 'Chin Ups', category: 'Back', keywords: ['back', 'pull', 'lat', 'bodyweight', 'chinup'] },
  { name: 'Face Pulls', category: 'Back', keywords: ['back', 'pull', 'rear', 'cable'] },
  { name: 'Hyperextensions', category: 'Back', keywords: ['back', 'lower', 'extension'] },
  { name: 'Reverse Flyes', category: 'Back', keywords: ['back', 'rear', 'shoulder', 'fly'] },

  // Shoulder Exercises
  { name: 'Overhead Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press', 'overhead'] },
  { name: 'Dumbbell Shoulder Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press'] },
  { name: 'Arnold Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press'] },
  { name: 'Lateral Raises', category: 'Shoulders', keywords: ['shoulder', 'lateral', 'side', 'raise'] },
  { name: 'Front Raises', category: 'Shoulders', keywords: ['shoulder', 'front', 'raise'] },
  { name: 'Rear Delt Flyes', category: 'Shoulders', keywords: ['shoulder', 'rear', 'back', 'fly'] },
  { name: 'Upright Row', category: 'Shoulders', keywords: ['shoulder', 'row', 'trap'] },
  { name: 'Shrugs', category: 'Shoulders', keywords: ['shoulder', 'trap', 'shrug'] },
  { name: 'Cable Lateral Raises', category: 'Shoulders', keywords: ['shoulder', 'lateral', 'cable', 'raise'] },

  // Arm Exercises
  { name: 'Barbell Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull'] },
  { name: 'Dumbbell Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull'] },
  { name: 'Hammer Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull'] },
  { name: 'Preacher Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull'] },
  { name: 'Cable Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'cable'] },
  { name: 'Concentration Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull'] },
  { name: 'Close Grip Bench Press', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'press'] },
  { name: 'Tricep Dips', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'dip', 'bodyweight'] },
  { name: 'Skull Crushers', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'extension'] },
  { name: 'Tricep Pushdown', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'cable', 'extension'] },
  { name: 'Overhead Tricep Extension', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'extension'] },
  { name: 'Diamond Push Ups', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'bodyweight'] },

  // Leg Exercises
  { name: 'Barbell Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'compound'] },
  { name: 'Front Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'compound'] },
  { name: 'Leg Press', category: 'Legs', keywords: ['leg', 'press', 'quad', 'machine'] },
  { name: 'Hack Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'machine'] },
  { name: 'Leg Extension', category: 'Legs', keywords: ['leg', 'quad', 'extension', 'machine'] },
  { name: 'Romanian Deadlift', category: 'Legs', keywords: ['leg', 'hamstring', 'deadlift', 'pull'] },
  { name: 'Leg Curl', category: 'Legs', keywords: ['leg', 'hamstring', 'curl', 'machine'] },
  { name: 'Bulgarian Split Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'single'] },
  { name: 'Lunges', category: 'Legs', keywords: ['leg', 'quad', 'lunge'] },
  { name: 'Calf Raises', category: 'Legs', keywords: ['leg', 'calf', 'raise'] },
  { name: 'Seated Calf Raises', category: 'Legs', keywords: ['leg', 'calf', 'raise', 'seated'] },
  { name: 'Hip Thrust', category: 'Legs', keywords: ['leg', 'glute', 'hip', 'thrust'] },
  { name: 'Glute Bridge', category: 'Legs', keywords: ['leg', 'glute', 'bridge'] },

  // Core/Abs Exercises
  { name: 'Plank', category: 'Core', keywords: ['core', 'abs', 'plank', 'bodyweight'] },
  { name: 'Crunches', category: 'Core', keywords: ['core', 'abs', 'crunch'] },
  { name: 'Russian Twists', category: 'Core', keywords: ['core', 'abs', 'oblique', 'twist'] },
  { name: 'Leg Raises', category: 'Core', keywords: ['core', 'abs', 'raise'] },
  { name: 'Cable Crunches', category: 'Core', keywords: ['core', 'abs', 'cable', 'crunch'] },
  { name: 'Ab Wheel Rollout', category: 'Core', keywords: ['core', 'abs', 'wheel'] },
  { name: 'Hanging Knee Raises', category: 'Core', keywords: ['core', 'abs', 'raise', 'hanging'] },
  { name: 'Mountain Climbers', category: 'Core', keywords: ['core', 'abs', 'cardio', 'bodyweight'] },
  { name: 'Bicycle Crunches', category: 'Core', keywords: ['core', 'abs', 'oblique', 'crunch'] },
];

/**
 * Filter exercises based on workout name keywords
 */
export const filterExercisesByWorkoutName = (workoutName: string): ExerciseData[] => {
  const lowerName = workoutName.toLowerCase();
  const words = lowerName.split(/\s+/);

  // Score each exercise based on keyword matches
  const scored = EXERCISE_DATABASE.map(exercise => {
    let score = 0;
    
    // Check if any word in workout name matches exercise keywords
    words.forEach(word => {
      if (exercise.keywords.some(keyword => keyword.includes(word) || word.includes(keyword))) {
        score += 10;
      }
      // Bonus points for exact category match
      if (exercise.category.toLowerCase().includes(word)) {
        score += 20;
      }
    });

    return { exercise, score };
  });

  // Filter exercises with score > 0 and sort by score
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.exercise);
};

/**
 * Search exercises by name
 */
export const searchExercises = (query: string): ExerciseData[] => {
  const lowerQuery = query.toLowerCase().trim();
  
  if (!lowerQuery) {
    return EXERCISE_DATABASE;
  }

  return EXERCISE_DATABASE.filter(exercise =>
    exercise.name.toLowerCase().includes(lowerQuery) ||
    exercise.category.toLowerCase().includes(lowerQuery) ||
    exercise.keywords.some(keyword => keyword.includes(lowerQuery))
  );
};