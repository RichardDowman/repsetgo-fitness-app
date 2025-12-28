import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Alert,
  TouchableOpacity,
  Dimensions,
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

const { width } = Dimensions.get('window');

export default function NutritionDashboardScreen({ navigation }: any) {
  const [summary, setSummary] = useState<any>(null);
  const [todayMeals, setTodayMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasGoals, setHasGoals] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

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

  const handleDeleteMeal = async (mealId: string) => {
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
              await apiService.deleteMeal(mealId);
              loadData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete meal');
            }
          },
        },
      ]
    );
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

  if (!hasGoals) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.centered}>
          <Text variant="headlineSmall" style={styles.emptyTitle}>
            Set Your Nutrition Goals
          </Text>
          <Text variant="bodyMedium" style={styles.emptyText}>
            To start tracking your meals, you need to set your daily calorie and macro goals first.
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('SetGoals')}
            style={styles.button}
          >
            Set Goals Now
          </Button>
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
        {/* Header */}
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.headerTitle}>
            Nutrition
          </Text>
          <IconButton
            icon="cog"
            size={24}
            onPress={() => navigation.navigate('SetGoals')}
          />
        </View>

        {/* Calorie Progress Card */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>
              Daily Calories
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
              Macros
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

        {/* AI Features Grid */}
        <View style={styles.aiGrid}>
          <TouchableOpacity
            style={[styles.aiCard, { backgroundColor: '#E3F2FD' }]}
            onPress={() => navigation.navigate('AIMealSuggestions', { mealType: 'lunch' })}
          >
            <IconButton icon="lightbulb-on" size={28} iconColor="#1976D2" style={styles.aiCardIcon} />
            <Text variant="titleSmall" style={{ color: '#1976D2', fontWeight: 'bold', textAlign: 'center' }}>
              RepSetGo Suggestions
            </Text>
            <Text variant="bodySmall" style={{ color: '#1565C0', marginTop: 4, textAlign: 'center', fontSize: 11 }}>
              Personalized meals
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.aiCard, { backgroundColor: '#F1F8E9' }]}
            onPress={() => navigation.navigate('MealPlanner')}
          >
            <IconButton icon="calendar-month" size={28} iconColor="#689F38" style={styles.aiCardIcon} />
            <Text variant="titleSmall" style={{ color: '#689F38', fontWeight: 'bold', textAlign: 'center' }}>
              Meal Planner
            </Text>
            <Text variant="bodySmall" style={{ color: '#7CB342', marginTop: 4, textAlign: 'center', fontSize: 11 }}>
              7-day plan
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.aiCard, { backgroundColor: '#FFF3E0' }]}
            onPress={() => navigation.navigate('NutritionInsights')}
          >
            <IconButton icon="chart-line" size={28} iconColor="#F57C00" style={styles.aiCardIcon} />
            <Text variant="titleSmall" style={{ color: '#F57C00', fontWeight: 'bold', textAlign: 'center' }}>
              Insights
            </Text>
            <Text variant="bodySmall" style={{ color: '#FB8C00', marginTop: 4, textAlign: 'center', fontSize: 11 }}>
              Progress analysis
            </Text>
          </TouchableOpacity>
        </View>

        {/* Meals Section */}
        <Text variant="titleLarge" style={styles.sectionTitle}>
          Todays Meals
        </Text>

        {todayMeals.length === 0 ? (
          <Surface style={styles.emptyMealsCard}>
            <Text variant="bodyMedium" style={styles.emptyMealsText}>
              No meals logged today. Tap the button below to add a meal.
            </Text>
          </Surface>
        ) : (
          todayMeals.map((meal) => (
            <Card key={meal.id} style={styles.mealCard}>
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#1A1A2E',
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
  aiGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  aiCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    minHeight: 110,
    justifyContent: 'center',
  },
  aiCardIcon: {
    margin: 0,
    marginBottom: 4,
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
  },
  mealTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    color: '#666',
  },
  nutritionDot: {
    marginHorizontal: 6,
    color: '#CCC',
  },
  foodItem: {
    color: '#666',
    marginTop: 4,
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
});
