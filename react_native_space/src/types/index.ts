export interface User {
  id: string;
  email: string;
  name: string;
  skill_level?: string | null;
  gender?: string | null;
  goals?: string[] | null;
  tags?: string[] | null;
  sport?: string | null;
  onboarding_completed?: boolean;
  weekly_workout_goal?: number | null;
  rest_timer_default?: number | null;
  notifications_enabled?: boolean;
  weight_unit?: string | null;
  distance_unit?: string | null;
  profile_picture_url?: string | null;
  current_streak?: number;
  longest_streak?: number;
  last_workout_date?: string | null;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Workout {
  id: string;
  user_id: string;
  workout_name: string;
  date: string;
  body_weight: number;
  duration: number;
  notes?: string;
  created_at: string;
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  workout_id: string;
  exercise_name: string;
  sets: Set[];
  is_pb: boolean;
}

export interface Set {
  reps: number;
  weight: number;
  is_pb: boolean;
}

export interface ProgressEntry {
  id: string;
  user_id: string;
  weight: number;
  date: string;
  created_at: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  uploaded_by: string;
  created_at: string;
}

export interface CreateWorkoutDto {
  workoutName: string;
  date: string;
  bodyWeight: number;
  duration: number;
  notes?: string;
  exercises: CreateExerciseDto[];
}

export interface CreateExerciseDto {
  exerciseName: string;
  sets: CreateSetDto[];
}

export interface CreateSetDto {
  reps: number;
  weight: number;
}

export interface CreateProgressDto {
  weight: number;
  date: string;
}
