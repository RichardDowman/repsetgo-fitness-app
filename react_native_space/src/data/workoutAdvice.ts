// Workout advice and notes for pre-made workouts
export interface WorkoutAdvice {
  warmUp: string[];
  coolDown: string[];
  restPeriods: string;
  tips: string[];
  stretches?: string[];
}

export const WORKOUT_ADVICE: { [key: string]: WorkoutAdvice } = {
  // BEGINNER STRENGTH BUILDER PROGRAM
  'full_body_foundation': {
    warmUp: [
      '5-10 minutes light cardio (walking, cycling, or rowing)',
      'Dynamic stretches: Arm circles, leg swings, torso twists',
      'Practice movement patterns with bodyweight first',
    ],
    restPeriods: '60-90 seconds between sets',
    coolDown: [
      '5 minutes walking to lower heart rate',
      'Static stretches for major muscle groups (hold 30 seconds each)',
      'Focus on chest, shoulders, quads, and hamstrings',
    ],
    tips: [
      'Focus on proper form over heavy weight',
      'Start with lighter weights and gradually increase',
      'Keep your core engaged throughout all exercises',
      'Breathe properly: exhale on exertion, inhale on release',
    ],
    stretches: ['Cat-Cow Stretch', 'Quad Stretch', 'Hamstring Stretch', 'Chest Opener'],
  },
  'upper_body_basics': {
    warmUp: [
      '5 minutes light cardio focusing on upper body (arm circles, shadow boxing)',
      'Shoulder mobility: Band pull-aparts, shoulder dislocations',
      'Light sets of push-ups and rows (5-10 reps)',
    ],
    restPeriods: '60-90 seconds between sets',
    coolDown: [
      '5 minutes light cardio cooldown',
      'Stretch shoulders, chest, biceps, and triceps',
      'Doorway chest stretch (hold 30-60 seconds)',
    ],
    tips: [
      'Keep shoulders back and down during all pressing movements',
      'Maintain a neutral spine during rows',
      'Don\'t lock out elbows completely on presses',
      'Control the weight on the way down (eccentric phase)',
    ],
    stretches: ['Shoulder Stretch', 'Tricep Stretch', 'Chest Stretch', 'Upper Back Stretch'],
  },
  'lower_body_essentials': {
    warmUp: [
      '5-10 minutes cardio (cycling, stair climbing, or elliptical)',
      'Leg swings (forward/back and side-to-side)',
      'Bodyweight squats and lunges (2 sets of 10)',
      'Hip circles and ankle mobility',
    ],
    restPeriods: '90-120 seconds between sets (legs need more recovery)',
    coolDown: [
      '5-10 minutes walking or light cycling',
      'Quad, hamstring, calf, and hip flexor stretches',
      'Foam roll if available (quads, IT band, hamstrings)',
    ],
    tips: [
      'Keep knees tracking over toes during squats and lunges',
      'Maintain neutral spine throughout all exercises',
      'Push through heels, not toes',
      'Go to full depth if mobility allows (below parallel)',
    ],
    stretches: ['Quad Stretch', 'Hamstring Stretch', 'Calf Stretch', 'Hip Flexor Stretch', 'Glute Stretch'],
  },

  // HYPERTROPHY BUILDER PROGRAM
  'push_day_chest_shoulders_triceps': {
    warmUp: [
      '5-7 minutes cardio with increasing intensity',
      'Rotator cuff activation: Band external rotations (2 sets of 15)',
      'Light dumbbell presses and lateral raises (2 sets of 12)',
    ],
    restPeriods: '60-90 seconds for compound movements, 45-60 seconds for isolation',
    coolDown: [
      '5 minutes light cardio',
      'Thorough chest, shoulder, and tricep stretching',
      'PNF stretching for chest and shoulders',
    ],
    tips: [
      'Focus on time under tension (slow eccentrics)',
      'Squeeze and hold at peak contraction',
      'Full range of motion on all exercises',
      'Mind-muscle connection is key for hypertrophy',
    ],
    stretches: ['Chest Doorway Stretch', 'Shoulder Stretch', 'Tricep Overhead Stretch'],
  },
  'pull_day_back_biceps': {
    warmUp: [
      '5 minutes rowing machine or pull-up bar hangs',
      'Band pull-aparts and face pulls (2 sets of 15)',
      'Light lat pulldowns (2 sets of 12)',
    ],
    restPeriods: '60-90 seconds for compound movements, 45-60 seconds for isolation',
    coolDown: [
      '5 minutes light cardio',
      'Lat stretches, bicep stretches, and upper back foam rolling',
    ],
    tips: [
      'Lead with elbows, not hands, on rowing movements',
      'Retract shoulder blades at the start of each pull',
      'Avoid using momentum - control the weight',
      'Full stretch at the bottom of each rep',
    ],
    stretches: ['Lat Stretch', 'Bicep Stretch', 'Upper Back Stretch'],
  },
  'leg_day_quads_glutes_hamstrings': {
    warmUp: [
      '7-10 minutes cycling or stair climbing',
      'Hip mobility drills: 90/90 hip switches, frog pumps',
      'Goblet squats (2 sets of 10)',
      'Glute activation: Banded walks, bridges',
    ],
    restPeriods: '2-3 minutes for heavy compounds, 90 seconds for isolation',
    coolDown: [
      '10 minutes walking or cycling',
      'Comprehensive lower body stretching routine',
      'Foam roll quads, hamstrings, glutes, and IT band',
    ],
    tips: [
      'Brace core before each heavy rep',
      'Drive through full foot, not just toes',
      'Keep tension on muscles throughout the set',
      'Use lifting belt for heavy squats and deadlifts',
    ],
    stretches: ['Quad Stretch', 'Hamstring Stretch', 'Glute Stretch', 'Hip Flexor Stretch', 'Calf Stretch', 'IT Band Stretch'],
  },

  // POWERLIFTING PROTOCOL PROGRAM
  'squat_focus': {
    warmUp: [
      '10 minutes cardio + dynamic stretching',
      'Hip mobility: Deep bodyweight squats, cossack squats',
      'Bar-only squats: 2 sets of 5',
      'Warm-up sets: 50%, 65%, 75% of working weight',
    ],
    restPeriods: '3-5 minutes between heavy working sets',
    coolDown: [
      '10 minutes walking',
      'Extended lower body stretching (hold 60+ seconds)',
      'Foam rolling: IT band, quads, hip flexors',
    ],
    tips: [
      'Brace core hard before unracking the bar',
      'Break at hips and knees simultaneously',
      'Drive up explosively but controlled',
      'Film your lifts to check form',
      'Use safety bars/pins when training near max',
    ],
    stretches: ['Deep Squat Hold', 'Hip Flexor Stretch', 'Quad Stretch', 'Hamstring Stretch', 'Ankle Mobility Drills'],
  },
  'bench_press_focus': {
    warmUp: [
      '5-7 minutes light cardio',
      'Shoulder mobility: Band dislocations, wall slides',
      'Push-ups: 2 sets of 10',
      'Bar-only bench: 2 sets of 8',
      'Warm-up sets: 50%, 65%, 75% of working weight',
    ],
    restPeriods: '3-5 minutes between heavy working sets',
    coolDown: [
      '5 minutes light cardio',
      'Chest, shoulder, and lat stretching',
      'Light band pull-aparts (100 reps)',
    ],
    tips: [
      'Retract and depress shoulder blades',
      'Create leg drive through planted feet',
      'Touch chest in the same spot every rep',
      'Use spotter for max effort sets',
      'Keep wrists straight, not bent back',
    ],
    stretches: ['Chest Doorway Stretch', 'Shoulder Stretch', 'Lat Stretch', 'Tricep Stretch'],
  },
  'deadlift_focus': {
    warmUp: [
      '10 minutes cardio + dynamic stretching',
      'Hip hinge practice with PVC pipe',
      'Cat-cow spine mobility',
      'Glute bridges: 2 sets of 15',
      'Warm-up pulls: 50%, 65%, 75% of working weight',
    ],
    restPeriods: '3-5 minutes between heavy working sets',
    coolDown: [
      '10 minutes walking',
      'Lower back, hamstring, and hip stretching',
      'Decompression hangs from pull-up bar (60 seconds)',
    ],
    tips: [
      'Set up with bar over mid-foot',
      'Create tension before pulling ("bend the bar")',
      'Keep bar close to body throughout lift',
      'Lock out hips and knees simultaneously at top',
      'Lower the bar under control',
    ],
    stretches: ['Hamstring Stretch', 'Hip Flexor Stretch', 'Lower Back Stretch', 'Glute Stretch'],
  },

  // GENERAL CARDIO/STRETCHING WORKOUTS
  'cardio_hiit': {
    warmUp: [
      '5 minutes light cardio at 50-60% max heart rate',
      'Dynamic stretches: High knees, butt kicks, leg swings',
      'Practice intervals at 70% intensity',
    ],
    restPeriods: '30-90 seconds between HIIT intervals',
    coolDown: [
      '5-10 minutes walking or slow jogging',
      'Full body stretching routine',
      'Focus on hip flexors, quads, hamstrings, calves',
    ],
    tips: [
      'Start with shorter intervals if new to HIIT',
      'Monitor heart rate recovery between sets',
      'Stay hydrated throughout workout',
      'Listen to your body - rest if needed',
    ],
    stretches: ['Quad Stretch', 'Hamstring Stretch', 'Calf Stretch', 'Hip Flexor Stretch'],
  },
  'steady_state_cardio': {
    warmUp: [
      '3-5 minutes very light cardio',
      'Gradually increase pace to target zone',
    ],
    restPeriods: 'N/A - maintain steady pace',
    coolDown: [
      '5-10 minutes gradually decreasing pace',
      'Walking until heart rate < 100 bpm',
      'Light stretching of lower body',
    ],
    tips: [
      'Stay in 60-70% max heart rate zone',
      'Focus on breathing rhythm',
      'Use talk test: should be able to hold conversation',
      'Stay hydrated, especially for sessions > 30 min',
    ],
    stretches: ['Calf Stretch', 'Quad Stretch', 'Hamstring Stretch'],
  },
  'flexibility_session': {
    warmUp: [
      '5-10 minutes light cardio to increase body temperature',
      'Never stretch cold muscles',
    ],
    restPeriods: '10-15 seconds between different stretches',
    coolDown: [
      'Gentle walking (2-3 minutes)',
      'Deep breathing exercises',
    ],
    tips: [
      'Hold each stretch for 30-60 seconds',
      'Breathe deeply - exhale into the stretch',
      'Never bounce or force a stretch',
      'Feel tension, not pain',
      'Perform 2-3 times per week for best results',
    ],
    stretches: [
      'Full Body Sequence:',
      '• Neck rolls and shoulder shrugs',
      '• Chest doorway stretch',
      '• Shoulder and tricep stretches', 
      '• Lat and oblique side bends',
      '• Seated hamstring stretch',
      '• Quad stretch (standing or lying)',
      '• Hip flexor lunge stretch',
      '• Glute figure-4 stretch',
      '• Calf stretch against wall',
      '• Child\'s pose (yoga)',
    ],
  },
};

// Function to get workout advice by name
export const getWorkoutAdvice = (workoutName: string): WorkoutAdvice | null => {
  // Normalize workout name (lowercase, replace spaces with underscores)
  const normalized = workoutName.toLowerCase().replace(/\s+/g, '_');
  return WORKOUT_ADVICE[normalized] || null;
};

// Function to get advice for RepSetGo program workouts
export const getRepSetGoAdvice = (weekNumber: number, dayNumber: number): WorkoutAdvice | null => {
  // Map week/day to workout type
  const workoutKey = `week_${weekNumber}_day_${dayNumber}`;
  
  // Default advice for RepSetGo workouts
  return {
    warmUp: [
      '5-10 minutes light cardio',
      'Dynamic stretches for today\'s muscle groups',
      'Practice movements with bodyweight or light weight',
    ],
    restPeriods: '60-90 seconds between sets',
    coolDown: [
      '5 minutes walking or light cardio',
      'Static stretches for worked muscle groups (hold 30 seconds)',
      'Foam rolling if available',
    ],
    tips: [
      'Focus on proper form and technique',
      'Progressive overload: increase weight gradually',
      'Track your workouts in the journal',
      'Ensure adequate nutrition and recovery',
    ],
  };
};
