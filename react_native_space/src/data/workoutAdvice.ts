// Workout advice for RepSetGo and Program workouts
// Each workout has: warmUp, restPeriods, coolDown, and tips arrays

interface WorkoutAdvice {
  warmUp: string[];
  restPeriods: string;
  coolDown: string[];
  tips: string[];
}

interface WorkoutAdviceMap {
  [key: string]: WorkoutAdvice;
}

// Helper to generate advice based on workout type
const createStrengthAdvice = (restTime: string = '3-5 minutes'): WorkoutAdvice => ({
  warmUp: [
    '5-8 minutes light cardio to increase heart rate',
    'Dynamic stretches: leg swings, arm circles, hip openers',
    'Barbell warm-up sets: Empty bar × 10, 50% × 5, 70% × 3',
  ],
  restPeriods: `Main lifts: ${restTime}. Accessory work: 90-120 seconds.`,
  coolDown: [
    '5 minutes walking to normalize heart rate',
    'Static stretches for major muscle groups (30 seconds each)',
    'Foam rolling optional for tight areas',
  ],
  tips: [
    'Prioritize form over weight - perfect reps build strength',
    'Breathe: inhale during eccentric, exhale during concentric',
    'Track your lifts to ensure progressive overload',
  ],
});

const createHypertrophyAdvice = (): WorkoutAdvice => ({
  warmUp: [
    '5 minutes moderate cardio',
    'Activation drills for target muscle groups',
    'Warm-up sets: 40% × 15, 60% × 10',
  ],
  restPeriods: 'Compound lifts: 90-120 seconds. Isolation work: 60-90 seconds.',
  coolDown: [
    '3-5 minutes light walking',
    'Stretch worked muscles to improve recovery',
  ],
  tips: [
    'Focus on time under tension - controlled reps',
    'Squeeze and contract at peak of each rep',
    'Volume drives growth - complete all sets with good form',
  ],
});

const createPowerliftingAdvice = (): WorkoutAdvice => ({
  warmUp: [
    '10 minutes rowing machine or bike',
    'Joint mobility: shoulders, hips, ankles',
    'Extensive warm-up sets: Bar × 10, 40% × 8, 60% × 5, 80% × 3, 90% × 1',
  ],
  restPeriods: 'Main lifts (SBD): 4-7 minutes for maximal recovery. Competition prep demands patience.',
  coolDown: [
    '5-7 minutes walking',
    'Light mobility work',
    'Stretch hip flexors and chest',
  ],
  tips: [
    'Technical mastery is paramount - film your lifts',
    'Rest as needed between heavy sets - strength is neurological',
    'Peak week requires perfect form and confidence',
  ],
});

const createMetabolicAdvice = (): WorkoutAdvice => ({
  warmUp: [
    '3-5 minutes dynamic warm-up',
    'High knees, butt kicks, jumping jacks',
    'Light version of workout movements',
  ],
  restPeriods: 'Work-to-rest ratio dependent on protocol (usually 30-60 seconds rest).',
  coolDown: [
    '5-10 minutes easy walking/cycling',
    'Deep breathing exercises',
    'Gentle stretching',
  ],
  tips: [
    'Pace yourself - consistency beats burnout',
    'Hydrate before, during, and after',
    'Scale movements to maintain intensity throughout',
  ],
});

export const WORKOUT_ADVICE: WorkoutAdviceMap = {
  // ==================== REPSETGO WORKOUTS ====================
  
  'Power Builder': createStrengthAdvice('3-4 minutes'),
  'Progressive Overload': createStrengthAdvice('2-3 minutes'),
  'Max Strength Protocol': createPowerliftingAdvice(),
  'Pump Chaser': createHypertrophyAdvice(),
  'Upper/Lower Split': createHypertrophyAdvice(),
  'Athletic Performance': {
    warmUp: [
      '10 minutes dynamic warm-up with movement prep',
      'Plyometric primer: light hops, skips, bounds',
      'Activation: glute bridges, band work',
    ],
    restPeriods: 'Power work: 3-5 minutes full recovery. Conditioning: 60-90 seconds.',
    coolDown: [
      '5 minutes easy jogging',
      'Dynamic stretching',
      'Cool-down mobility drills',
    ],
    tips: [
      'Explosive intent on every rep',
      'Quality over quantity for power development',
      'Land softly and reset between reps',
    ],
  },
  'Metabolic Conditioning': createMetabolicAdvice(),
  'Full Body Basics': createStrengthAdvice('2 minutes'),
  'Introduction to Dropsets': createHypertrophyAdvice(),
  'Beginner Supersets': createHypertrophyAdvice(),
  'Arm Pump Supersets': {
    warmUp: [
      '5 minutes light cardio',
      'Arm circles and shoulder mobility',
      'Light warm-up sets for first exercise',
    ],
    restPeriods: 'Minimal rest between exercises in superset (10-20 sec). 90 seconds between supersets.',
    coolDown: [
      '3 minutes walking',
      'Arm and shoulder stretches',
    ],
    tips: [
      'Control the eccentric for maximum pump',
      'Squeeze hard at peak contraction',
      'Stay strict with form despite fatigue',
    ],
  },

  // ==================== PROGRAM WORKOUTS ====================
  
  // Beginner Strength Builder
  'Full Body A': createStrengthAdvice('2-3 minutes'),
  'Full Body B': createStrengthAdvice('2-3 minutes'),
  'Full Body C': createStrengthAdvice('2-3 minutes'),
  'Full Body A - Final Test': createStrengthAdvice('3 minutes'),
  'Full Body B - Final Test': createStrengthAdvice('3 minutes'),
  'Full Body C - Celebration': createStrengthAdvice('2 minutes'),

  // Hypertrophy Builder  
  'Push Day': createHypertrophyAdvice(),
  'Pull Day': createHypertrophyAdvice(),
  'Leg Day': createHypertrophyAdvice(),
  'Upper Power': createHypertrophyAdvice(),
  'Upper Body': createHypertrophyAdvice(),
  'Push Day - Peak Week': createHypertrophyAdvice(),
  'Pull Day - Peak Week': createHypertrophyAdvice(),
  'Leg Day - Peak Week': createHypertrophyAdvice(),
  'Upper Power - Final': createHypertrophyAdvice(),

  // Powerlifting Protocol
  'Squat Focus': createPowerliftingAdvice(),
  'Bench Focus': createPowerliftingAdvice(),
  'Deadlift Focus': createPowerliftingAdvice(),
  'Accessory Day': createStrengthAdvice('90 seconds'),
  'Squat Peak': createPowerliftingAdvice(),
  'Bench Peak': createPowerliftingAdvice(),
  'Deadlift Peak': createPowerliftingAdvice(),
  'Deload & Prep': createStrengthAdvice('2 minutes'),

  // Bodybuilder's Blueprint
  'Chest & Triceps Destroyer': createHypertrophyAdvice(),
  'Back & Biceps Thickness': createHypertrophyAdvice(),
  'Shoulder & Abs Sculptor': createHypertrophyAdvice(),
  'Leg Day Annihilation': createHypertrophyAdvice(),
  'Chest & Triceps': createHypertrophyAdvice(),
  'Back & Biceps': createHypertrophyAdvice(),
  'Shoulders & Abs': createHypertrophyAdvice(),
  'Legs': createHypertrophyAdvice(),
  'Arms': createHypertrophyAdvice(),

  // Lean Machine - Fat Loss Protocol
  'Upper Body Circuit': createMetabolicAdvice(),
  'Burpees': createMetabolicAdvice(),
  'Lower Body Circuit': createMetabolicAdvice(),
  'Full Body Metabolic': createMetabolicAdvice(),
  'Treadmill Walking': {
    warmUp: [
      '2-3 minutes very easy walking',
      'Gentle ankle circles and leg swings',
    ],
    restPeriods: 'Low intensity - maintain conversation pace throughout.',
    coolDown: [
      'Slow down gradually in final 2 minutes',
      'Light stretching for legs and hips',
    ],
    tips: [
      'Keep heart rate in zone 2 (60-70% max)',
      'Focus on posture and breathing',
      'Active recovery supports fat loss',
    ],
  },

  // Generic fallback for any unnamed program workouts
  'Day 1': createStrengthAdvice(),
  'Day 2': createStrengthAdvice(),
  'Day 3': createStrengthAdvice(),
  'Day 4': createStrengthAdvice(),
  'Week 1 Day 1': createStrengthAdvice(),
  'Week 1 Day 2': createStrengthAdvice(),
  'Week 1 Day 3': createStrengthAdvice(),
  'Rest / Active Recovery': {
    warmUp: [
      'No formal warm-up needed',
      'Light movement if desired',
    ],
    restPeriods: 'Active recovery - keep intensity very low.',
    coolDown: [
      'Gentle stretching',
      'Focus on relaxation',
    ],
    tips: [
      'Recovery is when growth happens',
      'Stay active but keep intensity minimal',
      'Prioritize sleep and nutrition',
    ],
  },
  'Rest': {
    warmUp: [],
    restPeriods: 'Full rest day - no training.',
    coolDown: [],
    tips: [
      'Complete rest allows adaptation',
      'Use this day for meal prep and planning',
      'Mental recovery is as important as physical',
    ],
  },
};

// Default advice when no specific workout advice exists
export const DEFAULT_WORKOUT_ADVICE: WorkoutAdvice = {
  warmUp: [
    '5-10 minutes light cardio',
    'Dynamic stretches for major muscle groups',
    'Practice movements with light weight',
  ],
  restPeriods: '60-90 seconds between sets for moderate intensity work.',
  coolDown: [
    '5 minutes light walking',
    'Static stretches for worked muscles',
  ],
  tips: [
    'Focus on proper form',
    'Stay hydrated throughout',
    'Listen to your body',
  ],
};
