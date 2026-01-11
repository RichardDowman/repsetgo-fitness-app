import React, { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform, Animated, TouchableOpacity } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Chip, FAB, ProgressBar, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { FoodPreferencesSelector } from '../../components/nutrition/FoodPreferencesSelector';

const MealPlannerScreen: React.FC = () => {
  const navigation = useNavigation();
  const { canAccessMealPlanner, refreshStatus, refreshLimits } = useSubscription();
  const [loading, setLoading] = useState(false);
  const [mealPlan, setMealPlan] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState('monday');
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [preferredFoods, setPreferredFoods] = useState<string[]>([]);
  const [dislikedFoods, setDislikedFoods] = useState<string[]>([]);
  const [showFoodPreferences, setShowFoodPreferences] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Planning your week...');
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const dietaryOptions = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'High-Protein', 'Low-Carb', 'Keto'];
  
  const mealPlanLoadingMessages = [
    'Planning your weekly meals...',
    'Balancing nutrition across 7 days...',
    'Optimising for variety...',
    'Calculating daily macros...',
    'Creating breakfast options...',
    'Designing lunch meals...',
    'Preparing dinner selections...',
    'Finalising your meal plan...',
  ];

  // Refresh subscription status when screen is focused
  useFocusEffect(
    useCallback(() => {
      console.log('[MealPlannerScreen] Screen focused - refreshing subscription...');
      refreshStatus();
      refreshLimits();
    }, [refreshStatus, refreshLimits])
  );

  // Set header button for reload when meal plan exists
  useLayoutEffect(() => {
    if (mealPlan) {
      navigation.setOptions({
        headerRight: () => (
          <IconButton
            icon="reload"
            iconColor={COLORS.white}
            size={24}
            onPress={() => {
              if (Platform.OS === 'web') {
                if (window.confirm('Are you sure you want to refresh your weekly meal plan?')) {
                  setMealPlan(null);
                }
              } else {
                Alert.alert(
                  'Refresh Meal Plan',
                  'Are you sure you want to refresh your weekly meal plan?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Refresh', onPress: () => setMealPlan(null) }
                  ]
                );
              }
            }}
          />
        ),
      });
    } else {
      // Remove header button when no meal plan
      navigation.setOptions({
        headerRight: () => null,
      });
    }
  }, [navigation, mealPlan]);

  useEffect(() => {
    if (loading) {
      let progress = 0;
      let messageIndex = 0;
      const progressInterval = setInterval(() => {
        progress += 0.015;
        if (progress > 0.95) progress = 0.95;
        setLoadingProgress(progress);
        Animated.timing(progressAnim, {
          toValue: progress,
          duration: 200,
          useNativeDriver: false,
        }).start();
      }, 500);

      const messageInterval = setInterval(() => {
        messageIndex = (messageIndex + 1) % mealPlanLoadingMessages.length;
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => {
          setLoadingMessage(mealPlanLoadingMessages[messageIndex]);
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }).start();
        });
      }, 3000);

      return () => {
        clearInterval(progressInterval);
        clearInterval(messageInterval);
      };
    }
  }, [loading]);
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const generatePlan = async () => {
    // Check premium access
    if (!canAccessMealPlanner) {
      setUpgradeModalVisible(true);
      return;
    }

    try {
      setLoading(true);
      const data = await apiService.generateWeeklyMealPlan(
        selectedPreferences.length > 0 ? selectedPreferences : undefined, 
        3,
        preferredFoods,
        dislikedFoods
      );
      setMealPlan(data);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to generate meal plan');
    } finally {
      setLoading(false);
    }
  };

  const handleFoodPreferencesChange = (preferred: string[], disliked: string[]) => {
    setPreferredFoods(preferred);
    setDislikedFoods(disliked);
  };

  const togglePreference = (pref: string) => {
    if (selectedPreferences.includes(pref)) {
      setSelectedPreferences(selectedPreferences.filter((p) => p !== pref));
    } else {
      setSelectedPreferences([...selectedPreferences, pref]);
    }
  };

  const handleGroceryList = async () => {
    if (!mealPlan?.mealPlan) return;
    try {
      setLoading(true);
      const groceryList = await apiService.generateGroceryList(mealPlan.mealPlan, 1);
      setLoading(false);
      navigation.navigate('GroceryList' as never, { groceryList } as never);
    } catch (error) {
      setLoading(false);
      Alert.alert('Error', 'Failed to generate grocery list');
    }
  };

  const handleViewRecipe = async (meal: any) => {
    try {
      setLoading(true);
      setLoadingMessage('Generating full recipe...');
      
      const recipe = await apiService.generateRecipeFromSuggestion({
        mealName: meal.name,
        description: meal.description,
        ingredients: meal.ingredients,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        prepTime: meal.prepTime || 20,
      });
      
      setLoading(false);
      navigation.navigate('RecipeViewer' as never, { recipe } as never);
    } catch (error: any) {
      setLoading(false);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate recipe';
      if (Platform.OS === 'web') {
        window.alert(`Error\n\n${errorMessage}`);
      } else {
        Alert.alert('Error', errorMessage);
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.premiumLoadingContainer}>
          <View style={styles.loadingHeader}>
            <Text style={styles.loadingTitle}>RepSetGo 7-Day Prep Chef</Text>
            <Text style={styles.loadingSubtitle}>Smart Weekly Planning</Text>
          </View>
          
          <View style={styles.iconContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
          </View>
          
          <View style={styles.progressContainer}>
            <ProgressBar 
              progress={loadingProgress} 
              color="#4CAF50"
              style={styles.progressBar}
            />
            <Text style={[styles.progressText, { color: '#4CAF50' }]}>
              {Math.round(loadingProgress * 100)}%
            </Text>
          </View>
          
          <Animated.View style={[styles.messageContainer, { opacity: fadeAnim }]}>
            <Text style={styles.loadingMessage}>{loadingMessage}</Text>
          </Animated.View>
          
          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              Creating a comprehensive meal plan with balanced nutrition for every day of the week
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!mealPlan) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingTop: 16, paddingHorizontal: 16 }}>
          {/* Food Preferences Selector */}
          <FoodPreferencesSelector 
            onPreferencesChange={handleFoodPreferencesChange}
            autoSave={false}
          />

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.cardTitle}>Dietary Preferences (Optional):</Text>
              <View style={styles.chipsContainer}>
                {dietaryOptions.map((option) => (
                  <Chip key={option} selected={selectedPreferences.includes(option)} onPress={() => togglePreference(option)} style={styles.chip} mode={selectedPreferences.includes(option) ? 'flat' : 'outlined'}>
                    {option}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>

          <Button mode="contained" onPress={generatePlan} style={styles.generateButton} icon="calendar-star">
            Generate 7-Day Plan
          </Button>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const currentDayMeals = mealPlan.mealPlan[selectedDay] || [];
  const dailyTotals = currentDayMeals.reduce((acc: any, meal: any) => ({
    calories: acc.calories + (meal.calories || 0),
    protein: acc.protein + (meal.protein || 0),
    carbs: acc.carbs + (meal.carbs || 0),
    fats: acc.fats + (meal.fats || 0),
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysScroll}>
          {days.map((day) => (
            <Chip key={day} selected={selectedDay === day} onPress={() => setSelectedDay(day)} style={styles.dayChip} mode={selectedDay === day ? 'flat' : 'outlined'} textStyle={selectedDay === day ? { color: '#FFF' } : {}}>
              {day.charAt(0).toUpperCase() + day.slice(1, 3)}
            </Chip>
          ))}
        </ScrollView>

        <Card style={styles.totalsCard}>
          <Card.Content>
            <Text style={styles.totalsTitle}>{selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)} Totals</Text>
            <View style={styles.macroRow}>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{Math.round(dailyTotals.calories)}</Text>
                <Text style={styles.macroLabel}>Calories</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{Math.round(dailyTotals.protein)}g</Text>
                <Text style={styles.macroLabel}>Protein</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{Math.round(dailyTotals.carbs)}g</Text>
                <Text style={styles.macroLabel}>Carbs</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{Math.round(dailyTotals.fats)}g</Text>
                <Text style={styles.macroLabel}>Fats</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {currentDayMeals.map((meal: any, index: number) => (
          <Card key={index} style={styles.mealCard}>
            <Card.Content>
              <View style={styles.mealHeader}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <View style={styles.prepTimeContainer}>
                  <Text style={styles.prepTime}>{meal.prepTime} min</Text>
                </View>
              </View>
              <Text style={styles.mealType}>{meal.mealType.toUpperCase()}</Text>
              <Text style={styles.mealDescription}>{meal.description}</Text>
              <View style={styles.nutritionRow}>
                <Text style={styles.nutritionText}>{meal.calories} cal</Text>
                <Text style={styles.nutritionDot}>•</Text>
                <Text style={styles.nutritionText}>P: {meal.protein}g</Text>
                <Text style={styles.nutritionDot}>•</Text>
                <Text style={styles.nutritionText}>C: {meal.carbs}g</Text>
                <Text style={styles.nutritionDot}>•</Text>
                <Text style={styles.nutritionText}>F: {meal.fats}g</Text>
              </View>
              {meal.ingredients && (
                <View style={styles.ingredientsSection}>
                  <Text style={styles.ingredientsTitle}>Ingredients:</Text>
                  {meal.ingredients.slice(0, 3).map((ing: string, idx: number) => (
                    <Text key={idx} style={styles.ingredientText}>• {ing}</Text>
                  ))}
                  {meal.ingredients.length > 3 && (
                    <Text style={styles.moreIngredientsText}>
                      +{meal.ingredients.length - 3} more
                    </Text>
                  )}
                </View>
              )}
              <Button
                mode="contained"
                onPress={() => handleViewRecipe(meal)}
                style={styles.viewRecipeButton}
                icon="chef-hat"
                compact
              >
                View Recipe
              </Button>
            </Card.Content>
          </Card>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB 
        icon="cart" 
        style={styles.fab} 
        onPress={handleGroceryList} 
        label="Grocery List" 
        color="#FFFFFF"
      />

      {/* Upgrade Modal for Meal Planner */}
      <UpgradeModal
        visible={upgradeModalVisible}
        onClose={() => setUpgradeModalVisible(false)}
        title="Upgrade to Premium"
        message="Unlock the 7-Day Meal Planner and all premium features"
        features={[
          {
            icon: 'chef-hat',
            title: '7-Day Meal Planner',
            description: 'Complete weekly meal plans with automatic grocery lists',
          },
          {
            icon: 'robot',
            title: 'Unlimited AI Recipes',
            description: 'Generate unlimited custom recipes for your goals',
          },
          {
            icon: 'dumbbell',
            title: 'RepSetGo Workouts',
            description: 'Elite training protocols with advanced techniques',
          },
          {
            icon: 'chart-line-variant',
            title: 'Exercise Progression',
            description: 'Track personal records and monitor progress',
          },
          {
            icon: 'bookmark-multiple',
            title: 'Unlimited Storage',
            description: 'Save unlimited recipes and workout templates',
          },
        ]}
        source="meal_planner"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  premiumLoadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#F5F5F5' },
  loadingHeader: { alignItems: 'center', marginBottom: 40, width: '100%' },
  loadingTitle: { fontSize: 28, fontWeight: 'bold', color: '#4CAF50', marginBottom: 8, textAlign: 'center' },
  loadingSubtitle: { fontSize: 16, color: '#666', fontWeight: '500', textAlign: 'center' },
  iconContainer: { marginBottom: 40, padding: 20, backgroundColor: '#fff', borderRadius: 60, ...Platform.select({ ios: { shadowColor: '#4CAF50', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 }, android: { elevation: 8 } }) },
  progressContainer: { width: '100%', maxWidth: 320, marginBottom: 32 },
  progressBar: { height: 8, borderRadius: 4, backgroundColor: '#E0E0E0' },
  progressText: { marginTop: 12, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  messageContainer: { minHeight: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  loadingMessage: { fontSize: 16, color: '#333', fontWeight: '500', textAlign: 'center' },
  infoContainer: { maxWidth: 300, paddingHorizontal: 20 },
  infoText: { fontSize: 13, color: '#999', textAlign: 'center', lineHeight: 20, fontStyle: 'italic' },
  blueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
      android: { elevation: 4 }
    })
  },
  blueHeaderTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },

  card: { margin: 16, borderRadius: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 12 },
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { marginRight: 8, marginBottom: 8 },
  generateButton: { marginHorizontal: 16, marginTop: 8 },
  daysScroll: { paddingVertical: 16, paddingHorizontal: 12 },
  dayChip: { marginRight: 8 },
  totalsCard: { marginHorizontal: 16, marginBottom: 16, borderRadius: 12, backgroundColor: '#FFF' },
  totalsTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  macroRow: { flexDirection: 'row', justifyContent: 'space-around' },
  macroItem: { alignItems: 'center' },
  macroValue: { fontSize: 20, fontWeight: 'bold', color: '#4CAF50' },
  macroLabel: { fontSize: 12, color: '#666', marginTop: 4 },
  mealCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12 },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  mealName: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1 },
  prepTimeContainer: { backgroundColor: '#E3F2FD', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  prepTime: { fontSize: 11, color: '#4CAF50', fontWeight: '600' },
  mealType: { fontSize: 11, color: '#999', fontWeight: '600', marginBottom: 8 },
  mealDescription: { fontSize: 14, color: '#666', marginBottom: 12, lineHeight: 20 },
  nutritionRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'center' },
  nutritionText: { fontSize: 13, color: '#666' },
  nutritionDot: { marginHorizontal: 6, color: '#CCC' },
  ingredientsSection: {
    marginTop: 12,
    marginBottom: 8,
  },
  ingredientsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  ingredientText: {
    fontSize: 12,
    color: '#555',
    marginBottom: 3,
    lineHeight: 18,
  },
  moreIngredientsText: {
    fontSize: 11,
    color: '#2196F3',
    fontStyle: 'italic',
    marginTop: 4,
  },
  viewRecipeButton: {
    marginTop: 12,
    borderRadius: 8,
  },
  fab: { position: 'absolute', bottom: 16, right: 16, backgroundColor: '#4CAF50' },
});

export default MealPlannerScreen;
