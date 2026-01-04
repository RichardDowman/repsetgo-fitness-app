-- Add missing legitimate exercises to exercise_library

-- CARDIO/POWER EXERCISES
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'Prowler Push', 'CARDIO', 'power', 'full_body', 'Push weighted sled for distance or time'),
  (gen_random_uuid(), 'Sled Push', 'CARDIO', 'power', 'legs', 'Low sled push for power development'),
  (gen_random_uuid(), 'Battle Ropes', 'CARDIO', 'cardio', 'full_body', 'Alternating wave battle rope intervals'),
  (gen_random_uuid(), 'Kettlebell Swings', 'CARDIO', 'power', 'posterior_chain', 'Explosive hip hinge kettlebell swings'),
  (gen_random_uuid(), 'Medicine Ball Slams', 'CARDIO', 'power', 'core', 'Overhead medicine ball slams')
ON CONFLICT (name) DO NOTHING;

-- FUNCTIONAL/FULL BODY EXERCISES  
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'Farmers Walk', 'RESISTANCE', 'strength', 'grip', 'Heavy dumbbell/kettlebell carry'),
  (gen_random_uuid(), 'Turkish Get Ups', 'RESISTANCE', 'strength', 'full_body', 'Complex kettlebell full body movement')
ON CONFLICT (name) DO NOTHING;

-- TRICEP VARIATIONS
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'JM Press', 'RESISTANCE', 'strength', 'triceps', 'Hybrid between close grip bench and skull crusher'),
  (gen_random_uuid(), 'Tricep Pushdown', 'RESISTANCE', 'strength', 'triceps', 'Cable tricep extension with bar or rope')
ON CONFLICT (name) DO NOTHING;

-- CHEST VARIATIONS
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'Incline Cable Flyes', 'RESISTANCE', 'strength', 'chest', 'Cable flyes at incline angle for upper chest'),
  (gen_random_uuid(), 'Decline Cable Flyes', 'RESISTANCE', 'strength', 'chest', 'Cable flyes at decline angle for lower chest'),
  (gen_random_uuid(), 'Incline Dumbbell Flyes', 'RESISTANCE', 'strength', 'chest', 'Dumbbell flyes on incline bench'),
  (gen_random_uuid(), 'Chest Press Machine', 'RESISTANCE', 'strength', 'chest', 'Machine chest press for controlled movement')
ON CONFLICT (name) DO NOTHING;

-- BACK VARIATIONS
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'Wide Grip Lat Pulldown', 'RESISTANCE', 'strength', 'lats', 'Lat pulldown with wide grip for lat width')
ON CONFLICT (name) DO NOTHING;

-- OLYMPIC LIFT VARIATIONS
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'Hang Clean', 'RESISTANCE', 'olympic', 'full_body', 'Clean from hang position above knees')
ON CONFLICT (name) DO NOTHING;

-- STRETCHING/MOBILITY
INSERT INTO "exercise_library" (id, name, type, category, muscle_group, description) VALUES
  (gen_random_uuid(), 'Ankle Mobility Drills', 'STRETCHING', 'mobility', 'ankles', 'Dynamic ankle mobility work'),
  (gen_random_uuid(), 'Ankle Circles', 'STRETCHING', 'dynamic', 'ankles', 'Rotational ankle mobility')
ON CONFLICT (name) DO NOTHING;
