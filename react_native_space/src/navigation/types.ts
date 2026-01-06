export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type RootStackParamList = {
  // Auth
  Login: undefined;
  Signup: undefined;
  Onboarding: undefined;

  // Main App
  Home: undefined;
  Journal: undefined;
  Progress: undefined;
  Videos: undefined;
  Profile: undefined;

  // Journal
  NewWorkout: { template?: any; repsetgoWorkout?: any };
  WorkoutDetail: { workoutId: string };
  WorkoutCompletion: { workoutData: any; completedGoals?: any[] };
  EditWorkout: { workoutId: string };

  // Templates
  Templates: undefined;
  TemplateDetail: { templateId: string };

  // Programs
  Programs: undefined;
  ProgramDetail: { programId: string; programName?: string; assessmentData?: any };
  Assessment: { programId: string; programName: string };

  // Progress
  BodyMeasurements: undefined;
  Goals: { initialTab?: 'goals' | 'badges' | 'streaks' };
  AchievementHistory: undefined;
  Achievements: undefined;

  // Profile
  Settings: undefined;
  EditProfile: undefined;
  ManageAccount: undefined;
  FitnessProfile: undefined;
  Privacy: undefined;
  Terms: undefined;
  Feedback: undefined;

  // Subscription
  PremiumUpgrade: undefined;

  // Videos
  VideoDetail: { videoId: string };

  // Calculators
  Calculators: undefined;
  OneRepMaxCalculator: undefined;
  PlateCalculator: undefined;
  TDEECalculator: undefined;

  // Nutrition
  Nutrition: undefined;
  NutritionGoals: undefined;
  AIMealSuggestions: undefined;
  AIRecipeGenerator: undefined;
  RecipeDetail: { recipe: any };
  SevenDayMealPlan: undefined;
};
