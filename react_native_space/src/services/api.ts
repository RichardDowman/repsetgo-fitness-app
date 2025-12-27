import axios, { AxiosInstance } from 'axios';
import { StorageService } from './storage';
import { API_BASE_URL } from '../constants/api';

export interface User {
  id: string;
  email: string;
  name: string;
  skill_level?: string;
  gender?: string;
  goals?: string[];
  tags?: string[];
  sport?: string;
  onboarding_completed?: boolean;
  current_streak?: number;
  longest_streak?: number;
  weekly_workout_goal?: number;
  last_workout_date?: string;
  rest_timer_default?: number;
  notifications_enabled?: boolean;
}

export interface Workout {
  id: string;
  user_id: string;
  name: string;
  date: string;
  duration_min: number;
  exercises: any[];
  notes?: string;
  created_at: string;
}

export interface WorkoutTemplate {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  exercises: any[];
  created_at: string;
}

export interface RepSetGoWorkout {
  id: string;
  name: string;
  description: string;
  difficulty: string;
  tags: string[];
  duration_min: number;
  exercises: any[];
}

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use(
      async (config) => {
        const token = await StorageService.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await StorageService.removeToken();
          // Optionally redirect to login
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(email: string, password: string, name: string): Promise<{ access_token: string; user: User }> {
    const response = await this.api.post('/auth/register', { email, password, name });
    return response.data;
  }

  async login(email: string, password: string): Promise<{ access_token: string; user: User }> {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async getUserProfile(): Promise<User> {
    const response = await this.api.get<User>('/auth/profile');
    return response.data;
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await this.api.patch<User>('/auth/profile', data);
    return response.data;
  }

  async updateUserProfile(data: Partial<User>): Promise<User> {
    const response = await this.api.patch<User>('/auth/profile', data);
    return response.data;
  }

  async markOnboardingComplete(profileData: {
    skill_level: string;
    gender: string;
    goals: string[];
    tags: string[];
    sport?: string;
  }): Promise<User> {
    const response = await this.api.patch<User>('/auth/profile', {
      ...profileData,
      onboarding_completed: true,
    });
    return response.data;
  }

  // Workout endpoints
  async getWorkouts(): Promise<Workout[]> {
    const response = await this.api.get<any>('/workouts');
    console.log('HomeScreen: Received workouts response:', response.data);
    if (response.data && response.data.workouts) {
      console.log('HomeScreen: Setting workouts:', response.data.workouts.length);
      return response.data.workouts;
    }
    return [];
  }

  async createWorkout(data: any): Promise<any> {
    const response = await this.api.post('/workouts', data);
    return response.data;
  }

  async getWorkout(id: string): Promise<Workout> {
    const response = await this.api.get<Workout>(`/workouts/${id}`);
    return response.data;
  }

  // Template endpoints
  async getTemplates(): Promise<WorkoutTemplate[]> {
    const response = await this.api.get<WorkoutTemplate[]>('/templates');
    return response.data;
  }

  async createTemplate(data: { name: string; description?: string; exercises: any[] }): Promise<WorkoutTemplate> {
    const response = await this.api.post<WorkoutTemplate>('/templates', data);
    return response.data;
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.api.delete(`/templates/${id}`);
  }

  // RepSetGo Workouts endpoints
  async getRepSetGoWorkouts(filterForUser: boolean = false): Promise<RepSetGoWorkout[]> {
    const url = filterForUser ? '/repsetgo-workouts/for-me' : '/repsetgo-workouts';
    const response = await this.api.get<RepSetGoWorkout[]>(url);
    return response.data;
  }

  async getRepSetGoWorkoutsForMe(): Promise<RepSetGoWorkout[]> {
    return this.getRepSetGoWorkouts(true);
  }

  // Personal Records endpoints
  async getPersonalRecords(): Promise<any[]> {
    const response = await this.api.get('/personal-records');
    return response.data;
  }

  async getExerciseHistory(exerciseName: string): Promise<any> {
    const response = await this.api.get(`/personal-records/exercise-history`, {
      params: { exerciseName },
    });
    return response.data;
  }

  // Body Measurements endpoints
  async getBodyMeasurements(): Promise<any[]> {
    const response = await this.api.get('/body-measurements');
    return response.data;
  }

  async createBodyMeasurement(data: any): Promise<any> {
    const response = await this.api.post('/body-measurements', data);
    return response.data;
  }

  async deleteBodyMeasurement(id: string): Promise<void> {
    await this.api.delete(`/body-measurements/${id}`);
  }

  async getMeasurementProgress(field: string): Promise<any> {
    const response = await this.api.get(`/body-measurements/progress/${field}`);
    return response.data;
  }

  // Achievements endpoints
  async getAchievements(): Promise<any[]> {
    const response = await this.api.get('/achievements');
    return response.data;
  }

  async getUserAchievements(): Promise<any[]> {
    const response = await this.api.get('/achievements/user');
    return response.data;
  }

  async getAchievementStats(): Promise<any> {
    const response = await this.api.get('/achievements/stats');
    return response.data;
  }

  async checkAchievements(): Promise<any> {
    const response = await this.api.post('/achievements/check');
    return response.data;
  }

  // Workout Programs endpoints
  async getWorkoutPrograms(): Promise<any[]> {
    const response = await this.api.get('/workout-programs');
    return response.data;
  }

  async getWorkoutProgram(id: string): Promise<any> {
    const response = await this.api.get(`/workout-programs/${id}`);
    return response.data;
  }

  async enrollInProgram(programId: string): Promise<any> {
    const response = await this.api.post(`/workout-programs/${programId}/enroll`);
    return response.data;
  }

  async getUserPrograms(): Promise<any[]> {
    const response = await this.api.get('/workout-programs/user/enrollments');
    return response.data;
  }

  async updateProgramProgress(assignmentId: string, progress: any): Promise<any> {
    const response = await this.api.patch(`/workout-programs/assignment/${assignmentId}/progress`, progress);
    return response.data;
  }

  async completeProgramAssignment(assignmentId: string): Promise<any> {
    const response = await this.api.post(`/workout-programs/assignment/${assignmentId}/complete`);
    return response.data;
  }

  // Progress endpoints
  async getProgress(type: string, timeframe: string): Promise<any> {
    const response = await this.api.get('/progress', {
      params: { type, timeframe },
    });
    console.log('ProgressScreen: Received progress response:', response.data);
    return response.data;
  }

  async createProgress(data: any): Promise<any> {
    const response = await this.api.post('/progress', data);
    return response.data;
  }

  // PT Videos endpoints (Phase 2C - Personal Trainer features)
  async getVideos(): Promise<any[]> {
    const response = await this.api.get('/videos');
    return response.data;
  }
}

export const apiService = new ApiService();
