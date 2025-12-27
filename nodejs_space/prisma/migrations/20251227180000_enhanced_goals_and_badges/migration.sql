-- Enhanced Goals System
CREATE TABLE IF NOT EXISTS "goals" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "user_id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "target_value" DOUBLE PRECISION NOT NULL,
  "current_value" DOUBLE PRECISION DEFAULT 0,
  "unit" TEXT,
  "start_date" TIMESTAMP(3) NOT NULL,
  "end_date" TIMESTAMP(3),
  "status" TEXT DEFAULT 'active',
  "metadata" JSONB,
  "badge_id" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Badges Library
CREATE TABLE IF NOT EXISTS "badges" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "icon" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "tier" TEXT DEFAULT 'bronze',
  "criteria_type" TEXT NOT NULL,
  "criteria_value" DOUBLE PRECISION,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- User Earned Badges
CREATE TABLE IF NOT EXISTS "user_badges" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "user_id" TEXT NOT NULL,
  "badge_id" TEXT NOT NULL,
  "goal_id" TEXT,
  "earned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "seen" BOOLEAN DEFAULT false
);

-- Enhanced Streak Records
CREATE TABLE IF NOT EXISTS "streak_records" (
  "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "user_id" TEXT NOT NULL,
  "streak_type" TEXT NOT NULL,
  "exercise_name" TEXT,
  "current_count" INTEGER DEFAULT 0,
  "best_count" INTEGER DEFAULT 0,
  "last_activity_date" TIMESTAMP(3),
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS "goals_user_id_idx" ON "goals"("user_id");
CREATE INDEX IF NOT EXISTS "goals_status_idx" ON "goals"("status");
CREATE INDEX IF NOT EXISTS "user_badges_user_id_idx" ON "user_badges"("user_id");
CREATE INDEX IF NOT EXISTS "user_badges_badge_id_idx" ON "user_badges"("badge_id");
CREATE INDEX IF NOT EXISTS "streak_records_user_id_idx" ON "streak_records"("user_id");
CREATE INDEX IF NOT EXISTS "streak_records_streak_type_idx" ON "streak_records"("streak_type");

-- Add foreign keys
ALTER TABLE "goals" ADD CONSTRAINT "goals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
ALTER TABLE "goals" ADD CONSTRAINT "goals_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "badges"("id") ON DELETE SET NULL;
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_badge_id_fkey" FOREIGN KEY ("badge_id") REFERENCES "badges"("id") ON DELETE CASCADE;
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE SET NULL;
ALTER TABLE "streak_records" ADD CONSTRAINT "streak_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;

-- Seed initial badges (icon field will store SVG component name)
INSERT INTO "badges" ("id", "name", "description", "icon", "category", "tier", "criteria_type", "criteria_value") VALUES
  ('badge_streak_7', 'Week Warrior', 'Completed 7 days in a row', 'flame-bronze', 'streak', 'bronze', 'streak_days', 7),
  ('badge_streak_14', 'Two Week Titan', 'Completed 14 days in a row', 'flame-silver', 'streak', 'silver', 'streak_days', 14),
  ('badge_streak_30', 'Monthly Master', 'Completed 30 days in a row', 'flame-gold', 'streak', 'gold', 'streak_days', 30),
  ('badge_streak_100', 'Century Champion', 'Completed 100 days in a row', 'crown-platinum', 'streak', 'platinum', 'streak_days', 100),
  ('badge_workout_10', 'Getting Started', 'Completed 10 workouts', 'muscle-bronze', 'consistency', 'bronze', 'workout_count', 10),
  ('badge_workout_50', 'Dedicated Athlete', 'Completed 50 workouts', 'muscle-silver', 'consistency', 'silver', 'workout_count', 50),
  ('badge_workout_100', 'Fitness Fanatic', 'Completed 100 workouts', 'muscle-gold', 'consistency', 'gold', 'workout_count', 100),
  ('badge_workout_250', 'Iron Will', 'Completed 250 workouts', 'trophy-platinum', 'consistency', 'platinum', 'workout_count', 250),
  ('badge_5k_30min', '5K Runner', 'Ran 5K in under 30 minutes', 'runner-bronze', 'cardio', 'bronze', 'distance', 5),
  ('badge_5k_25min', 'Speed Demon', 'Ran 5K in under 25 minutes', 'runner-silver', 'cardio', 'silver', 'distance', 5),
  ('badge_5k_20min', 'Elite Runner', 'Ran 5K in under 20 minutes', 'lightning-gold', 'cardio', 'gold', 'distance', 5),
  ('badge_bench_100kg', 'Bench Presser', 'Benched 100kg', 'barbell-silver', 'strength', 'silver', 'exercise_pr', 100),
  ('badge_squat_100kg', 'Leg Legend', 'Squatted 100kg', 'squat-silver', 'strength', 'silver', 'exercise_pr', 100),
  ('badge_deadlift_150kg', 'Deadlift Destroyer', 'Deadlifted 150kg', 'deadlift-gold', 'strength', 'gold', 'exercise_pr', 150),
  ('badge_weekly_4weeks', 'Consistent Crusader', '4 weeks of 3+ workouts', 'calendar-bronze', 'consistency', 'bronze', 'weekly_consistency', 4),
  ('badge_weekly_12weeks', 'Habit Hero', '12 weeks of 3+ workouts', 'calendar-silver', 'consistency', 'silver', 'weekly_consistency', 12),
  ('badge_weekly_26weeks', 'Half Year Hero', '26 weeks of 3+ workouts', 'calendar-gold', 'consistency', 'gold', 'weekly_consistency', 26)
ON CONFLICT (id) DO NOTHING;
