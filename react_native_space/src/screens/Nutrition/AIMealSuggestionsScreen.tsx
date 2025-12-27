import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Chip,
  IconButton,
  Surface,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { useNavigation, useRoute } from '@react-navigation/native';

interface MealSuggestion {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  prepTime: number;
}

const AIMealSuggestionsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { mealType } = route.params as { mealType: string };

  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<MealSuggestion[]>([]);
  const [remaining, setRemaining] = useState<any>(null);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

  const dietaryOptions = [
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Dairy-Free',
    'High-Protein',
    'Low-Carb',
    'Keto',
  ];

  useEffect(() => {
    loadSuggestions();
  }, []);

  const loadSuggestions = async () => {
    try {
      setLoading(true);
      const data = await apiService.getAiMealSuggestions(
        mealType,
        selectedPreferences.length > 0 ? selectedPreferences : undefined
      );
      setSuggestions(data.suggestions);
      setRemaining(data.remaining);
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to load AI suggestions'
      );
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

  const getMealTypeEmoji = (type: string) => {
    const emojis: Record<string, string> = {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snack: 'Snack',
    };
    return emojis[type] || 'Meal';
  };

  const handleGenerateRecipe = async (meal: MealSuggestion) => {
    try {
      Alert.alert(
        'Generate Recipe',
        `Generate a detailed recipe for "${meal.name}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Generate',
            onPress: async () => {
              try {
                setLoading(true);
                const recipe = await apiService.generateAiRecipe(
                  {
                    calories: meal.calories,
                    protein: meal.protein,
                    carbs: meal.carbs,
                    fats: meal.fats,
                  },
                  selectedPreferences,
                  meal.ingredients
                );
                setLoading(false);
                navigation.navigate('RecipeViewer' as never, { recipe } as never);
              } catch (error: any) {
                setLoading(false);
                Alert.alert('Error', 'Failed to generate recipe');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Recipe generation error:', error);
    }
  };

  const handleAddMeal = async (meal: MealSuggestion) => {
    try {
      Alert.alert(
        'Add to Meals',
        `Add "${meal.name}" to your meals for today?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Add',
            onPress: async () => {
              try {
                setLoading(true);
                // Convert ingredients to food items (estimate servings)
                const foods = meal.ingredients.map((ingredient) => ({
                  foodName: ingredient,
                  servingSize: 100, // Default 100g
                  servings: 1,
                  calories: Math.round(meal.calories / meal.ingredients.length),
                  protein: Math.round(meal.protein / meal.ingredients.length),
                  carbs: Math.round(meal.carbs / meal.ingredients.length),
                  fats: Math.round(meal.fats / meal.ingredients.length),
                }));

                await apiService.addMealFromSuggestion({
                  mealType,
                  mealName: meal.name,
                  notes: `AI suggested meal - ${meal.description}`,
                  foods,
                });

                setLoading(false);
                Alert.alert('Success', 'Meal added successfully!', [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ]);
              } catch (error: any) {
                setLoading(false);
                Alert.alert('Error', 'Failed to add meal');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Add meal error:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Generating AI suggestions...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>
            AI {getMealTypeEmoji(mealType)} Suggestions
          </Text>
          <Text style={styles.subtitle}>
            Personalized meals based on your remaining macros
          </Text>
        </View>

        {remaining && (
          <Surface style={styles.remainingCard}>
            <Text style={styles.remainingTitle}>Remaining Today:</Text>
            <View style={styles.macroRow}>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{remaining.calories}</Text>
                <Text style={styles.macroLabel}>Calories</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{remaining.protein}g</Text>
                <Text style={styles.macroLabel}>Protein</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{remaining.carbs}g</Text>
                <Text style={styles.macroLabel}>Carbs</Text>
              </View>
              <View style={styles.macroItem}>
                <Text style={styles.macroValue}>{remaining.fats}g</Text>
                <Text style={styles.macroLabel}>Fats</Text>
              </View>
            </View>
          </Surface>
        )}

        <View style={styles.preferencesSection}>
          <Text style={styles.preferencesTitle}>Dietary Preferences:</Text>
          <View style={styles.chipsContainer}>
            {dietaryOptions.map((option) => (
              <Chip
                key={option}
                selected={selectedPreferences.includes(option)}
                onPress={() => togglePreference(option)}
                style={styles.chip}
                mode={selectedPreferences.includes(option) ? 'flat' : 'outlined'}
              >
                {option}
              </Chip>
            ))}
          </View>
          {selectedPreferences.length > 0 && (
            <Button
              mode="contained"
              onPress={loadSuggestions}
              style={styles.refreshButton}
            >
              Refresh Suggestions
            </Button>
          )}
        </View>

        {suggestions.map((meal, index) => (
          <Card key={index} style={styles.mealCard}>
            <Card.Content>
              <View style={styles.mealHeader}>
                <Text style={styles.mealName}>{meal.name}</Text>
                <View style={styles.prepTimeContainer}>
                  <Text style={styles.prepTime}>{meal.prepTime} min</Text>
                </View>
              </View>

              <Text style={styles.mealDescription}>{meal.description}</Text>

              <View style={styles.nutritionGrid}>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionValue}>{meal.calories}</Text>
                  <Text style={styles.nutritionLabel}>cal</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionValue}>{meal.protein}g</Text>
                  <Text style={styles.nutritionLabel}>protein</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionValue}>{meal.carbs}g</Text>
                  <Text style={styles.nutritionLabel}>carbs</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Text style={styles.nutritionValue}>{meal.fats}g</Text>
                  <Text style={styles.nutritionLabel}>fats</Text>
                </View>
              </View>

              <View style={styles.ingredientsSection}>
                <Text style={styles.ingredientsTitle}>Key Ingredients:</Text>
                <View style={styles.ingredientsList}>
                  {meal.ingredients.map((ingredient, idx) => (
                    <Chip key={idx} style={styles.ingredientChip} compact>
                      {ingredient}
                    </Chip>
                  ))}
                </View>
              </View>

              <View style={styles.actionButtons}>
                <Button
                  mode="outlined"
                  onPress={() => handleGenerateRecipe(meal)}
                  style={styles.actionButton}
                  icon="chef-hat"
                  compact
                >
                  View Recipe
                </Button>
                <Button
                  mode="contained"
                  onPress={() => handleAddMeal(meal)}
                  style={styles.actionButton}
                  icon="plus-circle"
                  compact
                >
                  Add to Meals
                </Button>
              </View>
            </Card.Content>
          </Card>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Suggestions powered by AI nutritionist
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#E3F2FD',
  },
  remainingCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  remainingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  macroRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  macroItem: {
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  macroLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  preferencesSection: {
    padding: 16,
    backgroundColor: '#FFF',
    marginBottom: 8,
  },
  preferencesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  refreshButton: {
    marginTop: 12,
  },
  mealCard: {
    margin: 16,
    marginTop: 8,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  prepTimeContainer: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  prepTime: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
  },
  mealDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 16,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  nutritionLabel: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  ingredientsSection: {
    marginTop: 8,
  },
  ingredientsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  ingredientsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  ingredientChip: {
    marginRight: 6,
    marginBottom: 6,
    backgroundColor: '#F5F5F5',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default AIMealSuggestionsScreen;
