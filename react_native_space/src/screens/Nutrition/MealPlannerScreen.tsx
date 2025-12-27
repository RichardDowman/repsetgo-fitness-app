import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Chip, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { useNavigation } from '@react-navigation/native';

const MealPlannerScreen: React.FC = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [mealPlan, setMealPlan] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState('monday');
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

  const dietaryOptions = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'High-Protein', 'Low-Carb', 'Keto'];
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const generatePlan = async () => {
    try {
      setLoading(true);
      const data = await apiService.generateWeeklyMealPlan(selectedPreferences.length > 0 ? selectedPreferences : undefined, 3);
      setMealPlan(data);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to generate meal plan');
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>{mealPlan ? 'Generating grocery list...' : 'Creating your meal plan...'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!mealPlan) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.header}>
            <Text style={styles.title}>Weekly Meal Planner</Text>
            <Text style={styles.subtitle}>AI-powered 7-day meal planning</Text>
          </View>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.cardTitle}>Dietary Preferences:</Text>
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
        <View style={styles.header}>
          <Text style={styles.title}>Your Meal Plan</Text>
          <Button mode="outlined" onPress={() => setMealPlan(null)} compact icon="refresh">
            New Plan
          </Button>
        </View>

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
                <View style={styles.ingredientsList}>
                  {meal.ingredients.slice(0, 3).map((ing: string, idx: number) => (
                    <Chip key={idx} style={styles.ingredientChip} compact>
                      {ing}
                    </Chip>
                  ))}
                  {meal.ingredients.length > 3 && (
                    <Text style={styles.moreText}>+{meal.ingredients.length - 3} more</Text>
                  )}
                </View>
              )}
            </Card.Content>
          </Card>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB icon="cart" style={styles.fab} onPress={handleGroceryList} label="Grocery List" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  header: { padding: 20, backgroundColor: '#4CAF50', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }, android: { elevation: 4 } }) },
  title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#E8F5E9' },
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
  prepTimeContainer: { backgroundColor: '#E8F5E9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  prepTime: { fontSize: 11, color: '#4CAF50', fontWeight: '600' },
  mealType: { fontSize: 11, color: '#999', fontWeight: '600', marginBottom: 8 },
  mealDescription: { fontSize: 14, color: '#666', marginBottom: 12, lineHeight: 20 },
  nutritionRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'center' },
  nutritionText: { fontSize: 13, color: '#666' },
  nutritionDot: { marginHorizontal: 6, color: '#CCC' },
  ingredientsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  ingredientChip: { marginRight: 6, marginBottom: 6, backgroundColor: '#F5F5F5' },
  moreText: { fontSize: 12, color: '#999', alignSelf: 'center' },
  fab: { position: 'absolute', bottom: 16, right: 16, backgroundColor: '#4CAF50' },
});

export default MealPlannerScreen;
