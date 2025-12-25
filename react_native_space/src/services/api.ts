import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_BASE_URL } from '../constants/api';
import { StorageService } from './storage';
import {
  AuthResponse,
  User,
  Workout,
  ProgressEntry,
  Video,
  CreateWorkoutDto,
  CreateProgressDto,
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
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

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear storage
          await StorageService.clearAll();
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(email: string, password: string, name: string): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/register', {
      email,
      password,
      name,
    });
    return response.data;
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  }

  async getProfile(): Promise<User> {
    const response = await this.api.get<User>('/auth/profile');
    return response.data;
  }

  async updateProfile(name: string): Promise<User> {
    const response = await this.api.patch<User>('/auth/profile', { name });
    return response.data;
  }

  // Workout endpoints
  async getWorkouts(): Promise<Workout[]> {
    const response = await this.api.get<Workout[]>('/workouts');
    return response.data;
  }

  async getWorkout(id: string): Promise<Workout> {
    const response = await this.api.get<Workout>(`/workouts/${id}`);
    return response.data;
  }

  async createWorkout(data: CreateWorkoutDto): Promise<Workout> {
    const response = await this.api.post<Workout>('/workouts', data);
    return response.data;
  }

  async updateWorkout(id: string, data: Partial<CreateWorkoutDto>): Promise<Workout> {
    const response = await this.api.patch<Workout>(`/workouts/${id}`, data);
    return response.data;
  }

  async deleteWorkout(id: string): Promise<void> {
    await this.api.delete(`/workouts/${id}`);
  }

  // Progress endpoints
  async getProgress(): Promise<ProgressEntry[]> {
    const response = await this.api.get<ProgressEntry[]>('/progress');
    return response.data;
  }

  async createProgress(data: CreateProgressDto): Promise<ProgressEntry> {
    const response = await this.api.post<ProgressEntry>('/progress', data);
    return response.data;
  }

  async deleteProgress(id: string): Promise<void> {
    await this.api.delete(`/progress/${id}`);
  }

  // Video endpoints
  async getVideos(): Promise<Video[]> {
    const response = await this.api.get<Video[]>('/videos');
    return response.data;
  }

  async getVideo(id: string): Promise<Video> {
    const response = await this.api.get<Video>(`/videos/${id}`);
    return response.data;
  }

  // Template endpoints
  async getTemplates(): Promise<any[]> {
    const response = await this.api.get<any[]>('/templates');
    return response.data;
  }

  async getTemplate(id: string): Promise<any> {
    const response = await this.api.get<any>(`/templates/${id}`);
    return response.data;
  }

  async createTemplate(data: any): Promise<any> {
    const response = await this.api.post<any>('/templates', data);
    return response.data;
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.api.delete(`/templates/${id}`);
  }

  // RepSetGo workouts endpoints
  async getRepSetGoWorkouts(filters?: { difficulty?: string; tags?: string }): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.tags) params.append('tags', filters.tags);
    const queryString = params.toString();
    const url = queryString ? `/repsetgo-workouts?${queryString}` : '/repsetgo-workouts';
    const response = await this.api.get<any[]>(url);
    return response.data;
  }

  async getRepSetGoWorkoutsForMe(): Promise<any[]> {
    const response = await this.api.get<any[]>('/repsetgo-workouts/for-me');
    return response.data;
  }

  async getRepSetGoWorkout(id: string): Promise<any> {
    const response = await this.api.get<any>(`/repsetgo-workouts/${id}`);
    return response.data;
  }

  // User profile endpoints
  async updateUserProfile(data: {
    skillLevel?: string;
    gender?: string;
    goals?: string[];
    tags?: string[];
    sport?: string;
  }): Promise<any> {
    const response = await this.api.patch<any>('/auth/profile', data);
    return response.data;
  }

  async getUserProfile(): Promise<any> {
    const response = await this.api.get<any>('/auth/profile');
    return response.data;
  }

  // Phase 2A - Personal Records endpoints
  async getPersonalRecords(exerciseName?: string): Promise<any[]> {
    const url = exerciseName ? `/personal-records?exerciseName=${exerciseName}` : '/personal-records';
    const response = await this.api.get<any[]>(url);
    return response.data;
  }

  async getExerciseHistory(exerciseName: string): Promise<any> {
    const response = await this.api.get<any>(`/personal-records/exercise-history?exerciseName=${exerciseName}`);
    return response.data;
  }

  // Phase 2B - Body Measurements endpoints
  async getBodyMeasurements(): Promise<any[]> {
    const response = await this.api.get<any[]>('/body-measurements');
    return response.data;
  }

  async createBodyMeasurement(data: {
    chest?: number;
    waist?: number;
    hips?: number;
    thighs?: number;
    arms?: number;
    shoulders?: number;
    calves?: number;
    neck?: number;
    forearms?: number;
    weight?: number;
    body_fat_percentage?: number;
    notes?: string;
  }): Promise<any> {
    const response = await this.api.post<any>('/body-measurements', data);
    return response.data;
  }

  async deleteBodyMeasurement(id: string): Promise<void> {
    await this.api.delete(`/body-measurements/${id}`);
  }

  async getMeasurementProgress(measurement: string): Promise<any[]> {
    const response = await this.api.get<any[]>(`/body-measurements/progress?measurement=${measurement}`);
    return response.data;
  }

  // Phase 2C - Achievements endpoints
  async getAchievements(): Promise<any[]> {
    const response = await this.api.get<any[]>('/achievements');
    return response.data;
  }

  async getUserAchievements(): Promise<any[]> {
    const response = await this.api.get<any[]>('/achievements/user');
    return response.data;
  }

  async getAchievementStats(): Promise<any> {
    const response = await this.api.get<any>('/achievements/stats');
    return response.data;
  }

  async checkAchievements(): Promise<any> {
    const response = await this.api.post<any>('/achievements/check', {});
    return response.data;
  }

  // Phase 2C - Workout Programs endpoints
  async getWorkoutPrograms(filters?: { difficulty?: string; goal?: string }): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.goal) params.append('goal', filters.goal);
    const queryString = params.toString();
    const url = queryString ? `/workout-programs?${queryString}` : '/workout-programs';
    const response = await this.api.get<any[]>(url);
    return response.data;
  }

  async getWorkoutProgram(id: string): Promise<any> {
    const response = await this.api.get<any>(`/workout-programs/${id}`);
    return response.data;
  }

  async enrollInProgram(programId: string): Promise<any> {
    const response = await this.api.post<any>(`/workout-programs/${programId}/enroll`, {});
    return response.data;
  }

  async getUserPrograms(): Promise<any[]> {
    const response = await this.api.get<any[]>('/workout-programs/user');
    return response.data;
  }

  async updateProgramProgress(assignmentId: string, data: { week: number; day: number; completed: boolean }): Promise<any> {
    const response = await this.api.patch<any>(`/workout-programs/assignment/${assignmentId}/progress`, data);
    return response.data;
  }

  async completeProgramAssignment(assignmentId: string): Promise<any> {
    const response = await this.api.post<any>(`/workout-programs/assignment/${assignmentId}/complete`, {});
    return response.data;
  }
}

export const apiService = new ApiService();
