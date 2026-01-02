// Comprehensive workout advice with specific guidance for each workout
export interface WorkoutAdvice {
  warmUp: string[];
  coolDown: string[];
  restPeriods: string;
  tips: string[];
  stretches?: string[];
}

export const WORKOUT_ADVICE: { [key: string]: WorkoutAdvice } = {
  // ==================== REPSETGO WORKOUTS ====================
  
  'Power Builder': {
    warmUp: [
      '8-10 minutes rowing machine at moderate intensity',
      'Barbell-only warm-up: Empty bar squats (2×10), bench press (2×10), rows (2×10)',
      'Dynamic hip stretches: Hip circles, leg swings (front/back and side-to-side)',
      'Specific warm-up sets: 50% × 8 reps, 70% × 5 reps, 80% × 3 reps for each main lift'
    ],
    restPeriods: 'Main lifts: 3-4 minutes (you\'re going heavy!). Accessory work: 2 minutes. Dropsets: 10-20 seconds between drops.',
    coolDown: [
      '5-7 minutes walking or light cycling to bring heart rate down',
      'Foam roll quads, hamstrings, and upper back (60 seconds each)',
      'Static stretches focusing on hip flexors and chest'
    ],
    tips: [
      'Dropsets are brutal - have the weights ready BEFORE you start',
      'For squats at 85% of 1RM, expect sets of 5 to be challenging but manageable',
      'Deadlifts at 90% for triples - focus on setup and explosive pull',
      'Keep the bar path vertical on bench press, no wasted energy',
      'This is a powerlifting-style workout - rest fully between sets'
    ],
    stretches: [
      'Hip Flexor Stretch - 60 seconds each side',
      'Quad Stretch - 45 seconds each side',
      'Chest Doorway Stretch - 60 seconds',
      'Lat Stretch - 45 seconds each side'
    ]
  },

  'Progressive Overload': {
    warmUp: [
      '5-7 minutes assault bike or light jogging',
      'Movement prep: Goblet squats (2×10), empty bar overhead press (2×10)',
      'Thoracic mobility: Cat-cow stretches (2×10), thoracic rotations (10 each side)',
      'Activation: Glute bridges (2×15), band pull-aparts (2×20)'
    ],
    restPeriods: 'Standard sets: 2-3 minutes. Dropsets: 15 seconds between drops. Aim for minimal rest on the drop sets to maximize metabolic stress.',
    coolDown: [
      '5 minutes walking with deep breathing',
      'Foam roll glutes, IT bands, and lats',
      'Stretching focus on hamstrings and shoulders'
    ],
    tips: [
      'Front squats hit quads harder - stay upright with elbows high',
      'The dropset at the end should be BRUTAL - that\'s the point!',
      'Romanian deadlifts: Feel the stretch in your hamstrings, don\'t round your back',
      'Pendlay rows are explosive - dead stop on floor between each rep',
      'Progressive overload means adding weight when sets feel "too easy"'
    ],
    stretches: [
      'Standing Hamstring Stretch - 60 seconds each leg',
      'Pigeon Pose - 90 seconds each side (hip opener)',
      'Shoulder Circles - 30 seconds forward, 30 seconds back',
      'Child\'s Pose - 90 seconds for full body recovery'
    ]
  },

  'Max Strength Protocol': {
    warmUp: [
      '10 minutes moderate cardio - keep it light, save energy for lifting',
      'Joint prep: Ankle circles, knee circles, hip openers, shoulder dislocations with band',
      'Neural activation: Box jumps (3×3) or medicine ball slams (3×5)',
      'Extensive specific warm-up: 40% × 5, 60% × 5, 75% × 3, 85% × 2, 90% × 1 for main lift'
    ],
    restPeriods: '4-5 FULL MINUTES between main lift sets. This is maximal strength work - you NEED complete recovery. 2-3 minutes for accessories.',
    coolDown: [
      '10 minutes very light cardio - just moving blood around',
      'Long static stretches - this was CNS intensive, help your body recover',
      'Consider contrast shower (hot/cold) post-workout'
    ],
    tips: [
      'Low reps (1-3) at 90-95% of 1RM - this is legitimate powerlifting programming',
      'Each rep should be explosive and perfect - stop if form breaks down',
      'Don\'t rush your rest periods - scroll social media if you need to kill time',
      'Sumo deadlifts engage more glutes/adductors than conventional',
      'Eat and sleep well - maximal strength requires maximal recovery',
      'Track your weights meticulously - small PRs matter at this intensity'
    ],
    stretches: [
      'Deep Glute Stretch - 90 seconds each side',
      'Spinal Decompression Hang - 60 seconds (just hang from pull-up bar)',
      'Hip Flexor Couch Stretch - 90 seconds each side',
      'Thoracic Extension Over Foam Roller - 2 minutes'
    ]
  },

  'Pump Chaser': {
    warmUp: [
      '5 minutes rowing at easy pace',
      'Chest and shoulder activation: Push-ups (2×10), band pull-aparts (2×20)',
      'Light incline pressing with just the bar (2×15)',
      'Arm circles and shoulder mobility work'
    ],
    restPeriods: '60-75 seconds between sets. Keep the blood pumping! This is hypertrophy volume work, not max strength.',
    coolDown: [
      '5 minutes walking',
      'Upper body focus: Pec stretches, doorway stretch, tricep stretch',
      'Arm stretches - your chest and arms will be pumped'
    ],
    tips: [
      'This workout is ALL about time under tension and the pump',
      'Incline work hits upper chest - underrated for chest development',
      'Push-ups to failure as a finisher - embrace the burn',
      'Squeeze and hold the contraction on flyes',
      'Mind-muscle connection is KEY - feel every rep in the target muscle',
      'Drop weights if needed to maintain perfect form'
    ],
    stretches: [
      'Pec Stretch Against Wall - 60 seconds each side',
      'Tricep Overhead Stretch - 45 seconds each arm',
      'Shoulder Blade Squeezes - 20 reps',
      'Cross-Body Shoulder Stretch - 30 seconds each side'
    ]
  },

  'Upper/Lower Split': {
    warmUp: [
      '7-8 minutes bike or elliptical',
      'Upper body specific: Band face pulls (2×15), light dumbbell presses (2×12)',
      'Shoulder warm-up: Arm circles forward and back (30 seconds each)',
      'Wrist prep: Wrist circles and stretches'
    ],
    restPeriods: '90 seconds between compound lifts. 60 seconds between isolation moves (curls, lateral raises).',
    coolDown: [
      '5 minutes easy cardio',
      'Upper back foam rolling',
      'Bicep and tricep stretches - these got worked today'
    ],
    tips: [
      'Dumbbell work allows independent arm development',
      'Wide grip pulldowns emphasize lats for width',
      'Lateral raises: slight lean forward, lead with elbows not hands',
      'Curls at the end: strict form, no swinging',
      'Rope tricep pushdowns: split the rope at bottom for extra squeeze'
    ],
    stretches: [
      'Lat Stretch (grab something overhead) - 60 seconds each side',
      'Bicep Wall Stretch - 45 seconds each arm',
      'Tricep Stretch - 45 seconds each arm',
      'Upper Back Cat Stretch - 60 seconds'
    ]
  },

  'Push/Pull/Legs - Push Day': {
    warmUp: [
      '5-7 minutes treadmill walk with incline',
      'Rotator cuff activation: Band external rotations (2×15 each side)',
      'Push-up variations: Regular (×10), diamond (×8), wide (×8)',
      'Light dumbbell presses (2×15 with 20-30% of working weight)'
    ],
    restPeriods: '2-3 minutes for heavy presses. 90 seconds for accessory pressing. 60 seconds for isolation (lateral raises, extensions).',
    coolDown: [
      '5 minutes slow walking',
      'Chest and shoulder stretches',
      'Tricep stretches'
    ],
    tips: [
      'PPL is high volume - manage fatigue across the week',
      'Decline cables hit lower chest effectively',
      'Push press uses leg drive - it\'s OK, that\'s the exercise',
      'Cable laterals maintain constant tension throughout movement',
      'JM Press is a hybrid - keep elbows in, feel it in triceps',
      'Overhead extension: full stretch at bottom, full lockout at top'
    ],
    stretches: [
      'Doorway Pec Stretch - 60 seconds',
      'Behind-Back Shoulder Stretch - 30 seconds each side',
      'Overhead Tricep Stretch - 45 seconds each arm',
      'Chest Opener (lying on foam roller) - 90 seconds'
    ]
  },

  'Athletic Performance': {
    warmUp: [
      '10 minutes dynamic warm-up: High knees, butt kicks, A-skips, B-skips',
      'Explosive prep: Pogo jumps (2×10), broad jumps (2×5)',
      'Olympic lift specific: Hang position holds, muscle cleans with PVC',
      'Progressive loading: Empty bar power cleans (3×3), build to 50% (2×2)'
    ],
    restPeriods: '3-4 minutes for power cleans (CNS demanding). 2 minutes for box jumps. 90 seconds for hang cleans and slams.',
    coolDown: [
      '10 minutes easy cardio - recover from the explosive work',
      'Hip and ankle mobility work',
      'Full body stretching with emphasis on hip flexors'
    ],
    tips: [
      'Power cleans are technical - speed under the bar is key',
      'Box jumps: focus on landing softly, it\'s eccentric work too',
      'Hang cleans from above knee - explosive hip extension',
      'Medicine ball slams: full body power, SLAM that ball',
      'Kettlebell swings: hip hinge, not a squat - explosive hips',
      'This workout builds explosive power for sports performance'
    ],
    stretches: [
      'Hip Flexor Stretch - 90 seconds each side',
      'Spiderman Stretch with Rotation - 60 seconds each side',
      'Ankle Mobility (toes to wall) - 45 seconds each ankle',
      'Couch Stretch - 90 seconds each side'
    ]
  },

  'Metabolic Conditioning': {
    warmUp: [
      '5 minutes easy rowing',
      'Movement prep: Inchworms (×10), world\'s greatest stretch (5 each side)',
      'Get heart rate up: Jumping jacks (×30), high knees (×30)',
      'Practice each movement at 50% intensity for 10-15 seconds'
    ],
    restPeriods: '45-60 seconds between exercises. This is conditioning work - keep moving! Heart rate should stay elevated.',
    coolDown: [
      '10 minutes MANDATORY cool-down - walk it out slowly',
      'Deep breathing exercises to bring heart rate down',
      'Full body light stretching'
    ],
    tips: [
      'This is a finisher workout - high intensity, metabolic stress',
      'Burpees: chest to ground, full hip extension at top',
      'Battle ropes: 30-45 second intervals, explosive movements',
      'Prowler push: low position, drive through legs',
      'Mountain climbers: keep hips low, rapid knee drive',
      'Sled push: lean into it, powerful strides',
      'Pace yourself - you should finish strong, not die halfway through'
    ],
    stretches: [
      'Child\'s Pose - 2 minutes (full body recovery)',
      'Cobra Stretch - 60 seconds',
      'Pigeon Pose - 90 seconds each side',
      'Seated Forward Fold - 90 seconds'
    ]
  },

  'Full Body Basics': {
    warmUp: [
      '5-7 minutes light cardio - bike or elliptical',
      'Bodyweight movement prep: Air squats (×15), push-ups (×10), jumping jacks (×20)',
      'Joint mobility: Ankle circles, hip circles, arm circles',
      'Goblet squat hold (×2 for 20 seconds) to open up hips'
    ],
    restPeriods: '90 seconds between exercises. This is a beginner-friendly full body workout with moderate intensity.',
    coolDown: [
      '5 minutes easy walking',
      'Gentle stretching focusing on areas that feel tight',
      'Plank hold for 30 seconds as a core finisher'
    ],
    tips: [
      'Perfect workout for beginners or returning after time off',
      'Goblet squats: hold dumbbell at chest, elbows inside knees at bottom',
      'Inverted rows: horizontal pull, great back builder',
      'Dumbbell pressing allows natural shoulder path',
      'Plank: straight line from head to heels, engage everything',
      'Focus on movement quality - building good habits now'
    ],
    stretches: [
      'Standing Quad Stretch - 30 seconds each leg',
      'Hamstring Stretch - 30 seconds each leg',
      'Chest Stretch - 30 seconds',
      'Shoulder Rolls - 20 forward, 20 backward'
    ]
  },

  'Introduction to Dropsets': {
    warmUp: [
      '5 minutes bike at easy pace',
      'Machine-specific warm-up with light weight (2×15 on each machine)',
      'Movement patterns: Practice loading/unloading weights quickly',
      'Mental prep: Visualize the dropsets - you\'ll be moving fast'
    ],
    restPeriods: '90-120 seconds between standard sets. Dropsets: 10-15 seconds MAX between weight changes - have everything ready!',
    coolDown: [
      '5-7 minutes light cardio',
      'Leg stretching - your muscles will be fatigued and pumped',
      'Hydrate well - dropsets are metabolically demanding'
    ],
    tips: [
      'Dropsets 101: Take a set to failure, immediately reduce weight, continue to failure',
      'Leg press dropsets: Have weights stripped and ready to go',
      'Chest press machine: Use weight stack pin for instant changes',
      'Lat pulldown: Quick pin changes keep muscles under tension',
      'Cables and curls: Drop 2-3 plates/25-30% each time',
      'This workout teaches the dropset technique - it\'s intense!'
    ],
    stretches: [
      'Quad Stretch - 45 seconds each leg',
      'Hamstring Stretch - 45 seconds each leg',
      'Calf Stretch - 30 seconds each leg',
      'Hip Flexor Stretch - 45 seconds each side'
    ]
  },

  'Beginner Supersets': {
    warmUp: [
      '5-7 minutes elliptical or bike',
      'Leg-specific warm-up: Bodyweight squats (×15), lunges (×10 each leg)',
      'Arm warm-up with light weights: Curls and pushdowns (2×12)',
      'Practice supersetting: Move between exercises quickly'
    ],
    restPeriods: 'Within supersets: 10-15 seconds to switch exercises. Between supersets: 90-120 seconds. Keep it moving!',
    coolDown: [
      '5 minutes walking',
      'Stretch quads, hamstrings, and arms',
      'Light foam rolling if available'
    ],
    tips: [
      'Supersets 101: Two exercises back-to-back with minimal rest',
      'Leg extension + leg curl: Quads then hamstrings - antagonist pairing',
      'Curls + pushdowns: Biceps then triceps - opposing muscle groups',
      'Lateral + rear delt: Complete shoulder development',
      'Set up both stations before starting - don\'t waste time',
      'These pairings allow one muscle to rest while working the other'
    ],
    stretches: [
      'Quad Stretch - 40 seconds each leg',
      'Hamstring Stretch - 40 seconds each leg',
      'Bicep Wall Stretch - 30 seconds each arm',
      'Tricep Overhead Stretch - 30 seconds each arm'
    ]
  },

  // ==================== BEGINNER STRENGTH BUILDER PROGRAM ====================
  
  'Full Body A': {
    warmUp: [
      '5-8 minutes light cardio (treadmill walk with incline or bike)',
      'Squat mobility: Bodyweight squats (2×10), squat holds (2×20 seconds)',
      'Pressing prep: Push-ups (2×8), shoulder circles',
      'Specific warm-up: 50% of working weight for 8 reps on squat and bench'
    ],
    restPeriods: '90-120 seconds between squat and bench press sets. 60-90 seconds for rows and planks.',
    coolDown: [
      '5 minutes easy walking',
      'Hip and chest stretches',
      'Core breathing exercises'
    ],
    tips: [
      'Foundation day - nail the form on squats and bench',
      'Squats: Break at hips and knees simultaneously, chest up',
      'Bench: Arch your back, plant feet, control the descent',
      'Rows: Pull to lower chest, squeeze shoulder blades',
      'Plank: Don\'t let hips sag - engage glutes and core',
      'Start conservative - you have 6 weeks to build strength'
    ],
    stretches: [
      'Hip Flexor Stretch - 60 seconds each side',
      'Chest Doorway Stretch - 60 seconds',
      'Quad Stretch - 45 seconds each leg',
      'Cat-Cow Stretch - 10 reps'
    ]
  },

  'Full Body B': {
    warmUp: [
      '5-8 minutes rowing machine',
      'Deadlift prep: Hip hinges with PVC or light bar (2×10)',
      'Shoulder warm-up: Empty bar overhead press (2×10)',
      'Glute activation: Glute bridges (2×15)'
    ],
    restPeriods: '2-3 minutes for deadlifts (they\'re CNS intensive). 90 seconds for OHP. 60 seconds for goblet squats and face pulls.',
    coolDown: [
      '5 minutes walking',
      'Hamstring and shoulder stretches',
      'Light spinal mobility work'
    ],
    tips: [
      'Deadlifts: Hinge at hips, not back - imagine pushing floor away',
      'OHP: Full lockout overhead, don\'t hyperextend back',
      'Goblet squats: Great for hip mobility and quad development',
      'Face pulls: Critical for shoulder health - don\'t skip these!',
      'Keep your core braced on all standing lifts'
    ],
    stretches: [
      'Standing Hamstring Stretch - 60 seconds each leg',
      'Shoulder Stretch - 30 seconds each side',
      'Glute Stretch - 60 seconds each side',
      'Spinal Twist - 30 seconds each side'
    ]
  },

  'Full Body C': {
    warmUp: [
      '5-8 minutes elliptical or bike',
      'Movement variety prep: Squats (×10), lunges (×8 each leg)',
      'Upper body: Light DB presses (2×12), band pull-aparts (2×15)',
      'Core activation: Dead bugs (×10), bird dogs (×8 each side)'
    ],
    restPeriods: '90-120 seconds for squats. 75 seconds for DB bench. 60 seconds for pulldowns and curls.',
    coolDown: [
      '5 minutes walking',
      'Full body stretching',
      'Gratitude moment - you just completed workout 3 of the week!'
    ],
    tips: [
      'Third workout of the week - quality over heroics',
      'DB bench: Full range of motion, stretch at bottom',
      'Lat pulldown: Pull to upper chest, lean back slightly',
      'Leg curls: Controlled tempo, squeeze at top',
      'Consistency over intensity - showing up is 80% of the battle'
    ],
    stretches: [
      'Full Body Stretch - Child\'s Pose - 90 seconds',
      'Lat Stretch - 45 seconds each side',
      'Hamstring Stretch - 60 seconds each leg',
      'Shoulder Circles - 30 seconds'
    ]
  },

  'Full Body A - Final Test': {
    warmUp: [
      '10 minutes progressive cardio - start easy, build to moderate',
      'Comprehensive warm-up: This is test day - prepare thoroughly',
      'Mental preparation: Visualize your lifts',
      'Extended specific warm-up: 40%, 60%, 80% for 5, 3, 1 reps'
    ],
    restPeriods: '3-4 minutes between attempts. This is test day - take your time, execute perfectly.',
    coolDown: [
      '10 minutes easy cardio - celebrate what you built over 6 weeks!',
      'Long stretching session',
      'Reflect on your progress - you\'ve earned this!'
    ],
    tips: [
      'Week 6 test week - show yourself what you can do!',
      'Attempt PRs on squat and bench - you\'ve been training for this',
      'Perfect form still matters - no red lights!',
      'Trust your training - you\'re stronger than week 1',
      'This is validation of 6 weeks of hard work'
    ],
    stretches: [
      'Victory Stretches - Take your time!',
      'Hip Flexor Stretch - 90 seconds each side',
      'Chest Stretch - 90 seconds',
      'Full Body Feel-Good Stretches - You earned this!'
    ]
  },

  'Full Body B - Final Test': {
    warmUp: [
      '10 minutes cardio',
      'Deadlift-specific preparation - this is your moment',
      'Mental focus: Visualize perfect setup and execution',
      'Progressive warm-up to test attempt'
    ],
    restPeriods: '4-5 minutes between deadlift attempts. 3 minutes for OHP test. You\'ve got time - use it.',
    coolDown: [
      '10 minutes walking',
      'Full recovery protocol',
      'Journal your final numbers - compare to week 1!'
    ],
    tips: [
      'Final test day - make it count!',
      'Deadlift PR attempt - trust your setup',
      'OHP test - full lockout, no press-outs',
      'You\'ve been building to this all program',
      'Whatever you lift today is a PR for this program!'
    ],
    stretches: [
      'Hamstring Stretch - 90 seconds each leg',
      'Shoulder and Lat Stretch - 90 seconds',
      'Hip Openers - Take your time',
      'Celebration Stretches - You did it!'
    ]
  },

  'Full Body C - Celebration': {
    warmUp: [
      '5-8 minutes easy cardio',
      'Movement quality focus - celebrate good movement',
      'Fun warm-up - you completed the program!'
    ],
    restPeriods: '60-90 seconds - keep it light, this is a victory lap.',
    coolDown: [
      '10 minutes walking',
      'Full stretching routine',
      'Program complete - plan your next training phase!'
    ],
    tips: [
      'Celebration workout - lighter volume, feel good',
      'Reflect on 6 weeks of consistent training',
      'You showed up 3x/week for 6 weeks - that\'s 18 workouts!',
      'Compare your strength to week 1 - proud of yourself?',
      'This is the END of beginner - you\'re intermediate now!',
      'Take a deload week, then start your next program'
    ],
    stretches: [
      'Full Body Relaxation Stretches',
      'Feel-Good Stretches - 2 minutes each area',
      'Program Complete Celebration!'
    ]
  },

  // ==================== HYPERTROPHY BUILDER PROGRAM ====================
  
  'Push Day': {
    warmUp: [
      '7-10 minutes cardio',
      'Shoulder and chest activation: Band work, push-up variations',
      'Rotator cuff prep: Light external rotations',
      'Pressing warm-up with light DBs'
    ],
    restPeriods: '90-120 seconds for heavy pressing. 60-75 seconds for isolation work.',
    coolDown: [
      '5 minutes walking',
      'Upper body stretching',
      'Shoulder mobility work'
    ],
    tips: [
      'Push day volume - high sets for hypertrophy',
      'Incline work emphasizes upper chest',
      'Cable flyes: constant tension throughout movement',
      'Lateral raises: control the eccentric (lowering)',
      'Tricep work to failure - safe to push limits here'
    ],
    stretches: [
      'Chest Doorway Stretch - 60 seconds',
      'Tricep Stretch - 45 seconds each arm',
      'Shoulder Stretch - 45 seconds each side',
      'Upper Back Cat Stretch - 60 seconds'
    ]
  },

  'Pull Day': {
    warmUp: [
      '7-10 minutes rowing machine',
      'Back activation: Band pull-aparts, face pulls',
      'Lat engagement: Scapular pull-ups or dead hangs',
      'Light rowing movements'
    ],
    restPeriods: '90-120 seconds for rows. 75 seconds for pulldowns. 60 seconds for curls.',
    coolDown: [
      '5 minutes walking',
      'Lat and bicep stretches',
      'Spinal decompression work'
    ],
    tips: [
      'Pull day - back thickness and width',
      'Barbell rows: Explosive pull, controlled descent',
      'Lat pulldowns: Pull to upper chest, squeeze lats',
      'Seated rows: Think elbows back, not hands',
      'Hammer curls hit brachialis - important for arm size'
    ],
    stretches: [
      'Lat Stretch Overhead - 60 seconds each side',
      'Bicep Wall Stretch - 45 seconds each arm',
      'Upper Back Stretch - 60 seconds',
      'Spinal Twist - 45 seconds each side'
    ]
  },

  'Leg Day': {
    warmUp: [
      '10 minutes bike or elliptical',
      'Hip mobility: Hip circles, leg swings, 90/90 stretches',
      'Glute activation: Glute bridges (2×15), clamshells (2×15)',
      'Squat pattern: Bodyweight squats (2×15), goblet squat holds'
    ],
    restPeriods: '2-3 minutes for squats. 90 seconds for RDLs. 75 seconds for leg press. 60 seconds for accessories.',
    coolDown: [
      '10 minutes walking - leg day earned it!',
      'Comprehensive leg stretching',
      'Foam roll quads, hamstrings, glutes, IT bands'
    ],
    tips: [
      'Leg day volume - prepare for DOMS',
      'Squats: Deep as your mobility allows safely',
      'RDLs: Hip hinge, feel hamstring stretch',
      'Leg press: Full range, don\'t round lower back',
      'Leg curls: Slow and controlled',
      'High volume = high growth - embrace the pump!'
    ],
    stretches: [
      'Quad Stretch - 90 seconds each leg',
      'Hamstring Stretch - 90 seconds each leg',
      'Pigeon Pose - 2 minutes each side',
      'Hip Flexor Stretch - 90 seconds each side',
      'Calf Stretch - 60 seconds each leg'
    ]
  },

  'Push Day - Peak Week': {
    warmUp: [
      '10 minutes progressive cardio',
      'Thorough shoulder and chest preparation',
      'Mental focus - peak week, give it everything'
    ],
    restPeriods: '2-3 minutes - this is peak volume week.',
    coolDown: [
      '7-10 minutes recovery cardio',
      'Extended stretching',
      'Recovery focus - you\'re at peak stress'
    ],
    tips: [
      'Peak week - highest volume of the program',
      'Manage fatigue - perfect form still matters',
      'Push hard but don\'t injure yourself',
      'This is the climax - next week is testing',
      'Sleep and nutrition are CRITICAL this week'
    ],
    stretches: [
      'Extended Upper Body Stretching - 90 seconds each',
      'Mobility work for recovery',
      'Consider massage or extra recovery work'
    ]
  },

  'Pull Day - Peak Week': {
    warmUp: [
      '10 minutes cardio',
      'Comprehensive back activation',
      'Mental preparation for high volume'
    ],
    restPeriods: '2-3 minutes between sets.',
    coolDown: [
      '10 minutes easy cardio',
      'Full back and arm stretching',
      'Recovery focus'
    ],
    tips: [
      'Peak week - maximum back volume',
      'Form over ego - protect your lower back',
      'Pull hard but pull smart',
      'You\'re close to the end - finish strong!'
    ],
    stretches: [
      'Comprehensive Lat Stretches',
      'Spinal Decompression',
      'Full Upper Body Mobility Work'
    ]
  },

  'Leg Day - Peak Week': {
    warmUp: [
      '10-12 minutes cardio and mobility',
      'Extensive hip and ankle preparation',
      'Mental prep for brutal leg volume'
    ],
    restPeriods: '2-3 minutes for main lifts.',
    coolDown: [
      '10-15 minutes MANDATORY walking cool-down',
      'Extended leg stretching',
      'Foam rolling everything'
    ],
    tips: [
      'Peak week leg day - this will be HARD',
      'High volume squatting - protect your back',
      'This is the culmination of the program',
      'Next week you show what you built!',
      'Recovery is now your second job'
    ],
    stretches: [
      'Extended Lower Body Stretching - 2 minutes each area',
      'Hip Mobility Work',
      'Foam Roll Everything - You\'ve Earned It!'
    ]
  },

  // ==================== POWERLIFTING PROTOCOL PROGRAM ====================
  
  'Squat Focus': {
    warmUp: [
      '10 minutes cardio - stay warm, save energy',
      'Hip and ankle mobility work',
      'Squat specificity: Bar-only squats (2×10), then progressive loading',
      'Extensive warm-up: 40%, 60%, 75%, 85% for 5, 5, 3, 1 reps'
    ],
    restPeriods: '4-5 minutes between heavy squat sets. 3 minutes for front squats. 2 minutes for accessories.',
    coolDown: [
      '10 minutes walking',
      'Hip and quad stretching',
      'Leg recovery focus'
    ],
    tips: [
      'Squat focus day - this is your main competition lift',
      'Heavy singles or triples - perfect form every rep',
      'Front squats as accessory - builds quad strength',
      'Leg press for volume without spinal loading',
      'This is powerlifting - rest fully, lift maximally'
    ],
    stretches: [
      'Deep Quad Stretch - 90 seconds each leg',
      'Hip Flexor Couch Stretch - 2 minutes each side',
      'Glute Stretch - 90 seconds each side',
      'Ankle Mobility Work - 60 seconds each'
    ]
  },

  'Bench Focus': {
    warmUp: [
      '8-10 minutes cardio',
      'Shoulder health: Band pull-aparts, face pulls, dislocations',
      'Bench specific: Bar only (2×10), progressive loading',
      'Extended warm-up: 40%, 60%, 75%, 85%, 90% building to working weight'
    ],
    restPeriods: '4-5 minutes for bench press singles/triples. 3 minutes for incline. 2 minutes for accessories.',
    coolDown: [
      '7-10 minutes light cardio',
      'Shoulder and chest stretching',
      'Pec minor stretches'
    ],
    tips: [
      'Bench focus - your competition bench press',
      'Spoto press builds pausing strength (critical for comp)',
      'Incline press for upper chest strength',
      'DB row for back thickness - protects shoulders',
      'Tricep work - lockout strength for bench'
    ],
    stretches: [
      'Pec Stretch - 90 seconds each side',
      'Shoulder Capsule Stretch - 60 seconds each',
      'Tricep Stretch - 60 seconds each arm',
      'Upper Back Stretch - 90 seconds'
    ]
  },

  'Deadlift Focus': {
    warmUp: [
      '10 minutes light cardio',
      'Spinal mobility: Cat-cow, bird-dog',
      'Hip hinge practice with PVC',
      'Deadlift warm-up: 40%, 60%, 75%, 85% for 5, 3, 2, 1 reps'
    ],
    restPeriods: '5 FULL MINUTES for heavy deadlifts. 3 minutes for deficit deads. 2 minutes for back work.',
    coolDown: [
      '10-15 minutes easy walking - decompress the spine',
      'Hamstring and glute stretching',
      'Spinal decompression work'
    ],
    tips: [
      'Deadlift focus - your competition deadlift',
      'Singles or doubles at 90%+ - this is as real as it gets',
      'Deficit deadlifts strengthen off the floor',
      'Pause squats for positional strength',
      'T-bar rows for back thickness',
      'Ab wheel for core - critical for heavy deads'
    ],
    stretches: [
      'Standing Hamstring Stretch - 2 minutes each leg',
      'Glute Stretch - 90 seconds each side',
      'Hip Flexor Stretch - 90 seconds each side',
      'Hang from Pull-up Bar - 90 seconds (spinal decompression)'
    ]
  },

  'Upper Power': {
    warmUp: [
      '8-10 minutes cardio',
      'Upper body general warm-up',
      'Overhead press prep: Shoulder mobility, band work',
      'Progressive loading on main movements'
    ],
    restPeriods: '3-4 minutes for OHP. 2-3 minutes for rows and pressing.',
    coolDown: [
      '7 minutes walking',
      'Upper body stretching',
      'Shoulder health focus'
    ],
    tips: [
      'Upper power day - overhead press and rowing emphasis',
      'OHP: Strict form, no leg drive',
      'Barbell rows: Explosive pull, powerful back',
      'DB bench for pressing volume',
      'Lateral raises for shoulder health and size'
    ],
    stretches: [
      'Shoulder Stretch - 60 seconds each side',
      'Lat Stretch - 60 seconds each side',
      'Upper Back Stretch - 60 seconds',
      'Chest Stretch - 60 seconds'
    ]
  },

  'Accessory Day': {
    warmUp: [
      '5-7 minutes easy cardio',
      'General mobility work',
      'Light activation of all muscle groups'
    ],
    restPeriods: '60-90 seconds - this is higher rep, hypertrophy-focused work.',
    coolDown: [
      '5-7 minutes walking',
      'Full body stretching',
      'Recovery focus'
    ],
    tips: [
      'Accessory day - build muscle to support the big lifts',
      'Higher rep ranges (8-12) for hypertrophy',
      'Focus on weak points in your lifts',
      'Hamstrings support deadlift lockout',
      'Biceps and rear delts for arm and shoulder health',
      'This work prevents imbalances and injuries'
    ],
    stretches: [
      'Full Body Stretching Routine',
      'Focus on any tight areas',
      'Recovery and mobility work'
    ]
  },

  'Squat Peak': {
    warmUp: [
      '12-15 minutes progressive cardio and mobility',
      'Extended squat-specific warm-up',
      'Mental preparation - this is peak week'
    ],
    restPeriods: '5+ minutes between heavy attempts - this is peak intensity.',
    coolDown: [
      '10-15 minutes walking',
      'Comprehensive lower body stretching',
      'Recovery is everything now'
    ],
    tips: [
      'Peak week squats - highest intensity of program',
      'Singles at 95%+ - trust your training',
      'Perfect form - imagine competition judges watching',
      'Deload week is coming - give everything now',
      'You\'ve been building to this all program'
    ],
    stretches: [
      'Extended Lower Body Stretching - 2+ minutes each area',
      'Hip Mobility Work',
      'Recovery Focus - Peak Week!'
    ]
  },

  'Bench Peak': {
    warmUp: [
      '10-12 minutes cardio',
      'Extensive shoulder preparation',
      'Mental focus - peak bench performance'
    ],
    restPeriods: '5+ minutes between heavy sets.',
    coolDown: [
      '10 minutes walking',
      'Shoulder and chest recovery work',
      'Ice if needed - peak stress week'
    ],
    tips: [
      'Peak week bench - showcase your pressing power',
      'Heavy singles - competition simulation',
      'Paused reps build strength off the chest',
      'Trust your technique - you\'ve practiced this',
      'Next week you show everyone what you can do!'
    ],
    stretches: [
      'Extended Upper Body Stretching',
      'Shoulder Mobility and Health',
      'Recovery Priority'
    ]
  },

  'Deadlift Peak': {
    warmUp: [
      '10-12 minutes easy cardio',
      'Comprehensive deadlift preparation',
      'Mental visualization - perfect setup and execution'
    ],
    restPeriods: '5+ minutes - these are near-maximal lifts.',
    coolDown: [
      '15 minutes easy walking - spine decompression',
      'Extended hamstring and hip stretching',
      'Full recovery protocol'
    ],
    tips: [
      'Peak week deadlifts - maximum loads',
      'This is the hardest week - stay focused',
      'Perfect setup every single rep',
      'RDLs maintain hamstring strength',
      'You\'re days away from testing!'
    ],
    stretches: [
      'Extended Hamstring Stretches - 2+ minutes each',
      'Spinal Decompression Hangs',
      'Full Body Recovery Focus'
    ]
  },

  'Upper Power - Final': {
    warmUp: [
      '10 minutes cardio',
      'Thorough upper body preparation',
      'This is the final hard session - make it count'
    ],
    restPeriods: '3-4 minutes - final hard session.',
    coolDown: [
      '10 minutes walking',
      'Full upper body stretching',
      'Next session is deload - you made it!'
    ],
    tips: [
      'Final peak session - overhead and back work',
      'Give everything you have',
      'After this, it\'s deload and testing',
      'You\'ve survived the hardest weeks',
      'Trust the program - taper coming!'
    ],
    stretches: [
      'Upper Body Recovery Stretches',
      'Shoulder Health Priority',
      'Almost to Test Day!'
    ]
  },

  'Deload & Prep': {
    warmUp: [
      '10-15 minutes light cardio and mobility',
      'Full body movement prep',
      'This is ACTIVE RECOVERY - move well, feel good'
    ],
    restPeriods: 'As needed - this is not a hard session.',
    coolDown: [
      '10 minutes walking',
      'Extended full body stretching',
      'Mental preparation for test week'
    ],
    tips: [
      'DELOAD WEEK - this is NOT a hard workout',
      'Light weights, perfect form, just move blood around',
      '50% intensity - you should feel FRESH after this',
      'This week lets your body supercompensate',
      'Next week you test and showcase months of training',
      'Mobility work, visualization, rest, and nutrition',
      'Trust the taper - you will feel strong test week!'
    ],
    stretches: [
      'Comprehensive Full Body Stretching - Take Your Time',
      'Mobility Work - All Joints',
      'Mental Prep - Visualize Your Test Day Success!',
      'Almost There - Test Week Coming!'
    ]
  },

  // ==================== BODYBUILDING SPLIT WORKOUTS ====================

  'Chest & Triceps Destroyer': {
    warmUp: [
      '5-7 minutes treadmill or bike',
      'Dynamic chest and shoulder stretches',
      'Barbell-only bench press practice (empty bar × 15, 50% × 12, 60% × 10)',
      'Push-ups × 15 for chest activation',
      'Band pull-aparts × 20 for shoulder health'
    ],
    restPeriods: '60-90 seconds - hypertrophy range, not powerlifting. Keep the pump going!',
    coolDown: [
      '5-10 minutes walking',
      'Chest doorway stretch - hold 45 seconds',
      'Tricep overhead stretch',
      'Shoulder circles and mobility work'
    ],
    tips: [
      'MIND-MUSCLE CONNECTION is key - feel every rep in the chest and triceps',
      'Time under tension: 3-1-3 tempo (3 sec down, 1 sec pause, 3 sec up)',
      'Squeeze and hold at peak contraction for 1-2 seconds',
      'Dropset on final tricep exercise - drop 30% twice for maximum pump',
      'Volume > weight for bodybuilding - chase the pump, not the ego',
      'Focus on chest stretch at bottom of pressing movements',
      'Lock out fully on all pressing to engage triceps',
      'Keep elbows tucked on close-grip and tricep work'
    ],
    stretches: [
      'Pec Major Stretch - doorway or corner stretch',
      'Pec Minor Stretch - arm behind back',
      'Tricep Overhead Stretch - deep and long',
      'Shoulder Circles - restore mobility'
    ]
  },

  'Back & Biceps Thickness': {
    warmUp: [
      '5-7 minutes rowing machine',
      'Band pull-aparts × 20 for rear delt activation',
      'Light lat pulldowns × 15 to feel the lats',
      'Deadlift bar-only practice × 10',
      'Scapular retractions × 15'
    ],
    restPeriods: '60-90 seconds - let the muscle recover but keep intensity high.',
    coolDown: [
      '10 minutes rowing or walking',
      'Lat stretch - hang from bar or doorframe',
      'Spinal decompression - child\\'s pose or hanging',
      'Bicep stretch against wall'
    ],
    tips: [
      'Pull WITH YOUR BACK, not your arms - retract shoulder blades first',
      'On all rows: SQUEEZE at full contraction for 2 seconds',
      'Wide grip pull-ups = lats. Feel the stretch at bottom, squeeze at top.',
      'Deadlifts are for BACK THICKNESS, not just a lift - feel the lats engage',
      'On curls: NO SWINGING. Strict form. Peak contraction matters.',
      'Slow negatives on bicep work - 3-4 seconds down',
      'Vary grip width on back exercises for complete development',
      'Think \"elbows back\" on rows, not \"hands back\"'
    ],
    stretches: [
      'Lat Stretch - overhead reach and side bend',
      'Lower Back Decompression - child\\'s pose',
      'Bicep Wall Stretch - arm extended',
      'Thoracic Mobility - foam roll upper back'
    ]
  },

  'Shoulder & Abs Sculptor': {
    warmUp: [
      '5 minutes assault bike or cross trainer',
      'Arm circles - forward and backward × 20 each',
      'Band pull-aparts × 25',
      'Empty bar overhead press × 15',
      'Light lateral raises × 15 for activation'
    ],
    restPeriods: '60-75 seconds - shoulders respond well to slightly shorter rest.',
    coolDown: [
      '5 minutes walking',
      'Cross-body shoulder stretch',
      'Overhead tricep/lat stretch',
      'Thoracic spine mobility work'
    ],
    tips: [
      'SHOULDER HEALTH IS PRIORITY - never sacrifice form for weight',
      'Full range of motion on all presses - no partial reps',
      'Lateral raises: lead with ELBOW, not hand. Slight bend maintained.',
      'Pause at top of every lateral and front raise - 1-2 seconds',
      'Face pulls are for REAR DELT and ROTATOR CUFF - don\\'t skip',
      'Core work at end - maintain strict form even when exhausted',
      'Ab wheel rollouts: go as far as you can with ZERO lower back arch',
      'Hanging leg raises: lift knees to chest, don\\'t swing'
    ],
    stretches: [
      'Cross-body Shoulder Stretch - each arm',
      'Overhead Reach - lat and delt stretch',
      'Doorway Pec Stretch - restore posture',
      'Cobra Pose - spinal extension after core work'
    ]
  },

  'Leg Day Annihilation': {
    warmUp: [
      '10 minutes assault bike or treadmill incline walk',
      'Bodyweight squats × 20',
      'Walking lunges × 10 each leg',
      'Glute bridges × 20',
      'Hip circles × 10 each direction',
      'Empty bar squats × 15'
    ],
    restPeriods: '90-120 seconds - legs need slightly longer recovery for hypertrophy.',
    coolDown: [
      '10-15 minutes walking - DO NOT SKIP, prevents soreness',
      'Quad stretch - standing or kneeling',
      'Hamstring stretch - seated or standing',
      'Glute pigeon stretch',
      'Calf stretch against wall'
    ],
    tips: [
      'Squats: depth is KING. Ass to grass if mobility allows.',
      'Drive through HEELS on squats and leg press',
      'RDLs: feel the stretch in hamstrings at bottom. Flat back always.',
      'Leg press: full depth, knees to chest. Push through quads.',
      'Dropset on leg extensions - drop weight twice, no rest. BURN IT OUT.',
      'Walking lunges: back knee ALMOST touches ground each rep',
      'Calf raises: FULL stretch at bottom, HIGH on toes at top',
      'Glute kickbacks: squeeze glutes at top, 2-second hold'
    ],
    stretches: [
      'Quad Stretch - standing, grab ankle',
      'Hamstring Stretch - seated or standing toe touch',
      'Hip Flexor Stretch - lunge position',
      'Pigeon Pose - deep glute stretch',
      'Calf Stretch - wall lean'
    ]
  },

  'Arm Pump Supersets': {
    warmUp: [
      '5 minutes bike or rowing',
      'Band pull-aparts × 20',
      'Arm circles × 15 each direction',
      'Light curls with empty bar × 15',
      'Light tricep pushdowns × 15'
    ],
    restPeriods: 'SUPERSETS! 0 seconds between bicep/tricep. 60 seconds between superset rounds.',
    coolDown: [
      '5 minutes walking',
      'Bicep wall stretch - each arm',
      'Tricep overhead stretch - each arm',
      'Forearm stretches - wrist flexion/extension'
    ],
    tips: [
      'THIS IS A PUMP WORKOUT - chase the blood flow, not max weight',
      'Superset structure: Bicep exercise → immediate tricep exercise → rest',
      'NO REST between paired exercises in a superset',
      'Strict form on all curls - no body English or swinging',
      'On curls: squeeze at top for 1-2 seconds, slow 3-sec negative',
      'On tricep work: full lockout every rep, feel the contraction',
      'Final superset is 21s + dips to failure - FINISH STRONG',
      '21s = 7 bottom half reps, 7 top half reps, 7 full reps',
      'Your arms should feel like they\\'re going to explode - that\\'s the goal'
    ],
    stretches: [
      'Bicep Wall Stretch - arm straight, palm on wall',
      'Tricep Overhead Stretch - pull elbow behind head',
      'Forearm Extensors - palm down, pull fingers back',
      'Forearm Flexors - palm up, pull fingers back',
      'Shoulder Circles - restore mobility after arm work'
    ]
  }
};
