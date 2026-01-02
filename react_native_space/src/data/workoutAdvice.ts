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

export const WORKOUT_ADVICE: WorkoutAdviceMap = {
  // ==================== REPSETGO WORKOUTS ====================
  
  'Power Builder': {
    warmUp: [
      '8-10 minutes rowing machine at moderate intensity',
      'Barbell-only warm-up: Empty bar squats (2×10), bench press (2×10), rows (2×10)',
      'Dynamic hip stretches: Hip circles, leg swings (front/back and side-to-side)',
      'Specific warm-up sets: 50% × 8 reps, 70% × 5 reps, 80% × 3 reps for each main lift'
    ],
    restPeriods: "Main lifts: 3-4 minutes (you're going heavy!). Accessory work: 2 minutes. Dropsets: 10-20 seconds between drops.",
    coolDown: [
      '5-7 minutes walking or light cycling to bring heart rate down',
      'Foam roll quads, hamstrings, and upper back (60 seconds each)',
      'Static stretches focusing on hip flexors and chest'
    ],
    tips: [
      'Focus on explosive power in the concentric (lifting) phase',
      'Control the eccentric (lowering) phase - 2-3 seconds',
      'Use lifting straps for deadlifts if grip is failing before your back',
      'Chalk up for heavy sets - better grip = more weight moved safely'
    ]
  },

  // Add a default fallback
  'Default Workout': {
    warmUp: [
      '5-10 minutes light cardio',
      'Dynamic stretches for major muscle groups',
      'Practice movements with light weight'
    ],
    restPeriods: '60-90 seconds between sets',
    coolDown: [
      '5 minutes light walking',
      'Static stretches for worked muscles'
    ],
    tips: [
      'Focus on proper form',
      'Stay hydrated',
      'Listen to your body'
    ]
  }
};

