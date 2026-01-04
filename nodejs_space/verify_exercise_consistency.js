const fs = require('fs');

console.log('🔍 EXERCISE CONSISTENCY VERIFICATION');
console.log('=====================================\n');

// Extract all exercise names from seed files
const extractExercises = (file, patterns) => {
  const content = fs.readFileSync(file, 'utf8');
  const exercises = new Set();
  
  patterns.forEach(pattern => {
    const matches = content.match(pattern) || [];
    matches.forEach(match => {
      const name = match.match(/['"]([^'"]+)['"]/)[1];
      exercises.add(name);
    });
  });
  
  return exercises;
};

// Check RepSetGo workouts
const repsetgo = extractExercises('prisma/seed_repsetgo_enhanced_v2.ts', [
  /name: '[^']+'/g
]);

// Check Programs
const programs = extractExercises('prisma/seed_programs_complete.ts', [
  /name: '[^']+'/g,
  /lift: '[^']+'/g
]);

// Check Bodybuilding
const bodybuilding = extractExercises('prisma/seed_bodybuilding_expansion.ts', [
  /name: '[^']+'/g
]);

// Combine all
const allUsed = new Set([...repsetgo, ...programs, ...bodybuilding]);

console.log(`📊 STATISTICS:`);
console.log(`  RepSetGo Workouts: ${repsetgo.size} unique exercises`);
console.log(`  Programs: ${programs.size} unique exercises`);
console.log(`  Bodybuilding: ${bodybuilding.size} unique exercises`);
console.log(`  Total unique: ${allUsed.size} exercises\n`);

// Check for common issues
const issues = {
  plurals: [],
  abbreviations: [],
  hyphens: []
};

allUsed.forEach(name => {
  // Skip workout names (they have certain patterns)
  if (name.includes('Day') || name.includes('Focus') || name.includes('Protocol') || 
      name.includes('Builder') || name.includes('Split') || name.match(/^(Full Body|Upper|Lower|Push|Pull|Legs|Rest)/)) {
    return;
  }
  
  // Check for plurals (ending in 's' but not Push Ups, Pull Ups, etc)
  if (name.match(/s$/) && !name.match(/(Ups|Raises|Press|Crunches|Twists|Lunges|Dips)$/)) {
    issues.plurals.push(name);
  }
  
  // Check for abbreviations
  if (name.match(/\b(DB|BB|OHP)\b/i)) {
    issues.abbreviations.push(name);
  }
  
  // Check for hyphens
  if (name.includes('-') && !name.includes('T-Bar')) {
    issues.hyphens.push(name);
  }
});

let hasIssues = false;

if (issues.plurals.length > 0) {
  console.log('⚠️  POTENTIAL PLURALS FOUND:');
  issues.plurals.forEach(name => console.log(`  - ${name}`));
  console.log('');
  hasIssues = true;
}

if (issues.abbreviations.length > 0) {
  console.log('⚠️  ABBREVIATIONS FOUND:');
  issues.abbreviations.forEach(name => console.log(`  - ${name}`));
  console.log('');
  hasIssues = true;
}

if (issues.hyphens.length > 0) {
  console.log('⚠️  UNEXPECTED HYPHENS FOUND:');
  issues.hyphens.forEach(name => console.log(`  - ${name}`));
  console.log('');
  hasIssues = true;
}

if (!hasIssues) {
  console.log('✅ NO OBVIOUS ISSUES FOUND!\n');
}

console.log('📋 Sample of actual exercise names being used:');
const actualExercises = Array.from(allUsed).filter(name => 
  !name.includes('Day') && !name.includes('Focus') && !name.includes('Protocol') &&
  !name.includes('Builder') && !name.includes('Split') && !name.match(/^(Full Body|Upper|Lower|Push|Pull|Legs|Rest|Deload|Peak|Light)/)
).slice(0, 30);

actualExercises.forEach(name => console.log(`  ✓ ${name}`));

