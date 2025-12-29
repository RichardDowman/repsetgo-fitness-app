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

export interface ProgressEntry {
  id: string;
  weight: number;
  date: string;
  notes?: string;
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
        }
        return Promise.reject(error);
      }
    );
  }

  async register(email: string, password: string, name: string): Promise<{ token: string; user: User }> {
    const response = await this.api.post('/auth/register', { email, password, name });
    return response.data;
  }

  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async getUserProfile(): Promise<User> {
    const response = await this.api.get('/auth/profile');
    return response.data;
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await this.api.patch('/auth/profile', data);
    return response.data;
  }

  async updateUserProfile(data: Partial<User>): Promise<User> {
    const response = await this.api.patch('/auth/profile', data);
    return response.data;
  }

  async markOnboardingComplete(profileData: {
    skill_level: string;
    gender: string;
    goals: string[];
    tags?: string[];
    sport?: string;
  }): Promise<User> {
    const response = await this.api.patch('/auth/profile', {
      ...profileData,
      onboarding_completed: true,
    });
    return response.data;
  }

  // Workouts
  async getWorkouts(): Promise<Workout[]> {
    const response = await this.api.get('/workouts');
    if (response.data.workouts) {
      return response.data.workouts;
    }
    return response.data;
  }

  async createWorkout(data: any): Promise<any> {
    const response = await this.api.post('/workouts', data);
    return response.data;
  }

  async getWorkout(id: string): Promise<Workout> {
    const response = await this.api.get(`/workouts/${id}`);
    return response.data;
  }

  // Templates
  async getTemplates(): Promise<WorkoutTemplate[]> {
    const response = await this.api.get('/templates');
    return response.data;
  }

  async createTemplate(data: any): Promise<WorkoutTemplate> {
    const response = await this.api.post('/templates', data);
    return response.data;
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.api.delete(`/templates/${id}`);
  }

  // RepSetGo Workouts
  async getRepSetGoWorkouts(filters?: {
    difficulty?: string;
    tags?: string[];
  }): Promise<RepSetGoWorkout[]> {
    const params = new URLSearchParams();
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.tags) {
      filters.tags.forEach(tag => params.append('tags', tag));
    }
    const response = await this.api.get(`/repsetgo-workouts?${params.toString()}`);
    return response.data;
  }

  async getRepSetGoWorkoutsForMe(): Promise<RepSetGoWorkout[]> {
    const response = await this.api.get('/repsetgo-workouts/for-me');
    return response.data;
  }

  // Personal Records
  async getPersonalRecords(): Promise<any[]> {
    const response = await this.api.get('/personal-records');
    return response.data;
  }

  async getExerciseHistory(exerciseName: string): Promise<any> {
    const response = await this.api.get(`/personal-records/exercise/${encodeURIComponent(exerciseName)}`);
    return response.data;
  }

  // Body Measurements
  async getBodyMeasurements(): Promise<any[]> {
    const response = await this.api.get('/body-measurements');
    return response.data;
  }

  async createBodyMeasurement(data: any): Promise<any> {
    const response = await this.api.post('/body-measurements', data);
    return response.data;
  }

  async updateBodyMeasurement(id: string, data: any): Promise<any> {
    const response = await this.api.patch(`/body-measurements/${id}`, data);
    return response.data;
  }

  async deleteBodyMeasurement(id: string): Promise<void> {
    await this.api.delete(`/body-measurements/${id}`);
  }

  async getBodyMeasurementProgress(measurement: string): Promise<any[]> {
    const response = await this.api.get(`/body-measurements/progress/${measurement}`);
    return response.data;
  }

  // Goals
  async getGoals(status?: 'active' | 'completed' | 'all'): Promise<any[]> {
    const params = status ? `?status=${status}` : '';
    const response = await this.api.get(`/goals${params}`);
    return response.data;
  }

  async createGoal(data: any): Promise<any> {
    const response = await this.api.post('/goals', data);
    return response.data;
  }

  async updateGoal(id: string, data: any): Promise<any> {
    const response = await this.api.patch(`/goals/${id}`, data);
    return response.data;
  }

  async deleteGoal(id: string): Promise<void> {
    await this.api.delete(`/goals/${id}`);
  }

  // Badges
  async getAllBadges(): Promise<any[]> {
    const response = await this.api.get('/badges');
    return response.data;
  }

  async getMyBadges(): Promise<any[]> {
    const response = await this.api.get('/badges/my-badges');
    return response.data;
  }

  async getUnseenBadges(): Promise<any[]> {
    const response = await this.api.get('/badges/unseen');
    return response.data;
  }

  async markBadgeAsSeen(userBadgeId: string): Promise<void> {
    await this.api.patch(`/badges/seen/${userBadgeId}`);
  }

  // Streaks
  async getStreaks(): Promise<any[]> {
    const response = await this.api.get('/streaks');
    return response.data;
  }

  async getTopStreaks(limit?: number): Promise<any[]> {
    const params = limit ? `?limit=${limit}` : '';
    const response = await this.api.get(`/streaks/top${params}`);
    return response.data;
  }

  // Achievements
  async getAchievements(): Promise<any[]> {
    const response = await this.api.get('/achievements');
    return response.data.achievements || response.data;
  }

  // Videos
  async getVideos(filters?: { search?: string; category?: string }): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.category) params.append('category', filters.category);
    const response = await this.api.get(`/videos?${params.toString()}`);
    return response.data;
  }

  // Workout Programs
  async getWorkoutPrograms(): Promise<any[]> {
    const response = await this.api.get('/workout-programs');
    return response.data;
  }

  async enrollInProgram(programId: string): Promise<any> {
    const response = await this.api.post(`/workout-programs/${programId}/enroll`);
    return response.data;
  }

  async getMyProgramProgress(programId: string): Promise<any> {
    const response = await this.api.get(`/workout-programs/${programId}/progress`);
    return response.data;
  }

  // Nutrition
  async setNutritionGoals(data: {
    dailyCalories: number;
    dailyProtein: number;
    dailyCarbs: number;
    dailyFats: number;
    goalType?: string;
  }): Promise<any> {
    const response = await this.api.post('/nutrition/goals', data);
    return response.data;
  }

  async getNutritionGoals(): Promise<any> {
    const response = await this.api.get('/nutrition/goals');
    return response.data;
  }

  async logMeal(data: any): Promise<any> {
    const response = await this.api.post('/nutrition/meals', data);
    return response.data;
  }

  async getTodayMeals(): Promise<any[]> {
    const response = await this.api.get('/nutrition/meals/today');
    return response.data;
  }

  async getDailySummary(date?: string): Promise<any> {
    const queryParam = date ? `?date=${date}` : '';
    const response = await this.api.get(`/nutrition/summary/daily${queryParam}`);
    return response.data;
  }

  async getMealsByDateRange(startDate: string, endDate: string): Promise<any[]> {
    const response = await this.api.get(`/nutrition/meals?start_date=${startDate}&end_date=${endDate}`);
    return response.data;
  }

  async updateMeal(id: string, data: any): Promise<any> {
    const response = await this.api.patch(`/nutrition/meals/${id}`, data);
    return response.data;
  }

  async deleteMeal(id: string): Promise<void> {
    await this.api.delete(`/nutrition/meals/${id}`);
  }

  async getAiMealSuggestions(mealType: string, dietaryPreferences?: string[]): Promise<any> {
    const response = await this.api.post('/nutrition/ai/meal-suggestions', {
      mealType,
      dietaryPreferences: dietaryPreferences || [],
    });
    return response.data;
  }

  async generateAiRecipe(targetNutrition: any, dietaryPreferences?: string[], ingredients?: string[]): Promise<any> {
    const response = await this.api.post('/nutrition/ai/recipe', {
      targetNutrition,
      dietaryPreferences: dietaryPreferences || [],
      ingredients: ingredients || [],
    });
    return response.data;
  }

  async addMealFromSuggestion(data: {
    mealType: string;
    mealName: string;
    notes?: string;
    foods: Array<{
      foodName: string;
      servingSize: number;
      servings: number;
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
    }>;
  }): Promise<any> {
    const response = await this.api.post('/nutrition/ai/add-meal', data);
    return response.data;
  }

  async searchFoods(query: string): Promise<any[]> {
    const response = await this.api.get('/nutrition/foods/search', {
      params: { query },
    });
    return response.data;
  }

  async getRecentFoods(): Promise<any[]> {
    const response = await this.api.get('/nutrition/foods/recent');
    return response.data;
  }

  // Progress (Body Weight Tracking)
  async getProgress(): Promise<{ entries: ProgressEntry[]; trend?: string }> {
    const response = await this.api.get('/progress');
    return response.data;
  }

  async addProgressEntry(data: { weight: number; date?: string; notes?: string }): Promise<ProgressEntry> {
    const response = await this.api.post('/progress', data);
    return response.data;
  }
}

export const apiService = new ApiService();
