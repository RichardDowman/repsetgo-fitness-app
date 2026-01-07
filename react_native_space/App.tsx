import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { BadgeProvider } from './src/context/BadgeContext';
import { SubscriptionProvider } from './src/contexts/SubscriptionContext';
import { GlobalBadgeCelebration } from './src/components/GlobalBadgeCelebration';
import { COLORS } from './src/constants/colors';
import { View, ActivityIndicator, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBoundary } from './src/components/ErrorBoundary';

// Load Material Design Icons for web
if (Platform.OS === 'web') {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/css/materialdesignicons.min.css';
  document.head.appendChild(link);
}

// Custom theme for react-native-paper
const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: COLORS.primary,
    accent: COLORS.accent,
    error: COLORS.error,
    onSurface: COLORS.text, // Text color on surfaces
    onSurfaceVariant: COLORS.text, // Input text color
  },
};
import { HomeIcon, JournalIcon, ProgressIcon, ProfileIcon, NutritionIcon, ProgramsIcon } from './src/components/TabIcons';

// Import screens
import { LoginScreen } from './src/screens/Auth/LoginScreen';
import { RegisterScreen } from './src/screens/Auth/RegisterScreen';
import { ForgotPasswordScreen } from './src/screens/Auth/ForgotPasswordScreen';
import { OnboardingScreen } from './src/screens/Onboarding/OnboardingScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { JournalScreen } from './src/screens/Journal/JournalScreen';
import { NewWorkoutScreen } from './src/screens/Journal/NewWorkoutScreen';
import { WorkoutDetailScreen } from './src/screens/Journal/WorkoutDetailScreen';
import { ProgressScreen } from './src/screens/Progress/ProgressScreen';
import ProfileScreen from './src/screens/Profile/ProfileScreen';
import ManageAccountScreen from './src/screens/Account/ManageAccountScreen';
import FitnessProfileScreen from './src/screens/Profile/FitnessProfileScreen';
import PrivacyScreen from './src/screens/Profile/PrivacyScreen';
import TermsScreen from './src/screens/Profile/TermsScreen';
import { FeedbackScreen } from './src/screens/FeedbackScreen';
import { PremiumUpgradeScreen } from './src/screens/Subscription/PremiumUpgradeScreen';
import { CalculatorsScreen } from './src/screens/Calculators/CalculatorsScreen';
import { OneRepMaxScreen } from './src/screens/Calculators/OneRepMaxScreen';
import { TDEEScreen } from './src/screens/Calculators/TDEEScreen';
import { ProteinScreen } from './src/screens/Calculators/ProteinScreen';
// Phase 2B - Progress & Analytics
import { BodyMeasurementsScreen } from './src/screens/BodyMeasurements/BodyMeasurementsScreen';
import { ExerciseProgressionScreen } from './src/screens/Progress/ExerciseProgressionScreen';
// Phase 2C - Engagement & Goals
import { AchievementsScreen } from './src/screens/Achievements/AchievementsScreen';
import { ProgramsScreen } from './src/screens/Programs/ProgramsScreen';
import { ProgramDetailScreen } from './src/screens/Programs/ProgramDetailScreen';
import AssessmentScreen from './src/screens/Programs/AssessmentScreen';
import { GoalsScreen } from './src/screens/Goals/GoalsScreen';
// Phase 3 - Nutrition
import { NutritionDashboardScreen, SetGoalsScreen as NutritionGoalsScreen, AddMealScreen, BarcodeScannerScreen, AIMealSuggestionsScreen, RecipeViewerScreen, MealPlannerScreen, NutritionInsightsScreen, GroceryListScreen, AIRecipeGeneratorScreen, FavoriteRecipesScreen } from './src/screens/Nutrition';
import RecipeDetailScreen from './src/screens/Nutrition/RecipeDetailScreen';
import { EnhancedGoalsScreen } from './src/screens/Goals/EnhancedGoalsScreen';
import { AchievementHistoryScreen } from './src/screens/Achievements/AchievementHistoryScreen';
import WorkoutCompletionScreen from './src/screens/Journal/WorkoutCompletionScreen';
import PaywallScreen from './src/screens/Subscription/PaywallScreen';

import { AuthStackParamList, AppTabsParamList, RootStackParamList } from './src/navigation/types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppTabs = createBottomTabNavigator<AppTabsParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

// Auth Stack Navigator
const AuthNavigator = () => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </AuthStack.Navigator>
  );
};

// App Tabs Navigator
const AppTabsNavigator = () => {
  return (
    <AppTabs.Navigator
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.white,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <AppTabs.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'RepSetGo',
          headerShown: false,
          tabBarIcon: ({ color }) => <HomeIcon color={color} size={24} />,
        }}
      />
      <AppTabs.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          title: 'Workout Journal',
          tabBarIcon: ({ color }) => <JournalIcon color={color} size={24} />,
        }}
      />
      <AppTabs.Screen
        name="Nutrition"
        component={NutritionDashboardScreen}
        options={{
          title: 'Nutrition',
          tabBarIcon: ({ color }) => <NutritionIcon color={color} size={24} />,
        }}
      />
      <AppTabs.Screen
        name="Programs"
        component={ProgramsScreen}
        options={{
          title: 'Programs',
          tabBarIcon: ({ color }) => <ProgramsIcon color={color} size={24} />,
        }}
      />
      <AppTabs.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => <ProgressIcon color={color} size={24} />,
        }}
      />
      <AppTabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <ProfileIcon color={color} size={24} />,
        }}
      />
    </AppTabs.Navigator>
  );
};

// Root Stack Navigator
const RootNavigator = ({ navigationRef }: { navigationRef: React.RefObject<any> }) => {
  const { isAuthenticated, isLoading, user, needsOnboarding, isFirstTimeUser } = useAuth();

  // Log authentication state changes
  React.useEffect(() => {
    console.log('RootNavigator: Auth state changed ->', { 
      isAuthenticated, 
      isLoading, 
      userEmail: user?.email || 'null',
      needsOnboarding,
      isFirstTimeUser
    });
  }, [isAuthenticated, isLoading, user, needsOnboarding, isFirstTimeUser]);

  // Redirect new signups to Profile tab after auth
  React.useEffect(() => {
    if (isAuthenticated && isFirstTimeUser && needsOnboarding && navigationRef.current) {
      console.log('New user detected - navigating to Profile tab for onboarding');
      // Navigate to Profile tab for new signups to complete onboarding
      setTimeout(() => {
        navigationRef.current?.navigate('App', { 
          screen: 'Profile'
        });
      }, 100);
    }
  }, [isAuthenticated, isFirstTimeUser, needsOnboarding]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.white }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  console.log('RootNavigator: Rendering with isAuthenticated =', isAuthenticated, 'needsOnboarding =', needsOnboarding);

  return (
    <RootStack.Navigator 
      screenOptions={({ navigation, route }) => ({
        headerShown: true,
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: COLORS.white,
        headerTitleStyle: { fontWeight: 'bold' },
        // Add home icon to all authenticated screens except "App" (which is the tabs navigator containing Home)
        headerRight: isAuthenticated && route.name !== 'App' ? () => (
          <TouchableOpacity
            onPress={() => navigation.navigate('App')}
            style={{ marginRight: 15 }}
          >
            <Ionicons name="home" size={24} color={COLORS.white} />
          </TouchableOpacity>
        ) : undefined,
      })}
    >
      {!isAuthenticated ? (
        <RootStack.Screen
          name="Auth"
          component={AuthNavigator}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <RootStack.Screen
            name="App"
            component={AppTabsNavigator}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="Onboarding"
            component={OnboardingScreen}
            options={{
              title: 'Complete Your Profile',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="Paywall"
            component={PaywallScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Calculators"
            component={CalculatorsScreen}
            options={{
              title: 'Calculators',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="OneRepMax"
            component={OneRepMaxScreen}
            options={{
              title: '1-Rep Max Calculator',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="TDEE"
            component={TDEEScreen}
            options={{
              title: 'TDEE Calculator',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="Protein"
            component={ProteinScreen}
            options={{
              title: 'Protein Calculator',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="NewWorkout"
            component={NewWorkoutScreen}
            options={{
              title: 'Log Workout',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="WorkoutDetail"
            component={WorkoutDetailScreen}
            options={{
              title: 'Workout Details',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="WorkoutCompletion"
            component={WorkoutCompletionScreen}
            options={{
              title: 'Workout Complete!',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
              headerLeft: () => null, // Prevent back navigation
            }}
          />
          <RootStack.Screen
            name="BodyMeasurements"
            component={BodyMeasurementsScreen}
            options={{
              title: 'Body Measurements',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="ExerciseProgression"
            component={ExerciseProgressionScreen}
            options={{
              title: 'Exercise Progression',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="Achievements"
            component={AchievementsScreen}
            options={{
              title: 'Achievements',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="Programs"
            component={ProgramsScreen}
            options={{
              title: 'Training Programs',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="ProgramDetail"
            component={ProgramDetailScreen}
            options={{
              title: 'Program Details',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="Assessment"
            component={AssessmentScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Goals"
            component={EnhancedGoalsScreen}
            options={{
              title: 'Goals',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="AchievementHistory"
            component={AchievementHistoryScreen}
            options={{
              title: 'Your Journey',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="SetGoals"
            component={NutritionGoalsScreen}
            options={{
              title: 'Set Nutrition Goals',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="AddMeal"
            component={AddMealScreen}
            options={{
              title: 'Add Meal',
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          />
          <RootStack.Screen
            name="BarcodeScanner"
            component={BarcodeScannerScreen}
            options={{
              title: 'Scan Barcode',
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="AIMealSuggestions"
            component={AIMealSuggestionsScreen}
            options={{
              title: 'AI Meal Suggestions',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="RecipeViewer"
            component={RecipeViewerScreen}
            options={{
              title: 'Recipe',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="RecipeDetail"
            component={RecipeDetailScreen}
            options={{
              title: 'Recipe Details',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="AIRecipeGenerator"
            component={AIRecipeGeneratorScreen}
            options={{
              title: 'AI Recipe Generator',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="FavoriteRecipes"
            component={FavoriteRecipesScreen}
            options={{
              title: 'Cookbook',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="MealPlanner"
            component={MealPlannerScreen}
            options={{
              title: 'Weekly Meal Plan',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="NutritionInsights"
            component={NutritionInsightsScreen}
            options={{
              title: 'Nutrition Insights',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="GroceryList"
            component={GroceryListScreen}
            options={{
              title: 'Grocery List',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="PremiumUpgrade"
            component={PremiumUpgradeScreen}
            options={{
              title: 'Upgrade to Premium',
              headerShown: true,
            }}
          />
          <RootStack.Screen
            name="ManageAccount"
            component={ManageAccountScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="FitnessProfile"
            component={FitnessProfileScreen}
            options={{
              title: 'Fitness Profile',
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Privacy"
            component={PrivacyScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Terms"
            component={TermsScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Feedback"
            component={FeedbackScreen}
            options={{
              headerShown: false,
            }}
          />
        </>
      )}
    </RootStack.Navigator>
  );
};

// Conditional Stripe import (not available on web)
let StripeProvider: any = ({ children }: any) => <>{children}</>;
if (Platform.OS !== 'web') {
  const stripe = require('@stripe/stripe-react-native');
  StripeProvider = stripe.StripeProvider;
}

// Main App Component
export default function App() {
  console.log('🚀 RepSetGo App initializing...');
  
  const navigationRef = React.useRef<any>(null);

  const stripeConfig = Platform.OS !== 'web' ? {
    publishableKey: "pk_test_51OaPUCLJjPsWYjSDBWTMJIcqNsvYyRDXsFdpjpvMcGzCVFPdPZVsvjY8TWHxNu9JuYIwkw27rhaSzGE0V90dStWU00DA93l0xA",
    merchantIdentifier: "merchant.com.repsetgo"
  } : {};

  console.log('✅ App component rendered, platform:', Platform.OS);

  return (
    <ErrorBoundary>
      <StripeProvider {...stripeConfig}>
        <SafeAreaProvider>
          <PaperProvider theme={theme}>
            <AuthProvider>
              <SubscriptionProvider>
                <BadgeProvider>
                  <NavigationContainer ref={navigationRef}>
                    <RootNavigator navigationRef={navigationRef} />
                    <StatusBar style="light" />
                  </NavigationContainer>
                  <GlobalBadgeCelebration />
                </BadgeProvider>
              </SubscriptionProvider>
            </AuthProvider>
          </PaperProvider>
        </SafeAreaProvider>
        <Toast />
      </StripeProvider>
    </ErrorBoundary>
  );
}