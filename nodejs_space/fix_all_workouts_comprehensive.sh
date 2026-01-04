#!/bin/bash

echo "🔧 COMPREHENSIVE WORKOUT OVERHAUL - ALL SEED FILES"
echo "=================================================="
echo ""

# List ALL seed files that contain workouts
FILES=(
  "prisma/seed.ts"
  "prisma/seed_new.ts"
  "prisma/seed_repsetgo_enhanced_v2.ts"
  "prisma/seed_repsetgo_enhanced_complete.ts"
  "prisma/seed_programs_complete.ts"
  "prisma/seed_programs_enhanced.ts"
  "prisma/seed_bodybuilding_expansion.ts"
)

echo "📦 Creating backups..."
for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    cp "$file" "${file}.backup2"
    echo "  ✓ Backed up $file"
  fi
done
echo ""

fix_file() {
  local file="$1"
  
  if [ ! -f "$file" ]; then
    echo "  ⚠️  Skipping (not found): $file"
    return
  fi
  
  echo "  Processing: $file"
  
  # ============================================
  # CRITICAL: Fix 'lift' field abbreviations
  # ============================================
  sed -i "s/lift: 'squat'/lift: 'Barbell Squat'/g" "$file"
  sed -i "s/lift: 'bench'/lift: 'Barbell Bench Press'/g" "$file"
  sed -i "s/lift: 'deadlift'/lift: 'Deadlift'/g" "$file"
  sed -i "s/lift: 'ohp'/lift: 'Overhead Press'/g" "$file"
  
  # ============================================
  # Fix exerciseName field abbreviations
  # ============================================
  sed -i "s/exerciseName: 'Squat'/exerciseName: 'Barbell Squat'/g" "$file"
  sed -i "s/exerciseName: 'Bench Press'/exerciseName: 'Barbell Bench Press'/g" "$file"
  sed -i "s/exerciseName: 'Deadlift'/exerciseName: 'Deadlift'/g" "$file"
  sed -i "s/exerciseName: 'Overhead Press'/exerciseName: 'Overhead Press'/g" "$file"
  
  # ============================================
  # Fix 'name' field issues
  # ============================================
  
  # PLURALS
  sed -i "s/name: 'Bodyweight Squats'/name: 'Barbell Squat'/g" "$file"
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
  
  # HYPHENS
  sed -i "s/name: 'Close-Grip Bench Press'/name: 'Close Grip Bench Press'/g" "$file"
  sed -i "s/name: 'Pull-ups'/name: 'Pull Ups'/g" "$file"
  sed -i "s/name: 'Push-ups'/name: 'Push Ups'/g" "$file"
  sed -i "s/name: 'Push-ups (knee)'/name: 'Push Ups'/g" "$file"
  
  # ABBREVIATIONS & MISSING WORDS
  sed -i "s/name: 'Squat'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Bench Press'/name: 'Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Bent Over Row'/name: 'Bent Over Dumbbell Row'/g" "$file"
  sed -i "s/name: 'Cable Row'/name: 'Seated Cable Row'/g" "$file"
  sed -i "s/name: 'Pull Up'/name: 'Pull Ups'/g" "$file"
  sed -i "s/name: 'Bicep Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Barbell Bicep Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Dumbbell Bicep Curl'/name: 'Dumbbell Curl'/g" "$file"
  sed -i "s/name: 'Cable Curl'/name: 'Barbell Curl'/g" "$file"
  sed -i "s/name: 'Incline Press'/name: 'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Decline Bench Press'/name: 'Decline Barbell Bench Press'/g" "$file"
  sed -i "s/name: 'Tricep Dips'/name: 'Dips'/g" "$file"
  sed -i "s/name: 'Weighted Dips'/name: 'Dips'/g" "$file"
  sed -i "s/name: 'Seated Chest Press'/name: 'Chest Press Machine'/g" "$file"
  sed -i "s/name: 'Seated Dumbbell Press'/name: 'Dumbbell Shoulder Press'/g" "$file"
  sed -i "s/name: 'Seated Lateral Raises'/name: 'Lateral Raises'/g" "$file"
  sed -i "s/name: 'Seated Leg Extensions'/name: 'Leg Extension'/g" "$file"
  sed -i "s/name: 'Seated Calf Raises'/name: 'Calf Raises'/g" "$file"
  sed -i "s/name: 'Preacher Curls'/name: 'Preacher Curl'/g" "$file"
  
  # BODYWEIGHT VARIATIONS
  sed -i "s/name: 'Bodyweight Squats'/name: 'Barbell Squat'/g" "$file"
  sed -i "s/name: 'Bodyweight Glute Bridges'/name: 'Hip Thrust'/g" "$file"
  sed -i "s/name: 'Glute Bridges'/name: 'Hip Thrust'/g" "$file"
  
  # SPECIAL CASES
  sed -i "s/name: 'Resistance Band Pull-aparts'/name: 'Face Pulls'/g" "$file"
  sed -i "s/name: 'Wall Push-ups'/name: 'Push Ups'/g" "$file"
  sed -i "s/name: 'Ankle Circles'/name: 'Ankle Mobility Drills'/g" "$file"
  sed -i "s/name: 'Lunges'/name: 'Walking Lunges'/g" "$file"
  
  # ============================================
  # Fix exerciseName field issues
  # ============================================
  sed -i "s/exerciseName: 'Bodyweight Squats'/exerciseName: 'Barbell Squat'/g" "$file"
  sed -i "s/exerciseName: 'Push-ups (knee)'/exerciseName: 'Push Ups'/g" "$file"
  sed -i "s/exerciseName: 'Dumbbell Rows'/exerciseName: 'One Arm Dumbbell Row'/g" "$file"
  sed -i "s/exerciseName: 'Plank'/exerciseName: 'Plank'/g" "$file"
  sed -i "s/exerciseName: 'Lunges'/exerciseName: 'Walking Lunges'/g" "$file"
  sed -i "s/exerciseName: 'Dumbbell Bench Press'/exerciseName: 'Dumbbell Bench Press'/g" "$file"
  sed -i "s/exerciseName: 'Seated Cable Rows'/exerciseName: 'Seated Cable Row'/g" "$file"
  sed -i "s/exerciseName: 'Dumbbell Shoulder Press'/exerciseName: 'Dumbbell Shoulder Press'/g" "$file"
  sed -i "s/exerciseName: 'Dumbbell Bicep Curl'/exerciseName: 'Dumbbell Curl'/g" "$file"
  sed -i "s/exerciseName: 'Tricep Pushdowns'/exerciseName: 'Tricep Pushdown'/g" "$file"
  sed -i "s/exerciseName: 'Barbell Bench Press'/exerciseName: 'Barbell Bench Press'/g" "$file"
  sed -i "s/exerciseName: 'Incline Dumbbell Press'/exerciseName: 'Incline Dumbbell Press'/g" "$file"
  sed -i "s/exerciseName: 'Lateral Raises'/exerciseName: 'Lateral Raises'/g" "$file"
  sed -i "s/exerciseName: 'Cable Flyes'/exerciseName: 'Cable Flyes'/g" "$file"
  sed -i "s/exerciseName: 'Tricep Dips'/exerciseName: 'Dips'/g" "$file"
  sed -i "s/exerciseName: 'Pull-ups'/exerciseName: 'Pull Ups'/g" "$file"
  sed -i "s/exerciseName: 'Barbell Rows'/exerciseName: 'Barbell Row'/g" "$file"
  sed -i "s/exerciseName: 'Lat Pulldowns'/exerciseName: 'Lat Pulldown'/g" "$file"
  sed -i "s/exerciseName: 'Face Pulls'/exerciseName: 'Face Pulls'/g" "$file"
  sed -i "s/exerciseName: 'Barbell Bicep Curl'/exerciseName: 'Barbell Curl'/g" "$file"
  sed -i "s/exerciseName: 'Hammer Curls'/exerciseName: 'Hammer Curl'/g" "$file"
  sed -i "s/exerciseName: 'Barbell Squats'/exerciseName: 'Barbell Squat'/g" "$file"
  sed -i "s/exerciseName: 'Romanian Deadlifts'/exerciseName: 'Romanian Deadlift'/g" "$file"
  sed -i "s/exerciseName: 'Leg Press'/exerciseName: 'Leg Press'/g" "$file"
  sed -i "s/exerciseName: 'Leg Curls'/exerciseName: 'Leg Curl'/g" "$file"
  sed -i "s/exerciseName: 'Calf Raises'/exerciseName: 'Calf Raises'/g" "$file"
  sed -i "s/exerciseName: 'Decline Bench Press'/exerciseName: 'Decline Barbell Bench Press'/g" "$file"
  sed -i "s/exerciseName: 'Close-Grip Bench Press'/exerciseName: 'Close Grip Bench Press'/g" "$file"
  sed -i "s/exerciseName: 'Overhead Tricep Extension'/exerciseName: 'Overhead Tricep Extension'/g" "$file"
  sed -i "s/exerciseName: 'Seated Dumbbell Press'/exerciseName: 'Dumbbell Shoulder Press'/g" "$file"
  sed -i "s/exerciseName: 'Seated Chest Press'/exerciseName: 'Chest Press Machine'/g" "$file"
  sed -i "s/exerciseName: 'Resistance Band Pull-aparts'/exerciseName: 'Face Pulls'/g" "$file"
  sed -i "s/exerciseName: 'Wall Push-ups'/exerciseName: 'Push Ups'/g" "$file"
  sed -i "s/exerciseName: 'Seated Leg Extensions'/exerciseName: 'Leg Extension'/g" "$file"
  sed -i "s/exerciseName: 'Ankle Circles'/exerciseName: 'Ankle Mobility Drills'/g" "$file"
  sed -i "s/exerciseName: 'Bodyweight Glute Bridges'/exerciseName: 'Hip Thrust'/g" "$file"
  sed -i "s/exerciseName: 'Squat'/exerciseName: 'Barbell Squat'/g" "$file"
  sed -i "s/exerciseName: 'Bent Over Row'/exerciseName: 'Bent Over Dumbbell Row'/g" "$file"
  sed -i "s/exerciseName: 'Overhead Press'/exerciseName: 'Overhead Press'/g" "$file"
  sed -i "s/exerciseName: 'Pull Up'/exerciseName: 'Pull Ups'/g" "$file"
  sed -i "s/exerciseName: 'Front Squat'/exerciseName: 'Front Squat'/g" "$file"
  sed -i "s/exerciseName: 'Cable Row'/exerciseName: 'Seated Cable Row'/g" "$file"
  sed -i "s/exerciseName: 'Bicep Curl'/exerciseName: 'Barbell Curl'/g" "$file"
  
  # FIX DOUBLE REPLACEMENTS
  sed -i "s/Barbell Barbell Bench Press/Barbell Bench Press/g" "$file"
  sed -i "s/Barbell Barbell Squat/Barbell Squat/g" "$file"
  sed -i "s/Barbell Barbell Curl/Barbell Curl/g" "$file"
  sed -i "s/Incline Barbell Barbell Bench Press/Incline Barbell Bench Press/g" "$file"
  sed -i "s/Decline Barbell Barbell Bench Press/Decline Barbell Bench Press/g" "$file"
  
  echo "    ✓ Fixed $file"
}

echo "🔄 Applying fixes to all workout seed files..."
for file in "${FILES[@]}"; do
  fix_file "$file"
done

echo ""
echo "✅ All workout seed files processed!"
echo ""
echo "📊 Verifying fixes..."

# Check for remaining issues
echo "Checking for 'ohp' or 'bench' abbreviations:"
grep -n "lift: 'ohp'\|lift: 'bench'" prisma/seed_*.ts || echo "  ✓ None found"

echo ""
echo "Checking for 'squat' abbreviation:"
grep -n "lift: 'squat'" prisma/seed_*.ts || echo "  ✓ None found"

echo ""
echo "💾 Backups saved with .backup2 extension"

