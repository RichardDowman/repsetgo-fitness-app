export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type AppTabsParamList = {
  Home: undefined;
  Journal: undefined;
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
};
