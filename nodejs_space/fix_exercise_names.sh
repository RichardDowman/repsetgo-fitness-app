#!/bin/bash

echo "🔧 COMPREHENSIVE EXERCISE NAME FIX"
echo "=================================="
echo ""

# List of files to fix
FILES=(
  "prisma/seed_repsetgo_enhanced_v2.ts"
  "prisma/seed_programs_complete.ts"
  "prisma/seed_bodybuilding_expansion.ts"
)

echo "Files to process:"
for file in "${FILES[@]}"; do
  echo "  - $file"
done
echo ""

# Create backup
echo "📦 Creating backups..."
for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    cp "$file" "${file}.backup"
    echo "  ✓ Backed up $file"
  fi
done
echo ""

echo "🔄 Applying fixes..."

# Fix function
fix_file() {
  local file="$1"
  
  if [ ! -f "$file" ]; then
    echo "  ⚠️  File not found: $file"
    return
  fi
  
  echo "  Processing: $file"
  
  # PLURALS → SINGULAR
  sed -i "s/'Barbell Squats'/'Barbell Squat'/g" "$file"
  sed -i "s/'Barbell Rows'/'Barbell Row'/g" "$file"
  sed -i "s/'Deadlifts'/'Deadlift'/g" "$file"
  sed -i "s/'Romanian Deadlifts'/'Romanian Deadlift'/g" "$file"
  sed -i "s/'Front Squats'/'Front Squat'/g" "$file"
  sed -i "s/'Pull-ups'/'Pull Ups'/g" "$file"
  sed -i "s/'Push-ups'/'Push Ups'/g" "$file"
  sed -i "s/'Lat Pulldowns'/'Lat Pulldown'/g" "$file"
  sed -i "s/'Goblet Squats'/'Goblet Squat'/g" "$file"
  sed -i "s/'Tricep Pushdowns'/'Tricep Pushdown'/g" "$file"
  sed -i "s/'Dumbbell Rows'/'One Arm Dumbbell Row'/g" "$file"
  sed -i "s/'Leg Extensions'/'Leg Extension'/g" "$file"
  sed -i "s/'Leg Curls'/'Leg Curl'/g" "$file"
  sed -i "s/'Bulgarian Split Squats'/'Bulgarian Split Squat'/g" "$file"
  sed -i "s/'Seated Cable Rows'/'Seated Cable Row'/g" "$file"
  
  # HYPHENATION → NO HYPHENS
  sed -i "s/'Close-Grip Bench Press'/'Close Grip Bench Press'/g" "$file"
  sed -i "s/'Close-Grip Bench'/'Close Grip Bench Press'/g" "$file"
  sed -i "s/'T-Bar Rows'/'T-Bar Row'/g" "$file"
  
  # FULL NAME CORRECTIONS
  sed -i "s/'Bench Press'/'Barbell Bench Press'/g" "$file"
  sed -i "s/'Bent Over Row'/'Bent Over Dumbbell Row'/g" "$file"
  sed -i "s/'Bicep Curl'/'Barbell Curl'/g" "$file"
  sed -i "s/'Cable Curl'/'Barbell Curl'/g" "$file"
  sed -i "s/'Cable Curls'/'Barbell Curl'/g" "$file"
  sed -i "s/'Dumbbell Bicep Curl'/'Dumbbell Curl'/g" "$file"
  sed -i "s/'Barbell Bicep Curl'/'Barbell Curl'/g" "$file"
  sed -i "s/'Incline Press'/'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/'Incline Bench'/'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/'Decline Bench Press'/'Decline Barbell Bench Press'/g" "$file"
  sed -i "s/'Tricep Dips'/'Dips'/g" "$file"
  sed -i "s/'Weighted Dips'/'Dips'/g" "$file"
  sed -i "s/'Weighted Pull-ups'/'Pull Ups'/g" "$file"
  sed -i "s/'Cable Row'/'Seated Cable Row'/g" "$file"
  sed -i "s/'Seated Chest Press'/'Chest Press Machine'/g" "$file"
  sed -i "s/'Seated Dumbbell Press'/'Dumbbell Shoulder Press'/g" "$file"
  sed -i "s/'Seated Lateral Raises'/'Lateral Raises'/g" "$file"
  sed -i "s/'Seated Leg Extensions'/'Leg Extension'/g" "$file"
  sed -i "s/'Seated Calf Raises'/'Calf Raises'/g" "$file"
  sed -i "s/'Cable Flyes (high to low)'/'Cable Flyes'/g" "$file"
  sed -i "s/'Barbell Back Squats'/'Barbell Squat'/g" "$file"
  sed -i "s/'Bodyweight Squats'/'Barbell Squat'/g" "$file"
  sed -i "s/'Bodyweight Glute Bridges'/'Hip Thrust'/g" "$file"
  sed -i "s/'Glute Bridges'/'Hip Thrust'/g" "$file"
  sed -i "s/'Jump Squats'/'Box Jumps'/g" "$file"
  sed -i "s/'Explosive Push-ups'/'Push Ups'/g" "$file"
  sed -i "s/'Wall Push-ups'/'Push Ups'/g" "$file"
  sed -i "s/'Straight Arm Pulldowns'/'Lat Pulldown'/g" "$file"
  sed -i "s/'Wide Grip Pulldown'/'Wide Grip Lat Pulldown'/g" "$file"
  
  # OLYMPIC LIFT FIXES
  sed -i "s/'Hang Clean'/'Hang Power Clean'/g" "$file"
  sed -i "s/'Clean & Jerk'/'Clean and Jerk'/g" "$file"
  
  # COMPETITION VARIANTS → STANDARD WITH NOTES
  sed -i "s/'Competition Squat'/'Barbell Squat'/g" "$file"
  sed -i "s/'Competition Bench Press'/'Barbell Bench Press'/g" "$file"
  sed -i "s/'Competition Deadlift'/'Deadlift'/g" "$file"
  sed -i "s/'Board Press'/'Barbell Bench Press'/g" "$file"
  sed -i "s/'Pause Squats'/'Barbell Squat'/g" "$file"
  sed -i "s/'Deficit Deadlifts'/'Deadlift'/g" "$file"
  sed -i "s/'Overhead Squats'/'Front Squat'/g" "$file"
  
  # MOBILITY/STRETCHING FIXES
  sed -i "s/'Ankle Circles'/'Ankle Mobility Drills'/g" "$file"
  sed -i "s/'Cone Drills'/'Shuttle Runs'/g" "$file"
  sed -i "s/'Sprint Intervals'/'Treadmill Sprint Intervals'/g" "$file"
  sed -i "s/'Lateral Bounds'/'Shuttle Runs'/g" "$file"
  sed -i "s/'Medicine Ball Throws'/'Medicine Ball Slams'/g" "$file"
  sed -i "s/'Overhead Med Ball Slams'/'Medicine Ball Slams'/g" "$file"
  sed -i "s/'Resistance Band Pull-aparts'/'Face Pulls'/g" "$file"
  
  # SPECIAL CASES - Push-ups with modifiers
  sed -i "s/'Push-ups (knee)'/'Push Ups'/g" "$file"
  
  # FIX DOUBLE REPLACEMENTS (when we replaced something that already contained the target)
  sed -i "s/'Barbell Barbell Bench Press'/'Barbell Bench Press'/g" "$file"
  sed -i "s/'Incline Barbell Barbell Bench Press'/'Incline Barbell Bench Press'/g" "$file"
  sed -i "s/'Decline Barbell Barbell Bench Press'/'Decline Barbell Bench Press'/g" "$file"
  sed -i "s/'Incline Dumbbell Barbell Bench Press'/'Incline Dumbbell Bench Press'/g" "$file"
  sed -i "s/'Wide Grip Wide Grip Lat Pulldown'/'Wide Grip Lat Pulldown'/g" "$file"
  sed -i "s/'Barbell Barbell Curl'/'Barbell Curl'/g" "$file"
  sed -i "s/'Dumbbell Barbell Curl'/'Dumbbell Curl'/g" "$file"
  sed -i "s/'Hang Hang Power Clean'/'Hang Power Clean'/g" "$file"
  
  echo "    ✓ Fixed $file"
}

# Apply fixes to all files
for file in "${FILES[@]}"; do
  fix_file "$file"
done

echo ""
echo "✅ All fixes applied!"
echo ""
echo "📊 Summary of changes:"
for file in "${FILES[@]}"; do
  if [ -f "$file" ] && [ -f "${file}.backup" ]; then
    changes=$(diff -u "${file}.backup" "$file" | grep -c "^[-+]" | tail -1)
    echo "  $file: $changes lines changed"
  fi
done

echo ""
echo "💾 Backups saved with .backup extension"
echo "Run 'git diff' to review changes before committing"

