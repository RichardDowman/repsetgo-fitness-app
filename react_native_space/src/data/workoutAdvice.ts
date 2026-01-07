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

  // ==================== 8 ADDITIONAL REPSETGO WORKOUTS ====================

  'Essential Full Body': {
    warmUp: [
      '5-7 minutes light cardio (bike, rower, or brisk walk)',
      'Dynamic stretches: leg swings, arm circles, torso twists',
      'Activation exercises: bodyweight squats, arm swings',
    ],
    restPeriods: 'Compound movements: 90-120 seconds. Isolation exercises: 60 seconds. Core work: 45 seconds.',
    coolDown: [
      '5 minutes walking to bring heart rate down',
      'Static stretches for all major muscle groups (quad, hamstring, chest, back, shoulders)',
      'Focus on areas that feel tight - hold each stretch 30 seconds',
    ],
    tips: [
      'Perfect your form first - weight is secondary for beginners',
      'Full range of motion on every rep builds better movement patterns',
      'Keep a workout journal to track progressive overload',
      'Consistency beats intensity - show up 3x per week',
    ],
  },

  'Upper Body Foundations': {
    warmUp: [
      '5 minutes light cardio to increase blood flow',
      'Arm circles forward and backward (20 each direction)',
      'Band pull-aparts and shoulder dislocations',
      'Empty bar bench press × 15 reps for neural activation',
    ],
    restPeriods: 'Main lifts (bench, rows): 2-3 minutes. Accessory work (biceps, triceps): 60-90 seconds.',
    coolDown: [
      '3-5 minutes easy walking',
      'Doorway chest stretch - 30 seconds each side',
      'Behind-back shoulder stretch',
      'Tricep overhead stretch',
      'Lat stretch (hanging from bar or doorframe)',
    ],
    tips: [
      'Retract shoulder blades on all pressing movements',
      'Pull exercises should squeeze shoulder blades together',
      'Breathe: exhale on exertion, inhale on the negative',
      'If something hurts (not muscle burn), stop and reassess form',
    ],
  },

  'Adaptive Upper Body Strength': {
    warmUp: [
      '5 minutes arm ergometer (hand cycle) or light shadowboxing',
      'Shoulder circles and arm swings',
      'Wrist mobility exercises',
      'Light resistance band work for shoulders',
    ],
    restPeriods: '90-120 seconds between sets. Focus on quality over rushing.',
    coolDown: [
      '3 minutes light upper body movement',
      'Seated shoulder stretches',
      'Chest doorway stretch',
      'Wrist and forearm stretches',
      'Deep breathing exercises',
    ],
    tips: [
      'Maintain core engagement and upright posture throughout',
      'Use straps or adaptive grips if needed - no shame in modifications',
      'Bilateral movements (both arms together) for better stability',
      'Communicate with gym staff about accessible equipment setup',
      'This workout is just as valid as any standing workout - own your training',
    ],
  },

  'Recovery & Mobility': {
    warmUp: [
      '5 minutes very light walking or stationary bike',
      'Gentle joint circles: ankles, knees, hips, shoulders, neck',
      'Deep breathing exercises - 10 slow breaths',
    ],
    restPeriods: 'Minimal rest - this is active recovery. Move between exercises smoothly.',
    coolDown: [
      '5-10 minutes gentle stretching routine',
      'Child\'s pose - 60 seconds',
      'Pigeon pose (hip stretch) - 45 seconds each side',
      'Hamstring stretch - 30 seconds each leg',
      'Quad stretch - 30 seconds each leg',
      'Shoulder and neck stretches',
      'Finish with 5 minutes meditation or deep breathing',
    ],
    tips: [
      'This workout is about movement quality, not intensity',
      'Pain is not the goal - you should feel gentle stretching and activation',
      'Perfect for rest days, injury recovery, or deload weeks',
      'Focus on breathing and mind-muscle connection',
      'Listen to your body - skip anything that aggravates an injury',
    ],
  },

  'Classic Push Workout': {
    warmUp: [
      '5-7 minutes light cardio',
      'Shoulder mobility: arm circles, band pull-aparts, wall slides',
      'Push-up progression: wall push-ups × 10, incline push-ups × 5',
      'Bench press pyramid: bar × 15, 40% × 10, 60% × 5',
    ],
    restPeriods: 'Main compound lifts: 2-3 minutes. Isolation work: 90 seconds. Finishers: 60 seconds.',
    coolDown: [
      '5 minutes walking',
      'Doorway chest stretch - 45 seconds each side',
      'Overhead tricep stretch',
      'Cross-body shoulder stretch',
      'Behind-back shoulder stretch',
    ],
    tips: [
      'Full lockout on presses - don\'t short-change the top',
      'Control the eccentric (lowering phase) - count to 2',
      'Flare elbows on flyes, tuck on presses',
      'Save the ego - perfect form builds better physiques than sloppy heavy weight',
    ],
  },

  'Classic Pull Workout': {
    warmUp: [
      '5-7 minutes rowing machine or light cardio',
      'Scapular pull-ups (hanging and squeezing shoulder blades)',
      'Band pull-aparts - 20 reps',
      'Dead hangs from pull-up bar - 2 × 20 seconds',
      'Deadlift warm-up: bar × 10, 40% × 8, 60% × 5',
    ],
    restPeriods: 'Deadlifts: 3-4 minutes. Pull-ups/rows: 2-3 minutes. Curls and accessories: 90 seconds.',
    coolDown: [
      '5 minutes walking',
      'Lat stretches - reach overhead and lean side to side',
      'Doorway chest stretch (counteracts pulling)',
      'Bicep stretch (arm extended, palm up against wall)',
      'Cat-cow stretch for spine decompression',
    ],
    tips: [
      'Deadlifts: push the floor away, keep bar close to shins',
      'Every pull should initiate with shoulder blade retraction',
      'Vertical pulls (pull-ups, lat pulldowns) for width',
      'Horizontal pulls (rows) for thickness',
      'Curls: no swinging - if you have to swing, the weight is too heavy',
    ],
  },

  'Classic Leg Workout': {
    warmUp: [
      '5-10 minutes bike or brisk walking',
      'Leg swings: forward/back and side-to-side (10 each leg)',
      'Bodyweight squats - 15 reps, focus on depth',
      'Walking lunges - 10 each leg',
      'Squat warm-up sets: bar × 10, 40% × 8, 60% × 5',
    ],
    restPeriods: 'Squats and Romanian deadlifts: 3-4 minutes. Accessory work: 90-120 seconds. Calves: 60 seconds.',
    coolDown: [
      '5-7 minutes easy walking (do NOT sit immediately after leg day)',
      'Standing quad stretch - 30 seconds each leg',
      'Hamstring stretch (toe touch or lying) - 30 seconds each',
      'Pigeon pose for hip flexors - 45 seconds each side',
      'Figure-4 stretch (glutes) - 30 seconds each side',
      'Calf stretch against wall - 30 seconds each leg',
    ],
    tips: [
      'Squat depth: hip crease below knee (if mobility allows)',
      'Romanian deadlifts: push hips back, slight knee bend, feel hamstring stretch',
      'Leg press: feet shoulder-width, full ROM without butt lifting off pad',
      'Walking lunges: long stride, knee shouldn\'t pass toes too much',
      'You will be sore tomorrow - embrace it, it means growth',
    ],
  },

  'Advanced Chest & Triceps Blast': {
    warmUp: [
      '7-10 minutes light cardio with gradual intensity increase',
      'Rotator cuff activation: band external rotations',
      'Push-ups - 2 sets of 10-15 reps',
      'Extensive bench press warm-up: bar × 15, 40% × 12, 60% × 8, 70% × 5',
    ],
    restPeriods: 'Heavy bench press: 3-4 minutes. Hypertrophy work: 90-120 seconds. Dropsets: minimal (10-20 sec).',
    coolDown: [
      '5 minutes walking',
      'Doorway chest stretch (deep stretch) - 60 seconds each side',
      'Overhead tricep stretch - 45 seconds each arm',
      'Cross-body shoulder stretch',
      'Pec minor stretch (arm at 90° against doorframe)',
    ],
    tips: [
      'Dropsets are brutal - have weights ready before starting',
      'Rest-pause technique on final sets for maximum pump',
      'Dips: lean forward for chest, upright for triceps',
      'Close-grip bench: grip just inside shoulder width (not super narrow)',
      'This is a volume workout - fueling and recovery are crucial',
      'Track your dropset weights to ensure progressive overload',
    ],
  },

  'Back & Biceps Builder': {
    warmUp: [
      '7-10 minutes rowing machine (perfect for back activation)',
      'Cat-cow stretches for spinal mobility',
      'Scapular pull-ups - hang and squeeze shoulder blades (2 sets of 10)',
      'Band pull-aparts - 20 reps',
      'Dead hangs from bar - 2 × 30 seconds',
      'Deadlift warm-up pyramid: bar × 10, 40% × 8, 60% × 5',
    ],
    restPeriods: 'Deadlifts: 3-4 minutes. Compound pulls (rows, pull-ups): 2-3 minutes. Isolation work: 90 seconds. Bicep dropsets: 10-20 seconds.',
    coolDown: [
      '5-7 minutes easy walking',
      'Lat stretches - reach overhead and lean side to side (45 seconds each)',
      'Doorway chest stretch (counteracts all the pulling) - 30 seconds each side',
      'Bicep stretch - arm extended against wall, palm up (30 seconds each)',
      'Spinal decompression - hang from bar or child\'s pose (60 seconds)',
      'Neck stretches - gentle side-to-side',
    ],
    tips: [
      'Deadlifts first when you\'re fresh - perfect form is non-negotiable',
      'Every pulling movement starts with shoulder blade retraction',
      'Pull-ups: chin over bar, controlled descent (no dropping)',
      'Rows: pull to lower chest/upper abs for maximum back thickness',
      'Bicep work: if you\'re swinging, the weight is too heavy - ego check',
      'Squeeze hard at peak contraction on all curls - mind-muscle connection',
      'Dropsets at the end will destroy your biceps (in the best way)',
      'Face pulls are mandatory - rear delts and posture health',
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
