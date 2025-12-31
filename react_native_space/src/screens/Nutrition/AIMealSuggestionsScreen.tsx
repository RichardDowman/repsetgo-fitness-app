import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  Animated,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Chip,
  IconButton,
  Surface,
  ProgressBar,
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

  const [showPreferences, setShowPreferences] = useState(true); // Show preferences first
  const [loading, setLoading] = useState(false); // Start with false
  const [suggestions, setSuggestions] = useState<MealSuggestion[]>([]);
  const [remaining, setRemaining] = useState<any>(null);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Analysing your nutritional goals...');
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const dietaryOptions = [
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Dairy-Free',
    'High-Protein',
    'Low-Carb',
    'Keto',
  ];

  // Adaptive loading messages synced with progress milestones
  const loadingMilestones = [
  ];

  // Don't auto-load - let user select preferences first
  // useEffect(() => {
  //   loadSuggestions();
  // }, []);

  useEffect(() => {
    if (loading) {
      // Adaptive progress animation with variable speeds
      let progress = 0;
      let milestoneIndex = 0;
      
      const updateProgress = () => {
        // Variable speed based on current progress
        let increment = 0.03; // Default 3%
        
        if (progress < 0.5) {
          increment = 0.04; // Fast initial climb: 0-50%
        } else if (progress < 0.8) {
          increment = 0.025; // Moderate: 50-80%
        } else {
          increment = 0.015; // Slow: 80-95%
        }
        
        progress += increment;
        if (progress > 0.95) progress = 0.95; // Cap at 95% until API responds
        
        setLoadingProgress(progress);
        
        // Check if we've hit a milestone and need to change message
        if (milestoneIndex < loadingMilestones.length && 
            progress >= loadingMilestones[milestoneIndex].progress) {
          const milestone = loadingMilestones[milestoneIndex];
          
          // Fade out current message
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }).start(() => {
            setLoadingMessage(milestone.message);
            // Fade in new message
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 150,
              useNativeDriver: true,
            }).start();
          });
          
          milestoneIndex++;
        }
        
        // Animate progress bar smoothly
        Animated.timing(progressAnim, {
          toValue: progress,
          duration: 300,
          useNativeDriver: false,
        }).start();
      };
      
      // Update progress every 400ms
      const progressInterval = setInterval(updateProgress, 400);

      return () => {
        clearInterval(progressInterval);
      };
    }
  }, [loading]);

  const loadSuggestions = async () => {
    try {
      setLoading(true);
      setShowPreferences(false); // Hide preferences screen
      setLoadingProgress(0);
      setLoadingMessage('Analysing your nutritional goals...');
      
      const data = await apiService.getAiMealSuggestions(
        mealType,
        selectedPreferences // Always pass array, even if empty
      );
      
      // Animate completion: whizz from current progress to 100%
      const currentProgress = loadingProgress;
      const steps = 5;
      const increment = (1 - currentProgress) / steps;
      
      for (let i = 1; i <= steps; i++) {
        setLoadingProgress(currentProgress + (increment * i));
        setLoadingMessage(i === steps ? 'Complete! Loading your meals...' : 'Finalizing suggestions...');
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Brief pause to show 100%
      await new Promise(resolve => setTimeout(resolve, 300));
      
      setSuggestions(data.suggestions);
      setRemaining(data.remaining);
    } catch (error: any) {
      console.error('[AIMealSuggestions] Error:', error);
      
      // Stop loading animation immediately
      setLoading(false);
      setShowPreferences(true); // Go back to preferences on error
      
      const isTimeout = error.code === 'ECONNABORTED' || error.message?.includes('timeout');
      const isGoalsNotSet = error.response?.status === 404 || error.response?.status === 400;
      
      if (isGoalsNotSet) {
        const message = 'Please set your nutrition goals first to get personalized meal suggestions.';
        if (Platform.OS === 'web') {
          window.alert(message);
          navigation.goBack();
        } else {
          Alert.alert(
            'Nutrition Goals Required',
            message,
            [
              { text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack() },
              { 
                text: 'Set Goals', 
                onPress: () => navigation.navigate('SetGoals')
              }
            ]
          );
        }
        return;
      }
      
      const errorMessage = isTimeout 
        ? 'AI suggestions are taking longer than usual. Please try again.'
        : error.response?.data?.message || 'Failed to generate suggestions';
      
      if (Platform.OS === 'web') {
        window.alert(errorMessage);
      } else {
        Alert.alert(
          isTimeout ? 'Request Timeout' : 'Error',
          errorMessage,
          [
            { text: 'Cancel', style: 'cancel', onPress: () => navigation.goBack() },
            { text: 'Retry', onPress: loadSuggestions }
          ]
        );
      }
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
    console.log('[AIMealSuggestions] Generate recipe for:', meal.name);
    
    // Web-compatible confirmation
    const confirmed = Platform.OS === 'web' 
      ? window.confirm(`Generate a detailed recipe for "${meal.name}"?`)
      : await new Promise<boolean>((resolve) => {
          Alert.alert(
            'Generate Recipe',
            `Generate a detailed recipe for "${meal.name}"?`,
            [
              { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
              { text: 'Generate', onPress: () => resolve(true) },
            ]
          );
        });
    
    if (!confirmed) {
      console.log('[AIMealSuggestions] Recipe generation cancelled');
      return;
    }
    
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
      console.error('[AIMealSuggestions] Recipe generation error:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to generate recipe');
      } else {
        Alert.alert('Error', 'Failed to generate recipe');
      }
    }
  };

  const handleAddMeal = async (meal: MealSuggestion) => {
    console.log('[AIMealSuggestions] Add meal:', meal.name);
    
    // Web-compatible confirmation
    const confirmed = Platform.OS === 'web' 
      ? window.confirm(`Add "${meal.name}" to your meals for today?`)
      : await new Promise<boolean>((resolve) => {
          Alert.alert(
            'Add to Meals',
            `Add "${meal.name}" to your meals for today?`,
            [
              { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
              { text: 'Add', onPress: () => resolve(true) },
            ]
          );
        });
    
    if (!confirmed) {
      console.log('[AIMealSuggestions] Add meal cancelled');
      return;
    }
    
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

      // Auto-update goal progress after meal
      try {
        await apiService.updateGoalProgress();
        console.log('✅ Goals auto-updated after AI meal');
      } catch (error) {
        console.log('⚠️ Failed to auto-update goals (non-critical)');
      }

      setLoading(false);
      console.log('[AIMealSuggestions] Meal added successfully');
      
      if (Platform.OS === 'web') {
        window.alert('Meal added successfully!');
        navigation.goBack();
      } else {
        Alert.alert('Success', 'Meal added successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    } catch (error: any) {
      setLoading(false);
      console.error('[AIMealSuggestions] Add meal error:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to add meal');
      } else {
        Alert.alert('Error', 'Failed to add meal');
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.premiumLoadingContainer}>
          {/* Header */}
          <View style={styles.loadingHeader}>
            <Text style={styles.loadingTitle}>RepSetGo AI</Text>
            <Text style={styles.loadingSubtitle}>Creating Your Perfect Meals</Text>
          </View>

          {/* Animated Icon/Spinner */}
          <View style={styles.iconContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
          </View>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <ProgressBar 
              progress={loadingProgress} 
              color="#2196F3"
              style={styles.progressBar}
            />
            <Text style={styles.progressText}>
              {Math.round(loadingProgress * 100)}%
            </Text>
          </View>

          {/* Dynamic Loading Message */}
          <Animated.View style={[styles.messageContainer, { opacity: fadeAnim }]}>
            <Text style={styles.loadingMessage}>{loadingMessage}</Text>
          </Animated.View>

          {/* Info Text */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              Our AI is analysing thousands of meal combinations to find the perfect match for your goals
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Show preferences selection screen first
  if (showPreferences) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {getMealTypeEmoji(mealType)} Suggestions
            </Text>
            <Text style={styles.subtitle}>
              Select your dietary preferences for personalized meal suggestions
            </Text>
          </View>

          <View style={styles.preferencesSection}>
            <Text style={styles.preferencesTitle}>Dietary Preferences (Optional):</Text>
            <Text style={styles.preferencesSubtitle}>
              Select any dietary restrictions or preferences
            </Text>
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
          </View>

          <Button
            mode="contained"
            onPress={loadSuggestions}
            style={styles.generateButton}
            labelStyle={styles.generateButtonLabel}
            icon="sparkles"
          >
            Generate {getMealTypeEmoji(mealType)} Suggestions
          </Button>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {getMealTypeEmoji(mealType)} Suggestions
          </Text>
          <Text style={styles.subtitle}>
            Personalised meals based on your remaining macros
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
          <Button
            mode="outlined"
            onPress={() => setShowPreferences(true)}
            style={styles.refreshButton}
            icon="refresh"
          >
            Change Preferences & Regenerate
          </Button>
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
            Suggestions powered by RepSetGo AI nutritionist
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
  premiumLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F5F5F5',
  },
  loadingHeader: {
    alignItems: 'center',
    marginBottom: 40,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8,
  },
  loadingSubtitle: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  iconContainer: {
    marginBottom: 40,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 60,
    ...Platform.select({
      ios: {
        shadowColor: '#2196F3',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  progressContainer: {
    width: '100%',
    maxWidth: 320,
    marginBottom: 32,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  progressText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    textAlign: 'center',
  },
  messageContainer: {
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingMessage: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    textAlign: 'center',
  },
  infoContainer: {
    maxWidth: 300,
    paddingHorizontal: 20,
  },
  infoText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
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
    marginBottom: 8,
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
    width: '100%',
    paddingHorizontal: 0,
  },
  actionButton: {
    flex: 1,
    maxWidth: '48%',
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
  preferencesSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    marginTop: 4,
  },
  generateButton: {
    margin: 20,
    marginTop: 32,
    paddingVertical: 8,
  },
  generateButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AIMealSuggestionsScreen;
