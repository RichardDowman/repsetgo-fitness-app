import axios, { AxiosInstance } from 'axios';
import { StorageService } from './storage';
import { API_BASE_URL } from '../constants/api';

interface ProgressEntry {
  id: string;
  weight: number;
  date: string;
  notes?: string;
  createdAt: string;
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
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async register(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<{ token: string; user: any }> {
    try {
      console.log('[API] Registering user:', { email: data.email, name: data.name });
      const response = await this.api.post('/auth/register', data);
      console.log('[API] Registration successful:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('[API] Registration failed:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      throw error;
    }
  }

  async login(data: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: any }> {
    try {
      console.log('[API] Login attempt for:', data.email);
      console.log('[API] Using API_BASE_URL:', API_BASE_URL);
      const response = await this.api.post('/auth/login', data);
      console.log('[API] Login successful');
      return response.data;
    } catch (error: any) {
      console.error('[API] Login failed:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        code: error.code,
        url: API_BASE_URL + '/auth/login',
      });
      throw error;
    }
  }

  async getUserProfile(): Promise<any> {
    const response = await this.api.get('/auth/profile');
    return response.data;
  }

  async updateUserProfile(data: any): Promise<any> {
    const response = await this.api.patch('/auth/profile', data);
    return response.data;
  }

  async updateOnboarding(data: any): Promise<any> {
    const response = await this.api.patch('/auth/onboarding', data);
    return response.data;
  }

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await this.api.patch('/auth/change-password', data);
  }

  // Templates
  async getTemplates(filters?: {
    category?: string;
    difficulty?: string;
    equipment?: string;
    search?: string;
  }): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.difficulty) params.append('difficulty', filters.difficulty);
    if (filters?.equipment) params.append('equipment', filters.equipment);
    if (filters?.search) params.append('search', filters.search);
    const response = await this.api.get(`/templates?${params.toString()}`);
    return response.data;
  }

  async getTemplateById(id: string): Promise<any> {
    const response = await this.api.get(`/templates/${id}`);
    return response.data;
  }

  async getMyTemplates(): Promise<any[]> {
    const response = await this.api.get('/templates/my-templates');
    return response.data;
  }

  async createTemplate(data: any): Promise<any> {
    const response = await this.api.post('/templates', data);
    return response.data;
  }

  async deleteTemplate(id: string): Promise<void> {
    await this.api.delete(`/templates/${id}`);
  }

  // Workouts
  async getWorkouts(): Promise<any[]> {
    const response = await this.api.get('/workouts');
    return response.data;
  }

  async getWorkoutById(id: string): Promise<any> {
    const response = await this.api.get(`/workouts/${id}`);
    return response.data;
  }

  // Alias for getWorkoutById for consistency
  async getWorkout(id: string): Promise<any> {
    return this.getWorkoutById(id);
  }

  async createWorkout(data: any): Promise<any> {
    const response = await this.api.post('/workouts', data);
    return response.data;
  }

  async updateWorkout(id: string, data: any): Promise<any> {
    const response = await this.api.patch(`/workouts/${id}`, data);
    return response.data;
  }

  async deleteWorkout(id: string): Promise<void> {
    await this.api.delete(`/workouts/${id}`);
  }

  async getExercises(): Promise<any[]> {
    const response = await this.api.get('/workouts/exercises');
    return response.data;
  }

  // RepSetGo Workouts
  async getRepSetGoWorkouts(): Promise<any[]> {
    const response = await this.api.get('/repsetgo-workouts');
    return response.data;
  }

  async getRepSetGoWorkoutsForMe(): Promise<any[]> {
    const response = await this.api.get('/repsetgo-workouts/for-me');
    return response.data;
  }

  // Personal Records
  async getPersonalRecords(): Promise<any[]> {
    const response = await this.api.get('/personal-records');
    return response.data;
  }

  async getTopPersonalRecords(limit: number = 5): Promise<any[]> {
    const response = await this.api.get(`/personal-records/top?limit=${limit}`);
    return response.data;
  }

  async getExerciseHistory(exerciseName: string): Promise<any[]> {
    const response = await this.api.get('/personal-records/exercise-history', {
      params: { exerciseName }
    });
    return response.data;
  }

  // Body Measurements
  async getBodyMeasurements(type?: string): Promise<any[]> {
    const typeParam = type ? `?type=${type}` : '';
    const response = await this.api.get(`/body-measurements${typeParam}`);
    return response.data;
  }

  async getLatestMeasurement(type: string): Promise<any> {
    const response = await this.api.get(`/body-measurements/latest/${type}`);
    return response.data;
  }

  async createBodyMeasurement(data: any): Promise<any> {
    const response = await this.api.post('/body-measurements', data);
    return response.data;
  }

  // Alias for consistency
  async addBodyMeasurement(data: any): Promise<any> {
    return this.createBodyMeasurement(data);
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

  async logGoalProgress(id: string, progress: number, notes?: string): Promise<any> {
    const response = await this.api.post(`/goals/${id}/log-progress`, { progress, notes });
    return response.data;
  }

  async getGoalTemplates(): Promise<any[]> {
    const response = await this.api.get('/goals/templates/list');
    return response.data;
  }

  async getSmartGoalSuggestions(): Promise<any[]> {
    const response = await this.api.get('/goals/suggestions/smart');
    return response.data;
  }

  async getGoalsApproachingDeadline(): Promise<any[]> {
    const response = await this.api.get('/goals/notifications/approaching');
    return response.data;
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

  async markBadgeSeen(userBadgeId: string): Promise<void> {
    await this.api.post(`/badges/${userBadgeId}/mark-seen`);
  }

  async markAllBadgesSeen(): Promise<void> {
    await this.api.post('/badges/mark-all-seen');
  }

  async getBadgesWithProgress(): Promise<any[]> {
    const response = await this.api.get('/badges/with-progress');
    return response.data;
  }

  // Streaks
  async getStreaks(): Promise<any> {
    const response = await this.api.get('/streaks');
    return response.data;
  }

  async getTopStreaks(limit: number = 10): Promise<any[]> {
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

  async getUserPrograms(): Promise<any[]> {
    const response = await this.api.get('/workout-programs/user');
    return response.data;
  }

  async getWorkoutProgram(programId: string): Promise<any> {
    const response = await this.api.get(`/workout-programs/${programId}`);
    return response.data;
  }

  async enrollInProgram(programId: string): Promise<any> {
    const response = await this.api.post(`/workout-programs/${programId}/enroll`);
    return response.data;
  }

  async exitProgram(assignmentId: string): Promise<void> {
    await this.api.delete(`/workout-programs/assignment/${assignmentId}`);
  }

  async getMyProgramProgress(programId: string): Promise<any> {
    const response = await this.api.get(`/workout-programs/${programId}/progress`);
    return response.data;
  }

  async startProgramWithAssessment(
    programId: string, 
    assessmentData: {
      squat_max: number;
      bench_max: number;
      deadlift_max: number;
      ohp_max: number;
    }
  ): Promise<any> {
    const response = await this.api.post(`/workout-programs/${programId}/start`, assessmentData);
    return response.data;
  }

  async getTodaysWorkout(): Promise<any> {
    const response = await this.api.get('/workout-programs/my-program/today');
    return response.data;
  }

  async getWeekWorkouts(weekNumber: number): Promise<any> {
    const response = await this.api.get(`/workout-programs/my-program/week/${weekNumber}`);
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

  async getAiMealSuggestions(
    mealType: string, 
    dietaryPreferences?: string[],
    preferredFoods?: string[],
    dislikedFoods?: string[],
  ): Promise<any> {
    const response = await this.api.post('/nutrition/ai/meal-suggestions', {
      mealType,
      dietaryPreferences: dietaryPreferences || [],
      preferredFoods: preferredFoods || [],
      dislikedFoods: dislikedFoods || [],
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

  async generateRecipeFromSuggestion(suggestion: {
    mealName: string;
    description?: string;
    ingredients: string[];
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    prepTime?: number;
  }): Promise<any> {
    // Map the suggestion to the AI recipe generation endpoint
    const response = await this.api.post('/nutrition/ai/recipe', {
      targetNutrition: {
        calories: suggestion.calories,
        protein: suggestion.protein,
        carbs: suggestion.carbs,
        fats: suggestion.fats,
      },
      ingredients: suggestion.ingredients,
      dietaryPreferences: [],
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
    // FIX: Changed from /nutrition/ai/add-meal to /nutrition/meals/from-suggestion
    const response = await this.api.post('/nutrition/meals/from-suggestion', data);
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

  // Recipe Favorites
  async saveFavoriteRecipe(recipe: any): Promise<any> {
    const response = await this.api.post('/nutrition/recipes/favorites', recipe);
    return response.data;
  }

  async getFavoriteRecipes(): Promise<any[]> {
    const response = await this.api.get('/nutrition/recipes/favorites');
    return response.data;
  }

  async deleteFavoriteRecipe(recipeId: string): Promise<void> {
    await this.api.delete(`/nutrition/recipes/favorites/${recipeId}`);
  }

  async exportRecipeToPDF(recipe: any): Promise<string> {
    const response = await this.api.post('/nutrition/recipes/export-pdf', { recipe });
    return response.data.pdfUrl;
  }

  async exportAllRecipesToPDF(): Promise<string> {
    const response = await this.api.post('/nutrition/recipes/export-all-pdf');
    return response.data.pdfUrl;
  }

  async generateWeeklyMealPlan(
    dietaryPreferences?: string[], 
    mealsPerDay: number = 3,
    preferredFoods?: string[],
    dislikedFoods?: string[],
  ): Promise<any> {
    const response = await this.api.post(
      '/nutrition/ai/meal-plan',
      {
        dietaryPreferences: dietaryPreferences || [],
        mealsPerDay,
        preferredFoods: preferredFoods || [],
        dislikedFoods: dislikedFoods || [],
      },
      {
        timeout: 70000, // 70 seconds (longer than backend 60s timeout)
      }
    );
    return response.data;
  }

  async setFoodPreferences(data: { preferences: Array<{ foodItem: string; category: string; preference: number }> }): Promise<any> {
    const response = await this.api.post('/nutrition/food-preferences', data);
    return response.data;
  }

  async getFoodPreferences(): Promise<any> {
    const response = await this.api.get('/nutrition/food-preferences');
    return response.data;
  }

  async generateGroceryList(mealPlan: any, servings: number = 1): Promise<any> {
    const response = await this.api.post('/nutrition/ai/grocery-list', {
      mealPlan,
      servings,
    });
    return response.data;
  }

  // Goals auto-update
  async updateGoalProgress(): Promise<void> {
    await this.api.post('/goals/update-progress');
  }

  // Exercise Library
  async getExercises(type?: string): Promise<any[]> {
    const params = type ? { type } : {};
    const response = await this.api.get('/exercises', { params });
    return response.data;
  }

  async searchExercises(query: string, type?: string): Promise<any[]> {
    const params: any = { query };
    if (type) params.type = type;
    const response = await this.api.get('/exercises/search', { params });
    return response.data;
  }

  // Videos
  async getExercisesWithVideos(): Promise<any> {
    const response = await this.api.get('/videos/exercises/with-videos');
    return response.data;
  }

  // Weekly Streaks
  async getWeeklyStreakInfo(): Promise<any> {
    const response = await this.api.get('/streaks/weekly');
    return response.data;
  }

  // Subscriptions
  async getSubscriptionStatus(): Promise<any> {
    const response = await this.api.get('/subscriptions/status');
    return response.data;
  }

  async getSubscriptionLimits(): Promise<any> {
    const response = await this.api.get('/subscriptions/limits');
    return response.data;
  }

  async startFreeTrial(): Promise<any> {
    const response = await this.api.post('/subscriptions/start-trial', {});
    return response.data;
  }

  async createCheckoutSession(data: { priceId: string }): Promise<any> {
    const response = await this.api.post('/subscriptions/checkout', data);
    return response.data;
  }

  async cancelSubscription(): Promise<any> {
    const response = await this.api.post('/subscriptions/cancel', {});
    return response.data;
  }

  async getSubscriptionPricing(): Promise<any> {
    const response = await this.api.get('/subscriptions/pricing');
    return response.data;
  }

  async createSetupIntent(): Promise<{ clientSecret: string }> {
    const response = await this.api.post('/subscriptions/setup-intent', {});
    return response.data;
  }

  async createSubscriptionWithTrial(
    paymentMethodId: string,
    priceId: string,
  ): Promise<any> {
    const response = await this.api.post('/subscriptions/create-with-trial', {
      paymentMethodId,
      priceId,
    });
    return response.data;
  }

  async requestCancellation(): Promise<{
    can_offer_discount: boolean;
    discount_offer_used: boolean;
    subscription_status: string;
  }> {
    const response = await this.api.post('/subscriptions/request-cancellation', {});
    return response.data;
  }

  async applyRetentionDiscount(): Promise<any> {
    const response = await this.api.post('/subscriptions/apply-retention-discount', {});
    return response.data;
  }

  async confirmCancellation(): Promise<any> {
    const response = await this.api.post('/subscriptions/confirm-cancellation', {});
    return response.data;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<any> {
    const response = await this.api.post('/auth/change-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  }

  async uploadProfilePicture(formData: FormData): Promise<{ profilePictureUrl: string }> {
    const response = await this.api.post('/profile/upload-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async removeProfilePicture(): Promise<void> {
    await this.api.delete('/profile/remove-picture');
  }

  async uploadProgressPhoto(data: { measurementId: string; imageData: string }): Promise<{ photoUrl: string; photoId: string }> {
    const response = await this.api.post('/progress/upload-photo', data);
    return response.data;
  }

  async deleteProgressPhoto(photoId: string): Promise<void> {
    await this.api.delete(`/progress/photos/${photoId}`);
  }

  async getProgressPhotos(measurementId: string): Promise<any[]> {
    const response = await this.api.get(`/progress/photos/${measurementId}`);
    return response.data;
  }

  // Feedback
  async submitFeedback(data: {
    name: string;
    email: string;
    feedbackType: string;
    rating: number;
    message: string;
  }): Promise<any> {
    const response = await this.api.post('/feedback', data);
    return response.data;
  }
}

export const apiService = new ApiService();
