// Workout Types for all exercise categories

export type ExerciseType = 'RESISTANCE' | 'CARDIO' | 'STRETCHING';

export interface ResistanceSet {
  weight: string;
  reps: string;
  notes?: string;
  setType?: 'standard' | 'warmup' | 'dropset' | 'superset';
}

export interface CardioSet {
  duration_minutes?: string;
  distance_km?: string;
  resistance_level?: string;
  speed_kmh?: string;
  incline_percent?: string;
  calories?: string;
  notes?: string;
}

export interface StretchingSet {
  duration_seconds?: string;
  notes?: string;
}

export type WorkoutSet = ResistanceSet | CardioSet | StretchingSet;

export interface WorkoutExercise {
  id?: string;
  name: string;
  exerciseType?: ExerciseType;
  sets: WorkoutSet[];
  setType?: string;
  supersetGroup?: number;
}
