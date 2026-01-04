#!/bin/bash

echo "🔧 Fixing final exercise name issues..."

FILES=(
  "prisma/seed_programs_complete.ts"
  "prisma/seed_bodybuilding_expansion.ts"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "  Processing: $file"
    
    # Fix competition/training variations that should just use base exercise
    sed -i "s/name: 'Deficit Deadlift'/name: 'Deadlift'/g" "$file"
    sed -i "s/name: 'Pause Squat'/name: 'Barbell Squat'/g" "$file"
    sed -i "s/name: 'Spoto Press'/name: 'Barbell Bench Press'/g" "$file"
    sed -i "s/name: 'Light Bench'/name: 'Barbell Bench Press'/g" "$file"
    sed -i "s/name: 'Light Squats'/name: 'Barbell Squat'/g" "$file"
    sed -i "s/name: 'Light Deadlifts'/name: 'Deadlift'/g" "$file"
    sed -i "s/name: 'Light Movement'/name: 'Walking'/g" "$file"
    
    # Fix lift field versions too
    sed -i "s/lift: 'Deficit Deadlift'/lift: 'Deadlift'/g" "$file"
    sed -i "s/lift: 'Pause Squat'/lift: 'Barbell Squat'/g" "$file"
    sed -i "s/lift: 'Spoto Press'/lift: 'Barbell Bench Press'/g" "$file"
    
    # Fix any gym equipment that should be from cardio library
    sed -i "s/name: 'Walking'/name: 'Treadmill Walking'/g" "$file"
    sed -i "s/name: 'Steady State Cardio'/name: 'Treadmill Walking'/g" "$file"
    sed -i "s/name: 'HIIT Cardio + Core'/name: 'Burpees'/g" "$file"
    
    # Fix stretching references
    sed -i "s/name: 'Hamstring Stretches'/name: 'Hamstring Stretch'/g" "$file"
    sed -i "s/name: 'Mobility Work'/name: 'Hip Circles'/g" "$file"
    
    echo "    ✓ Fixed $file"
  fi
done

echo "✅ Final fixes applied!"
