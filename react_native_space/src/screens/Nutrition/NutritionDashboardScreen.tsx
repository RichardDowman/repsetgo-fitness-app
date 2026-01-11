import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Alert,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import {
  Text,
  FAB,
  Card,
  ProgressBar,
  Button,
  Surface,
  IconButton,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { UPGRADE_MESSAGES } from '../../constants/upgradeMessages';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

export default function NutritionDashboardScreen({ navigation }: any) {
  const { canAccessMealPlanner, refreshStatus, refreshLimits } = useSubscription();
  const [summary, setSummary] = useState<any>(null);
  const [todayMeals, setTodayMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasGoals, setHasGoals] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      console.log('[NutritionDashboardScreen] Screen focused - refreshing subscription...');
      refreshStatus();
      refreshLimits();
      loadData();
    }, [refreshStatus, refreshLimits])
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
          <IconButton
            icon="book-variant"
            iconColor="white"
            size={22}
            onPress={() => navigation.navigate('FavoriteRecipes')}
          />
          <IconButton
            icon="cog"
            iconColor="white"
            size={22}
            onPress={() => navigation.navigate('SetGoals')}
          />
        </View>
      ),
    });
  }, [navigation]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Check if user has nutrition goals
      try {
        const goalsData = await apiService.getNutritionGoals();
        setHasGoals(true);
      } catch (error: any) {
        if (error.response?.status === 404) {
          setHasGoals(false);
        }
      }

      // Load daily summary
      const summaryData = await apiService.getDailySummary();
      setSummary(summaryData);

      // Load today's meals
      const mealsData = await apiService.getTodayMeals();
      setTodayMeals(mealsData);
    } catch (error: any) {
      console.error('Error loading nutrition data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleViewMealRecipe = async (meal: any) => {
    console.log('[NutritionDashboard] View meal recipe:', meal);
    
    try {
      setLoading(true);
      
      // Generate recipe from meal data
      const targetNutrition = {
        calories: Math.round(meal.totalNutrition.calories),
        protein: Math.round(meal.totalNutrition.protein),
        carbs: Math.round(meal.totalNutrition.carbs),
        fats: Math.round(meal.totalNutrition.fats),
      };
      
      // Extract food names as ingredients
      const ingredients = meal.foods.map((food: any) => food.foodName);
      
      const recipe = await apiService.generateAiRecipe(
        targetNutrition,
        [], // No dietary preferences for logged meals
        ingredients
      );
      
      setLoading(false);
      
      // Navigate to recipe viewer
      navigation.navigate('RecipeViewer' as never, { recipe } as never);
    } catch (error: any) {
      setLoading(false);
      console.error('[NutritionDashboard] Error generating recipe:', error);
      
      if (Platform.OS === 'web') {
        window.alert(error.response?.data?.message || 'Failed to generate recipe. Please try again.');
      } else {
        Alert.alert('Error', error.response?.data?.message || 'Failed to generate recipe. Please try again.');
      }
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    console.log('[NutritionDashboard] Delete meal called with ID:', mealId);
    
    // Web-compatible confirmation dialog
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to delete this meal?');
      if (!confirmed) {
        console.log('[NutritionDashboard] Delete cancelled by user');
        return;
      }
      
      try {
        console.log('[NutritionDashboard] Deleting meal:', mealId);
        await apiService.deleteMeal(mealId);
        console.log('[NutritionDashboard] Delete successful, reloading data');
        loadData();
      } catch (error) {
        console.error('[NutritionDashboard] Delete error:', error);
        window.alert('Failed to delete meal');
      }
    } else {
      // Native Alert for mobile
      Alert.alert(
        'Delete Meal',
        'Are you sure you want to delete this meal?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                console.log('[NutritionDashboard] Deleting meal:', mealId);
                await apiService.deleteMeal(mealId);
                console.log('[NutritionDashboard] Delete successful, reloading data');
                loadData();
              } catch (error) {
                console.error('[NutritionDashboard] Delete error:', error);
                Alert.alert('Error', 'Failed to delete meal');
              }
            },
          },
        ]
      );
    }
  };

  const getMealTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'breakfast':
        return 'coffee';
      case 'lunch':
        return 'food';
      case 'dinner':
        return 'silverware-fork-knife';
      case 'snack':
        return 'food-apple';
      default:
        return 'food';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  // Onboarding Screen when no goals are set
  if (!hasGoals) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.onboardingContainer}>
          {/* Welcome Header */}
          <View style={styles.onboardingHeader}>
            <Text variant="headlineLarge" style={styles.onboardingTitle}>
              Welcome to Nutrition Tracking
            </Text>
            <Text variant="bodyLarge" style={styles.onboardingSubtitle}>
              Let's get you started on your nutrition journey
            </Text>
          </View>

          {/* 3-Step Process */}
          <View style={styles.stepsContainer}>
            {/* Step 1 */}
            <Surface style={styles.stepCard} elevation={2}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="titleMedium" style={styles.stepTitle}>
                  Set Your Goals
                </Text>
                <Text variant="bodyMedium" style={styles.stepDescription}>
                  Define your daily calorie and macro targets based on your fitness goals
                </Text>
              </View>
            </Surface>

            {/* Step 2 */}
            <Surface style={styles.stepCard} elevation={2}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="titleMedium" style={styles.stepTitle}>
                  Log Your Meals
                </Text>
                <Text variant="bodyMedium" style={styles.stepDescription}>
                  Scan barcodes or search our 2M+ food database to track what you eat
                </Text>
              </View>
            </Surface>

            {/* Step 3 */}
            <Surface style={styles.stepCard} elevation={2}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text variant="titleMedium" style={styles.stepTitle}>
                  Monitor Progress
                </Text>
                <Text variant="bodyMedium" style={styles.stepDescription}>
                  Track your daily intake and get AI-powered insights and meal suggestions
                </Text>
              </View>
            </Surface>
          </View>

          {/* Features List */}
          <View style={styles.featuresContainer}>
            <Text variant="titleMedium" style={styles.featuresTitle}>
              What You'll Get:
            </Text>
            {[
              'Daily calorie and macro tracking',
              'Barcode scanner for instant logging',
              'AI meal suggestions and recipes',
              'Weekly meal planning',
              'Nutrition insights and tips',
            ].map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Text style={styles.featureBullet}>✓</Text>
                <Text variant="bodyMedium" style={styles.featureText}>
                  {feature}
                </Text>
              </View>
            ))}
          </View>

          {/* CTA Button */}
          <Button
            mode="contained"
            onPress={() => navigation.navigate('SetGoals')}
            style={styles.onboardingButton}
            contentStyle={styles.onboardingButtonContent}
            labelStyle={styles.onboardingButtonLabel}
          >
            Get Started - Set Your Goals
          </Button>

          {/* Helper Text */}
          <Text variant="bodySmall" style={styles.helperText}>
            Takes less than 2 minutes to set up
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const calorieProgress = summary?.goals
    ? (summary.consumed.calories / summary.goals.calories) * 100
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Calorie Progress Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>
              Today's Calories
            </Text>
            <View style={styles.calorieContainer}>
              <View style={styles.calorieCircle}>
                <Text variant="displaySmall" style={styles.calorieNumber}>
                  {summary?.consumed?.calories || 0}
                </Text>
                <Text variant="bodySmall" style={styles.calorieGoal}>
                  of {summary?.goals?.calories || 0}
                </Text>
              </View>
            </View>
            <ProgressBar
              progress={Math.min(calorieProgress / 100, 1)}
              color={calorieProgress > 100 ? '#FF6B6B' : COLORS.primary}
              style={styles.progressBar}
            />
            <Text variant="bodySmall" style={styles.remainingText}>
              {summary?.remaining?.calories > 0
                ? `${summary.remaining.calories} cal remaining`
                : `${Math.abs(summary?.remaining?.calories || 0)} cal over goal`}
            </Text>
          </Card.Content>
        </Card>

        {/* Macros Breakdown */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>
              Today's Macros
            </Text>
            <View style={styles.macrosContainer}>
              <View style={styles.macroItem}>
                <Text variant="titleLarge" style={[styles.macroValue, { color: '#FF6B9D' }]}>
                  {summary?.consumed?.protein || 0}g
                </Text>
                <Text variant="bodySmall" style={styles.macroLabel}>
                  Protein
                </Text>
                <Text variant="bodySmall" style={styles.macroGoal}>
                  Goal: {summary?.goals?.protein || 0}g
                </Text>
              </View>
              <View style={styles.macroItem}>
                <Text variant="titleLarge" style={[styles.macroValue, { color: '#FFB86F' }]}>
                  {summary?.consumed?.carbs || 0}g
                </Text>
                <Text variant="bodySmall" style={styles.macroLabel}>
                  Carbs
                </Text>
                <Text variant="bodySmall" style={styles.macroGoal}>
                  Goal: {summary?.goals?.carbs || 0}g
                </Text>
              </View>
              <View style={styles.macroItem}>
                <Text variant="titleLarge" style={[styles.macroValue, { color: '#4ECDC4' }]}>
                  {summary?.consumed?.fats || 0}g
                </Text>
                <Text variant="bodySmall" style={styles.macroLabel}>
                  Fats
                </Text>
                <Text variant="bodySmall" style={styles.macroGoal}>
                  Goal: {summary?.goals?.fats || 0}g
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* AI Features - Horizontal Cards */}
        <View style={styles.aiContainer}>
          <TouchableOpacity
            style={[styles.aiCardHorizontal, { backgroundColor: '#E3F2FD' }]}
            onPress={() => navigation.navigate('AIMealSuggestions')}
            activeOpacity={0.7}
          >
            <View style={[styles.aiCardIconContainerHorizontal, { backgroundColor: '#1976D2' }]}>
              <IconButton icon="lightbulb-on" size={28} iconColor="#FFFFFF" style={{ margin: 0 }} />
            </View>
            <View style={styles.aiCardContent}>
              <Text variant="titleMedium" style={styles.aiCardTitleHorizontal}>
                Meal Generator
              </Text>
              <Text variant="bodySmall" style={styles.aiCardSubtitleHorizontal}>
                Personalised meal recommendations
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.aiCardHorizontal, { backgroundColor: '#F1F8E9' }]}
            onPress={() => {
              if (canAccessMealPlanner) {
                navigation.navigate('MealPlanner');
              } else {
                setUpgradeModalVisible(true);
              }
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.aiCardIconContainerHorizontal, { backgroundColor: '#689F38' }]}>
              <IconButton icon="calendar-month" size={28} iconColor="#FFFFFF" style={{ margin: 0 }} />
            </View>
            <View style={styles.aiCardContent}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text variant="titleMedium" style={styles.aiCardTitleHorizontal}>
                  Meal Planner
                </Text>
                {!canAccessMealPlanner && (
                  <Icon name="lock" size={16} color={COLORS.textLight} />
                )}
              </View>
              <Text variant="bodySmall" style={styles.aiCardSubtitleHorizontal}>
                Smart 7-day meal plan with shopping list
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.aiCardHorizontal, { backgroundColor: '#FFF3E0' }]}
            onPress={() => navigation.navigate('NutritionInsights')}
            activeOpacity={0.7}
          >
            <View style={[styles.aiCardIconContainerHorizontal, { backgroundColor: '#F57C00' }]}>
              <IconButton icon="chart-line" size={28} iconColor="#FFFFFF" style={{ margin: 0 }} />
            </View>
            <View style={styles.aiCardContent}>
              <Text variant="titleMedium" style={styles.aiCardTitleHorizontal}>
                Insights
              </Text>
              <Text variant="bodySmall" style={styles.aiCardSubtitleHorizontal}>
                Progress analysis and nutrition trends
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Meals Section */}
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Today's Meals
        </Text>

        {todayMeals.length === 0 ? (
          <Surface style={styles.emptyMealsCard}>
            <Text variant="bodyMedium" style={styles.emptyMealsText}>
              No meals logged today. Tap the button below to add a meal.
            </Text>
          </Surface>
        ) : (
          todayMeals.map((meal) => (
            <Card 
              key={meal.id} 
              style={styles.mealCard}
              onPress={() => handleViewMealRecipe(meal)}
            >
              <Card.Content>
                <View style={styles.mealHeader}>
                  <View style={styles.mealTitleRow}>
                    <IconButton
                      icon={getMealTypeIcon(meal.mealType)}
                      size={24}
                      style={styles.mealIcon}
                    />
                    <Text variant="titleMedium">{meal.mealName || meal.mealType}</Text>
                  </View>
                  <IconButton
                    icon="delete"
                    size={20}
                    onPress={() => handleDeleteMeal(meal.id)}
                  />
                </View>
                <View style={styles.mealNutrition}>
                  <Text variant="bodySmall" style={styles.nutritionText}>
                    {Math.round(meal.totalNutrition.calories)} cal
                  </Text>
                  <Text variant="bodySmall" style={styles.nutritionDot}>
                    •
                  </Text>
                  <Text variant="bodySmall" style={styles.nutritionText}>
                    P: {Math.round(meal.totalNutrition.protein)}g
                  </Text>
                  <Text variant="bodySmall" style={styles.nutritionDot}>
                    •
                  </Text>
                  <Text variant="bodySmall" style={styles.nutritionText}>
                    C: {Math.round(meal.totalNutrition.carbs)}g
                  </Text>
                  <Text variant="bodySmall" style={styles.nutritionDot}>
                    •
                  </Text>
                  <Text variant="bodySmall" style={styles.nutritionText}>
                    F: {Math.round(meal.totalNutrition.fats)}g
                  </Text>
                </View>
                {meal.foods.map((food: any, index: number) => (
                  <Text key={index} variant="bodySmall" style={styles.foodItem}>
                    • {food.foodName} ({food.servings} serving)
                  </Text>
                ))}
              </Card.Content>
            </Card>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Buttons */}
      <FAB.Group
        open={fabOpen}
        visible
        icon={fabOpen ? 'close' : 'plus'}
        actions={[
          {
            icon: 'barcode-scan',
            label: 'Scan Barcode',
            onPress: () => {
              setFabOpen(false);
              navigation.navigate('BarcodeScanner');
            },
          },
          {
            icon: 'food',
            label: 'Add Meal',
            onPress: () => {
              setFabOpen(false);
              navigation.navigate('AddMeal');
            },
          },
        ]}
        onStateChange={({ open }) => setFabOpen(open)}
        style={styles.fab}
        fabStyle={{ backgroundColor: '#C62828' }}
        color="#FFFFFF"
      />

      {/* Upgrade Modal for Meal Planner */}
      <UpgradeModal
        visible={upgradeModalVisible}
        onClose={() => setUpgradeModalVisible(false)}
        title={UPGRADE_MESSAGES.meal_planner.title}
        message={UPGRADE_MESSAGES.meal_planner.message}
        features={UPGRADE_MESSAGES.meal_planner.features}
        source="meal_planner"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    padding: 16,
  },
  dashboardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  dashboardTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: -8, // Offset IconButton padding
  },
  card: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1A1A2E',
  },
  calorieContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  calorieCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 8,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F4FF',
  },
  calorieNumber: {
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  calorieGoal: {
    color: '#666',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  remainingText: {
    textAlign: 'center',
    marginTop: 8,
    color: '#666',
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  macroItem: {
    alignItems: 'center',
  },
  macroValue: {
    fontWeight: 'bold',
  },
  macroLabel: {
    color: '#666',
    marginTop: 4,
  },
  macroGoal: {
    color: '#999',
    fontSize: 11,
    marginTop: 2,
  },
  aiContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
    marginTop: 16,
  },
  aiCardHorizontal: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    minHeight: 88,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  aiCardIconContainerHorizontal: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  aiCardContent: {
    flex: 1,
  },
  aiCardTitleHorizontal: {
    color: '#1A1A2E',
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 4,
  },
  aiCardSubtitleHorizontal: {
    color: '#666',
    fontSize: 13,
    lineHeight: 18,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginVertical: 16,
    color: '#1A1A2E',
  },
  emptyMealsCard: {
    padding: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    elevation: 1,
  },
  emptyMealsText: {
    textAlign: 'center',
    color: '#666',
  },
  mealCard: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    elevation: 1,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  mealTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  mealIcon: {
    margin: 0,
  },
  mealNutrition: {
    flexDirection: 'row',
    marginVertical: 8,
    alignItems: 'center',
  },
  nutritionText: {
    color: '#424242',
    fontWeight: '600',
  },
  nutritionDot: {
    marginHorizontal: 6,
    color: '#757575',
  },
  foodItem: {
    color: '#424242',
    marginTop: 4,
    fontSize: 13,
  },
  emptyTitle: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    color: '#1A1A2E',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 24,
  },
  button: {
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  // Onboarding Styles
  onboardingContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  onboardingHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  onboardingTitle: {
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1A1A2E',
    marginBottom: 12,
  },
  onboardingSubtitle: {
    textAlign: 'center',
    color: '#666',
  },
  stepsContainer: {
    marginBottom: 32,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  stepContent: {
    flex: 1,
    paddingTop: 4,
  },
  stepTitle: {
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  stepDescription: {
    color: '#666',
    lineHeight: 22,
  },
  featuresContainer: {
    backgroundColor: '#F5F7FA',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  featuresTitle: {
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  featureBullet: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: 'bold',
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    flex: 1,
    color: '#333',
    lineHeight: 22,
  },
  onboardingButton: {
    borderRadius: 12,
    marginBottom: 12,
  },
  onboardingButtonContent: {
    paddingVertical: 8,
  },
  onboardingButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  helperText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
});
