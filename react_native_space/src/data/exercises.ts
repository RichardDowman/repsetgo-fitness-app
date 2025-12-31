export interface ExerciseData {
  name: string;
  category: string;
  keywords: string[];
}

export const EXERCISE_DATABASE: ExerciseData[] = [
  // ==================== CHEST EXERCISES (15) ====================
  { name: 'Barbell Bench Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper', 'barbell', 'compound'] },
  { name: 'Dumbbell Bench Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper', 'dumbbell'] },
  { name: 'Incline Barbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper', 'incline', 'barbell'] },
  { name: 'Incline Dumbbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'upper', 'incline', 'dumbbell'] },
  { name: 'Decline Barbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'lower', 'decline', 'barbell'] },
  { name: 'Decline Dumbbell Press', category: 'Chest', keywords: ['chest', 'push', 'press', 'lower', 'decline', 'dumbbell'] },
  { name: 'Dumbbell Flyes', category: 'Chest', keywords: ['chest', 'push', 'upper', 'fly', 'isolation', 'dumbbell'] },
  { name: 'Cable Flyes', category: 'Chest', keywords: ['chest', 'push', 'cable', 'fly', 'isolation'] },
  { name: 'Incline Cable Flyes', category: 'Chest', keywords: ['chest', 'push', 'cable', 'fly', 'incline', 'upper'] },
  { name: 'Decline Cable Flyes', category: 'Chest', keywords: ['chest', 'push', 'cable', 'fly', 'decline', 'lower'] },
  { name: 'Pec Deck Machine', category: 'Chest', keywords: ['chest', 'push', 'machine', 'isolation'] },
  { name: 'Push Ups', category: 'Chest', keywords: ['chest', 'push', 'bodyweight', 'compound'] },
  { name: 'Dips (Chest Focus)', category: 'Chest', keywords: ['chest', 'push', 'bodyweight', 'dip', 'compound'] },
  { name: 'Chest Press Machine', category: 'Chest', keywords: ['chest', 'push', 'machine', 'press'] },
  { name: 'Smith Machine Bench Press', category: 'Chest', keywords: ['chest', 'push', 'machine', 'smith', 'press'] },

  // ==================== BACK EXERCISES (17) ====================
  { name: 'Deadlift', category: 'Back', keywords: ['back', 'pull', 'lower', 'deadlift', 'compound', 'powerlifting'] },
  { name: 'Sumo Deadlift', category: 'Back', keywords: ['back', 'pull', 'lower', 'deadlift', 'sumo', 'compound'] },
  { name: 'Deficit Deadlift', category: 'Back', keywords: ['back', 'pull', 'deadlift', 'deficit', 'strength'] },
  { name: 'Snatch Grip Deadlift', category: 'Back', keywords: ['back', 'pull', 'deadlift', 'snatch', 'wide', 'olympic'] },
  { name: 'Barbell Row', category: 'Back', keywords: ['back', 'pull', 'row', 'compound', 'barbell'] },
  { name: 'Pendlay Row', category: 'Back', keywords: ['back', 'pull', 'row', 'pendlay', 'explosive', 'barbell'] },
  { name: 'Dumbbell Row', category: 'Back', keywords: ['back', 'pull', 'row', 'dumbbell', 'single'] },
  { name: 'Meadows Row', category: 'Back', keywords: ['back', 'pull', 'row', 'meadows', 'single', 'landmine'] },
  { name: 'T-Bar Row', category: 'Back', keywords: ['back', 'pull', 'row', 'tbar'] },
  { name: 'Seated Cable Row', category: 'Back', keywords: ['back', 'pull', 'row', 'cable', 'seated'] },
  { name: 'Single Arm Cable Row', category: 'Back', keywords: ['back', 'pull', 'row', 'cable', 'single'] },
  { name: 'Lat Pulldown', category: 'Back', keywords: ['back', 'pull', 'lat', 'pulldown', 'machine'] },
  { name: 'Wide Grip Pulldown', category: 'Back', keywords: ['back', 'pull', 'lat', 'pulldown', 'wide', 'width'] },
  { name: 'Close Grip Pulldown', category: 'Back', keywords: ['back', 'pull', 'lat', 'pulldown', 'close', 'lower'] },
  { name: 'Pull Ups', category: 'Back', keywords: ['back', 'pull', 'lat', 'bodyweight', 'pullup', 'compound'] },
  { name: 'Chin Ups', category: 'Back', keywords: ['back', 'pull', 'lat', 'bodyweight', 'chinup', 'bicep'] },
  { name: 'Face Pulls', category: 'Back', keywords: ['back', 'pull', 'rear', 'cable', 'shoulder'] },
  { name: 'Hyperextensions', category: 'Back', keywords: ['back', 'lower', 'extension', 'erector'] },
  { name: 'Reverse Flyes', category: 'Back', keywords: ['back', 'rear', 'shoulder', 'fly', 'delt'] },

  // ==================== SHOULDER EXERCISES (14) ====================
  { name: 'Overhead Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press', 'overhead', 'compound'] },
  { name: 'Dumbbell Shoulder Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press', 'dumbbell'] },
  { name: 'Arnold Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press', 'arnold', 'rotation'] },
  { name: 'Push Press', category: 'Shoulders', keywords: ['shoulder', 'push', 'press', 'explosive', 'power', 'olympic'] },
  { name: 'Lateral Raises', category: 'Shoulders', keywords: ['shoulder', 'lateral', 'side', 'raise', 'isolation'] },
  { name: 'Cable Lateral Raises', category: 'Shoulders', keywords: ['shoulder', 'lateral', 'cable', 'raise', 'side'] },
  { name: 'Front Raises', category: 'Shoulders', keywords: ['shoulder', 'front', 'raise', 'isolation'] },
  { name: 'Rear Delt Flyes', category: 'Shoulders', keywords: ['shoulder', 'rear', 'back', 'fly', 'delt'] },
  { name: 'Upright Row', category: 'Shoulders', keywords: ['shoulder', 'row', 'trap', 'upright'] },
  { name: 'Shrugs', category: 'Shoulders', keywords: ['shoulder', 'trap', 'shrug', 'barbell'] },
  { name: 'Dumbbell Shrugs', category: 'Shoulders', keywords: ['shoulder', 'trap', 'shrug', 'dumbbell'] },
  { name: 'Band Pull-Aparts', category: 'Shoulders', keywords: ['shoulder', 'rear', 'band', 'pull', 'posture'] },
  { name: 'Lu Raises', category: 'Shoulders', keywords: ['shoulder', 'raise', 'lu', 'advanced', 'front'] },
  { name: 'Y-Raises', category: 'Shoulders', keywords: ['shoulder', 'raise', 'y', 'stability', 'rotator'] },

  // ==================== ARM EXERCISES (16) ====================
  { name: 'Barbell Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'barbell'] },
  { name: 'Dumbbell Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'dumbbell'] },
  { name: 'Hammer Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'hammer', 'brachialis'] },
  { name: 'Preacher Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'preacher', 'isolation'] },
  { name: 'Cable Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'cable'] },
  { name: 'Incline Dumbbell Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'incline', 'stretch'] },
  { name: 'Spider Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'spider', 'contraction'] },
  { name: 'Concentration Curl', category: 'Arms', keywords: ['arm', 'bicep', 'curl', 'pull', 'concentration'] },
  { name: 'Close Grip Bench Press', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'press', 'compound'] },
  { name: 'Tricep Dips', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'dip', 'bodyweight'] },
  { name: 'Skull Crushers', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'extension', 'skull'] },
  { name: 'Tricep Pushdown', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'cable', 'extension'] },
  { name: 'Rope Tricep Pushdown', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'cable', 'rope'] },
  { name: 'Overhead Tricep Extension', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'extension', 'overhead'] },
  { name: 'JM Press', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'press', 'jm', 'mass'] },
  { name: 'Diamond Push Ups', category: 'Arms', keywords: ['arm', 'tricep', 'push', 'bodyweight', 'diamond'] },

  // ==================== LEG EXERCISES (22) ====================
  { name: 'Barbell Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'compound', 'powerlifting'] },
  { name: 'Front Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'compound', 'front'] },
  { name: 'Box Squats', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'box', 'powerlifting'] },
  { name: 'Goblet Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'goblet', 'beginner'] },
  { name: 'Leg Press', category: 'Legs', keywords: ['leg', 'press', 'quad', 'machine'] },
  { name: 'Leg Press (Single Leg)', category: 'Legs', keywords: ['leg', 'press', 'quad', 'single', 'unilateral'] },
  { name: 'Hack Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'machine', 'hack'] },
  { name: 'Leg Extension', category: 'Legs', keywords: ['leg', 'quad', 'extension', 'machine', 'isolation'] },
  { name: 'Sissy Squat', category: 'Legs', keywords: ['leg', 'quad', 'squat', 'sissy', 'advanced'] },
  { name: 'Romanian Deadlift', category: 'Legs', keywords: ['leg', 'hamstring', 'deadlift', 'pull', 'rdl'] },
  { name: 'Single Leg RDL', category: 'Legs', keywords: ['leg', 'hamstring', 'deadlift', 'rdl', 'single', 'balance'] },
  { name: 'Leg Curl', category: 'Legs', keywords: ['leg', 'hamstring', 'curl', 'machine', 'isolation'] },
  { name: 'Nordic Curls', category: 'Legs', keywords: ['leg', 'hamstring', 'curl', 'nordic', 'bodyweight', 'advanced'] },
  { name: 'Bulgarian Split Squat', category: 'Legs', keywords: ['leg', 'squat', 'quad', 'single', 'bulgarian'] },
  { name: 'Lunges', category: 'Legs', keywords: ['leg', 'quad', 'lunge', 'compound'] },
  { name: 'Walking Lunges', category: 'Legs', keywords: ['leg', 'quad', 'lunge', 'walking', 'dynamic'] },
  { name: 'Calf Raises', category: 'Legs', keywords: ['leg', 'calf', 'raise', 'gastrocnemius'] },
  { name: 'Standing Calf Raises', category: 'Legs', keywords: ['leg', 'calf', 'raise', 'standing'] },
  { name: 'Seated Calf Raises', category: 'Legs', keywords: ['leg', 'calf', 'raise', 'seated', 'soleus'] },
  { name: 'Hip Thrust', category: 'Legs', keywords: ['leg', 'glute', 'hip', 'thrust', 'glutes'] },
  { name: 'Glute Bridge', category: 'Legs', keywords: ['leg', 'glute', 'bridge', 'glutes'] },
  { name: 'Cable Pull-Throughs', category: 'Legs', keywords: ['leg', 'glute', 'hamstring', 'cable', 'pull'] },

  // ==================== CORE/ABS EXERCISES (15) ====================
  { name: 'Plank', category: 'Core', keywords: ['core', 'abs', 'plank', 'bodyweight', 'isometric'] },
  { name: 'Side Plank', category: 'Core', keywords: ['core', 'abs', 'plank', 'side', 'oblique'] },
  { name: 'Copenhagen Plank', category: 'Core', keywords: ['core', 'abs', 'plank', 'copenhagen', 'advanced', 'oblique'] },
  { name: 'Crunches', category: 'Core', keywords: ['core', 'abs', 'crunch', 'flexion'] },
  { name: 'Bicycle Crunches', category: 'Core', keywords: ['core', 'abs', 'oblique', 'crunch', 'bicycle'] },
  { name: 'Cable Crunches', category: 'Core', keywords: ['core', 'abs', 'cable', 'crunch', 'weighted'] },
  { name: 'Russian Twists', category: 'Core', keywords: ['core', 'abs', 'oblique', 'twist', 'rotation'] },
  { name: 'Leg Raises', category: 'Core', keywords: ['core', 'abs', 'raise', 'lower'] },
  { name: 'Hanging Knee Raises', category: 'Core', keywords: ['core', 'abs', 'raise', 'hanging', 'lower'] },
  { name: 'Ab Wheel Rollout', category: 'Core', keywords: ['core', 'abs', 'wheel', 'rollout', 'advanced'] },
  { name: 'Mountain Climbers', category: 'Core', keywords: ['core', 'abs', 'cardio', 'bodyweight', 'dynamic'] },
  { name: 'Pallof Press', category: 'Core', keywords: ['core', 'abs', 'pallof', 'anti-rotation', 'cable'] },
  { name: 'Dead Bugs', category: 'Core', keywords: ['core', 'abs', 'dead', 'bug', 'stability'] },
  { name: 'Bird Dogs', category: 'Core', keywords: ['core', 'back', 'bird', 'dog', 'stability', 'lower'] },
  { name: 'Hollow Body Holds', category: 'Core', keywords: ['core', 'abs', 'hollow', 'hold', 'gymnastics', 'advanced'] },

  // ==================== OLYMPIC/POWER EXERCISES (6) ====================
  { name: 'Power Clean', category: 'Olympic/Power', keywords: ['olympic', 'power', 'clean', 'explosive', 'full', 'body'] },
  { name: 'Hang Clean', category: 'Olympic/Power', keywords: ['olympic', 'power', 'clean', 'hang', 'explosive'] },
  { name: 'Clean and Press', category: 'Olympic/Power', keywords: ['olympic', 'power', 'clean', 'press', 'full', 'body'] },
  { name: 'High Pull', category: 'Olympic/Power', keywords: ['olympic', 'power', 'pull', 'explosive', 'back'] },
  { name: 'Power Shrug', category: 'Olympic/Power', keywords: ['olympic', 'power', 'shrug', 'explosive', 'trap'] },

  // ==================== FUNCTIONAL/ATHLETIC EXERCISES (9) ====================
  { name: 'Box Jumps', category: 'Functional/Athletic', keywords: ['athletic', 'power', 'jump', 'explosive', 'plyometric'] },
  { name: 'Burpees', category: 'Functional/Athletic', keywords: ['athletic', 'conditioning', 'burpee', 'full', 'body', 'cardio'] },
  { name: 'Kettlebell Swings', category: 'Functional/Athletic', keywords: ['athletic', 'power', 'kettlebell', 'swing', 'hip', 'hinge'] },
  { name: 'Turkish Get-Up', category: 'Functional/Athletic', keywords: ['athletic', 'functional', 'turkish', 'getup', 'stability', 'full', 'body'] },
  { name: 'Battle Ropes', category: 'Functional/Athletic', keywords: ['athletic', 'conditioning', 'battle', 'rope', 'cardio', 'arms'] },
  { name: 'Farmer\'s Walks', category: 'Functional/Athletic', keywords: ['athletic', 'functional', 'farmer', 'walk', 'grip', 'core'] },
  { name: 'Sled Push', category: 'Functional/Athletic', keywords: ['athletic', 'conditioning', 'sled', 'push', 'leg', 'power'] },
  { name: 'Prowler Push', category: 'Functional/Athletic', keywords: ['athletic', 'conditioning', 'prowler', 'push', 'full', 'body'] },
  { name: 'Medicine Ball Slams', category: 'Functional/Athletic', keywords: ['athletic', 'power', 'medicine', 'ball', 'slam', 'core'] },

  // ==================== BODYWEIGHT EXERCISES (6) ====================
  { name: 'Assisted Pull-Ups', category: 'Bodyweight', keywords: ['bodyweight', 'pull', 'assisted', 'beginner', 'back'] },
  { name: 'Negative Pull-Ups', category: 'Bodyweight', keywords: ['bodyweight', 'pull', 'negative', 'eccentric', 'progression'] },
  { name: 'Pistol Squats', category: 'Bodyweight', keywords: ['bodyweight', 'squat', 'pistol', 'single', 'leg', 'advanced'] },
  { name: 'Handstand Push-Ups', category: 'Bodyweight', keywords: ['bodyweight', 'push', 'handstand', 'shoulder', 'advanced'] },
  { name: 'Pike Push-Ups', category: 'Bodyweight', keywords: ['bodyweight', 'push', 'pike', 'shoulder', 'progression'] },
  { name: 'Inverted Rows', category: 'Bodyweight', keywords: ['bodyweight', 'pull', 'row', 'back', 'horizontal'] },
];

/**
 * Filter exercises based on workout name keywords
 */
export const filterExercisesByWorkoutName = (workoutName: string): ExerciseData[] => {
  const lowerName = workoutName.toLowerCase();
  const words = lowerName.split(/\\s+/);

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
