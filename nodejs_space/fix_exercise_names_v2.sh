#!/bin/bash

echo "🔧 COMPREHENSIVE EXERCISE NAME FIX V2"
echo "======================================"
echo "Fixing both 'name:' and 'lift:' fields"
echo ""

FILES=(
  "prisma/seed_repsetgo_enhanced_v2.ts"
  "prisma/seed_programs_complete.ts"
  "prisma/seed_bodybuilding_expansion.ts"
)

fix_file() {
  local file="$1"
  
  if [ ! -f "$file" ]; then
    echo "  ⚠️  File not found: $file"
    return
  fi
  
  echo "  Processing: $file"
  
  # CRITICAL: Fix 'lift' field abbreviations (used in programs)
  sed -i "s/lift: 'squat'/lift: 'Barbell Squat'/g" "$file"
  sed -i "s/lift: 'bench'/lift: 'Barbell Bench Press'/g" "$file"
  sed -i "s/lift: 'deadlift'/lift: 'Deadlift'/g" "$file"
  sed -i "s/lift: 'ohp'/lift: 'Overhead Press'/g" "$file"
  
  # PLURALS → SINGULAR (in name: fields)
  sed -i "s/name: 'Barbell Squats'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Barbell Rows'/name: 'Barbell Row'/g" "$file"
  sed -i "s/name: 'Deadlifts'/name: 'Deadlift'/g" "$file"
  sed -i "s/name: 'Romanian Deadlifts'/name: 'Romanian Deadlift'/g" "$file"
  sed -i "s/name: 'Front Squats'/name: 'Front Squat'/g" "$file"
  sed -i "s/name: 'Pull-ups'/name: 'Pull Ups'/g" "$file"
  sed -i "s/name: 'Push-ups'/name: 'Push Ups'/g" "$file"
  sed -i "s/name: 'Lat Pulldowns'/name: 'Lat Pulldown'/g" "$file"
  sed -i "s/name: 'Goblet Squats'/name: 'Goblet Squat'/g" "$file"
  sed -i "s/name: 'Tricep Pushdowns'/name: 'Tricep Pushdown'/g" "$file"
  sed -i "s/name: 'Dumbbell Rows'/name: 'One Arm Dumbbell Row'/g" "$file"
  sed -i "s/name: 'Leg Extensions'/name: 'Leg Extension'/g" "$file"
  sed -i "s/name: 'Leg Curls'/name: 'Leg Curl'/g" "$file"
  sed -i "s/name: 'Bulgarian Split Squats'/name: 'Bulgarian Split Squat'/g" "$file"
  sed -i "s/name: 'Seated Cable Rows'/name: 'Seated Cable Row'/g" "$file"
  sed -i "s/name: 'Hammer Curls'/name: 'Hammer Curl'/g" "$file"
  
  # HYPHENATION
  sed -i "s/name: 'Close-Grip Bench Press'/name: 'Close Grip Bench Press'/g" "$file"
  sed -i "s/name: 'Close-Grip Bench'/name: 'Close Grip Bench Press'/g" "$file"
  sed -i "s/name: 'T-Bar Rows'/name: 'T-Bar Row'/g" "$file"
  
  # FULL NAME CORRECTIONS
  sed -i "s/name: 'Bench Press'/name: 'Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Bent Over Row'/name: 'Bent Over Dumbbell Row'/g" "$file"
  sed -i "s/name: 'Squat'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Bicep Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Cable Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Cable Curls'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Dumbbell Bicep Curl'/name: 'Dumbbell Curl'/g" "$file"
  sed -i "s/name: 'Barbell Bicep Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Incline Press'/name: 'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Incline Bench'/name: 'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Decline Bench Press'/name: 'Decline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Tricep Dips'/name: 'Dips'/g" "$file"
  sed -i "s/name: 'Weighted Dips'/name: 'Dips'/g" "$file"
  sed -i "s/name: 'Weighted Pull-ups'/name: 'Pull Ups'/g" "$file"
  sed -i "s/name: 'Cable Row'/name: 'Seated Cable Row'/g" "$file"
  sed -i "s/name: 'Seated Chest Press'/name: 'Chest Press Machine'/g" "$file"
  sed -i "s/name: 'Seated Dumbbell Press'/name: 'Dumbbell Shoulder Press'/g" "$file"
  sed -i "s/name: 'Seated Lateral Raises'/name: 'Lateral Raises'/g" "$file"
  sed -i "s/name: 'Seated Leg Extensions'/name: 'Leg Extension'/g" "$file"
  sed -i "s/name: 'Seated Calf Raises'/name: 'Calf Raises'/g" "$file"
  sed -i "s/name: 'Cable Flyes (high to low)'/name: 'Cable Flyes'/g" "$file"
  sed -i "s/name: 'Barbell Back Squats'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Bodyweight Squats'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Bodyweight Glute Bridges'/name: 'Hip Thrust'/g" "$file"
  sed -i "s/name: 'Glute Bridges'/name: 'Hip Thrust'/g" "$file"
  sed -i "s/name: 'Jump Squats'/name: 'Box Jumps'/g" "$file"
  sed -i "s/name: 'Explosive Push-ups'/name: 'Push Ups'/g" "$file"
  sed -i "s/name: 'Wall Push-ups'/name: 'Push Ups'/g" "$file"
  sed -i "s/name: 'Straight Arm Pulldowns'/name: 'Lat Pulldown'/g" "$file"
  sed -i "s/name: 'Wide Grip Pulldown'/name: 'Wide Grip Lat Pulldown'/g" "$file"
  sed -i "s/name: 'Preacher Curls'/name: 'Preacher Curl'/g" "$file"
  
  # OLYMPIC LIFTS
  sed -i "s/name: 'Hang Clean'/name: 'Hang Power Clean'/g" "$file"
  sed -i "s/name: 'Clean & Jerk'/name: 'Clean and Jerk'/g" "$file"
  sed -i "s/name: 'Power Cleans'/name: 'Power Clean'/g" "$file"
  sed -i "s/name: 'Hang Snatch'/name: 'Snatch'/g" "$file"
  sed -i "s/name: 'Snatch Pulls'/name: 'Snatch'/g" "$file"
  
  # COMPETITION VARIANTS
  sed -i "s/name: 'Competition Squat'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Competition Bench Press'/name: 'Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Competition Deadlift'/name: 'Deadlift'/g" "$file"
  sed -i "s/name: 'Board Press'/name: 'Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Pause Squats'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Deficit Deadlifts'/name: 'Deadlift'/g" "$file"
  sed -i "s/name: 'Overhead Squats'/name: 'Front Squat'/g" "$file"
  
  # MOBILITY/SPECIAL
  sed -i "s/name: 'Ankle Circles'/name: 'Ankle Mobility Drills'/g" "$file"
  sed -i "s/name: 'Cone Drills'/name: 'Shuttle Runs'/g" "$file"
  sed -i "s/name: 'Sprint Intervals'/name: 'Treadmill Sprint Intervals'/g" "$file"
  sed -i "s/name: 'Lateral Bounds'/name: 'Shuttle Runs'/g" "$file"
  sed -i "s/name: 'Medicine Ball Throws'/name: 'Medicine Ball Slams'/g" "$file"
  sed -i "s/name: 'Overhead Med Ball Slams'/name: 'Medicine Ball Slams'/g" "$file"
  sed -i "s/name: 'Resistance Band Pull-aparts'/name: 'Face Pulls'/g" "$file"
  sed -i "s/name: 'Push-ups (knee)'/name: 'Push Ups'/g" "$file"
  sed -i "s/name: 'Thrusters'/name: 'Front Squat'/g" "$file"
  sed -i "s/name: 'Walking Lunges'/name: 'Lunges'/g" "$file"
  sed -i "s/name: 'Lunges'/name: 'Walking Lunges'/g" "$file"
  sed -i "s/name: 'Medicine Ball Slams'/name: 'Medicine Ball Slams'/g" "$file"
  
  # FIX DOUBLE REPLACEMENTS
  sed -i "s/name: 'Barbell Barbell Bench Press'/name: 'Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Barbell Barbell Squat'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Barbell Barbell Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Incline Barbell Barbell Bench Press'/name: 'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Decline Barbell Barbell Bench Press'/name: 'Decline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Wide Grip Wide Grip Lat Pulldown'/name: 'Wide Grip Lat Pulldown'/g" "$file"
  sed -i "s/name: 'Hang Hang Power Clean'/name: 'Hang Power Clean'/g" "$file"
  sed -i "s/lift: 'Barbell Barbell Squat'/lift: 'Barbell Squat'/g" "$file"
  sed -i "s/lift: 'Barbell Barbell Bench Press'/lift: 'Barbell Bench Press'/g" "$file"
  
  echo "    ✓ Fixed $file"
}

echo "🔄 Applying fixes..."
for file in "${FILES[@]}"; do
  fix_file "$file"
done

echo ""
echo "✅ All fixes applied!"
