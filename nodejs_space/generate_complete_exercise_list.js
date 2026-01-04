const fs = require('fs');

// Read seed_exercises.ts to get official library
const seedExercises = fs.readFileSync('prisma/seed_exercises.ts', 'utf8');

// Extract all exercise names from seed file
const cardioMatches = seedExercises.match(/name: '([^']+)',\s+type: ExerciseType\.CARDIO/g) || [];
const stretchingMatches = seedExercises.match(/name: '([^']+)',\s+type: ExerciseType\.STRETCHING/g) || [];
const resistanceMatches = seedExercises.match(/name: '([^']+)',\s+type: ExerciseType\.RESISTANCE/g) || [];

const extractName = (match) => match.match(/name: '([^']+)'/)[1];

const cardio = cardioMatches.map(extractName);
const stretching = stretchingMatches.map(extractName);
const resistance = resistanceMatches.map(extractName);

// Additional exercises from migrations
const additional = [
  // From 20260101165229_add_cardio_and_stretching_support
  'Goblet Squat',
  'Sumo Squat',
  'Hack Squat',
  'Sumo Deadlift',
  'Trap Bar Deadlift',
  'One Arm Dumbbell Row',
  'Bent Over Dumbbell Row',
  'Chest Supported Row',
  'Wide Grip Pull Ups',
  'Neutral Grip Pull Ups',
  'Hip Thrust',
  'Skull Crushers',
  'Cable Lateral Raises',
  'Concentration Curl',
  'Good Mornings',
  // From 20260103233720_add_missing_exercises
  'Prowler Push',
  'Sled Push',
  'Battle Ropes',
  'Kettlebell Swings',
  'Medicine Ball Slams',
  'Farmers Walk',
  'Turkish Get Ups',
  'JM Press',
  'Tricep Pushdown',
  'Incline Cable Flyes',
  'Decline Cable Flyes',
  'Incline Dumbbell Flyes',
  'Chest Press Machine',
  'Wide Grip Lat Pulldown',
  'Hang Clean',
  'Ankle Mobility Drills',
  'Ankle Circles'
];

const allExercises = [
  ...cardio.sort(),
  ...stretching.sort(), 
  ...resistance.sort(),
  ...additional.sort()
].sort();

// Remove duplicates
const unique = [...new Set(allExercises)];

console.log(`Total exercises: ${unique.length}`);
console.log('');

// Read existing CSV
const existingCSV = fs.readFileSync('/home/ubuntu/Uploads/RepSetGo_Exercise_List_updated2.csv', 'utf8');
const existingLines = existingCSV.split('\n');
const existingNames = new Set();

existingLines.forEach((line, i) => {
  if (i === 0) return; // Skip header
  const [name] = line.split(',');
  if (name) existingNames.add(name.trim());
});

console.log(`Exercises in CSV: ${existingNames.size}`);
console.log('');

// Find missing exercises
const missing = unique.filter(name => !existingNames.has(name));

console.log(`Missing exercises (need videos): ${missing.length}`);
console.log('');

// Generate new CSV rows
console.log('NEW ROWS TO ADD TO YOUR CSV:');
console.log('============================');
missing.forEach(name => {
  console.log(`${name},`);
});

