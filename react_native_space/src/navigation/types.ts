export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Home: undefined;
  Journal: undefined;
  Nutrition: undefined;
  Progress: undefined;
  Videos: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  App: undefined;
  Calculators: undefined;
  OneRepMax: undefined;
  TDEE: undefined;
  Protein: undefined;
  NewWorkout: { template?: any; repsetgoWorkout?: any };
  WorkoutDetail: { workoutId: string };
  VideoPlayer: { videoId: string };
  // Phase 2B - Progress & Analytics
  BodyMeasurements: undefined;
  ExerciseProgression: undefined;
  // Phase 2C - Engagement & Goals
  Achievements: undefined;
  Programs: undefined;
  ProgramDetail: { programId: string };
  Goals: { initialTab?: 'goals' | 'badges' | 'streaks' } | undefined;
  // Phase 3 - Nutrition
  SetGoals: undefined;
  AddMeal: { scannedFood?: any };
  BarcodeScanner: undefined;
  AIMealSuggestions: { mealType: string };
  RecipeViewer: { recipe: any };
  MealPlanner: undefined;
  NutritionInsights: undefined;
  GroceryList: { groceryList: any };
};
