import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  Animated,
  TouchableOpacity,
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
  Menu,
  FAB,
} from 'react-native-paper';
import { GradientButton } from '../../components/common/GradientButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { useNavigation, useRoute } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { FoodPreferencesSelector } from '../../components/nutrition/FoodPreferencesSelector';

interface MealSuggestion {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  prepTime: number;
  ingredients: string[];
}

export const AIMealSuggestionsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const initialMealType = (route.params as any)?.mealType;

  const [selectedMealType, setSelectedMealType] = useState<string>('lunch');
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<MealSuggestion[]>([]);  
  const [remaining, setRemaining] = useState<any>(null);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [preferredFoods, setPreferredFoods] = useState<string[]>([]);
  const [dislikedFoods, setDislikedFoods] = useState<string[]>([]);
  const [showFoodPreferences, setShowFoodPreferences] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Analysing your nutritional goals...');
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [menuVisible, setMenuVisible] = useState(false);
  const [showRecipe, setShowRecipe] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<any>(null);
  const [recipeCache, setRecipeCache] = useState<Map<string, any>>(new Map());

  const dietaryOptions = [
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Dairy-Free',
    'High-Protein',
    'Low-Carb',
    'Keto',
  ];

  const loadingMessages = [
    'Analysing your nutritional goals...',
    'Calculating remaining macros...',
    'Searching recipe database...',
    'Matching dietary preferences...',
    'Optimising meal combinations...',
    'Finalising suggestions...',
  ];

  useEffect(() => {
    if (loading) {
      let progress = 0;
      let messageIndex = 0;

      const progressInterval = setInterval(() => {
        progress += 0.02;
        setLoadingProgress(Math.min(progress, 0.95));

        if (progress >= (messageIndex + 1) * 0.15 && messageIndex < loadingMessages.length - 1) {
          messageIndex++;
          setLoadingMessage(loadingMessages[messageIndex]);
          
          Animated.sequence([
            Animated.timing(fadeAnim, {
              toValue: 0,
              duration: 150,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 150,
              useNativeDriver: true,
            }),
          ]).start();
        }
      }, 200);

      return () => {
        clearInterval(progressInterval);
      };
    }
  }, [loading]);

  // Add reload icon to header when showing results
  useLayoutEffect(() => {
    if (showResults) {
      navigation.setOptions({
        headerRight: () => (
          <IconButton
            icon="reload"
            iconColor="white"
            size={24}
            onPress={() => setShowResults(false)}
          />
        ),
      });
    } else {
      // Remove header button when not showing results
      navigation.setOptions({
        headerRight: () => null,
      });
    }
  }, [navigation, showResults]);

  const loadSuggestions = async () => {
    try {
      setLoading(true);
      setShowResults(false);
      setLoadingProgress(0);
      setLoadingMessage(loadingMessages[0]);
      
      const data = await apiService.getAiMealSuggestions(
        selectedMealType,
        selectedPreferences,
        preferredFoods,
        dislikedFoods
      );
      
      // Smoothly complete the progress bar to 100%
      setLoadingMessage('Complete! Loading your meals...');
      setLoadingProgress(1.0); // Set to 100% immediately
      
      // Brief pause to show completion
      await new Promise(resolve => setTimeout(resolve, 400));
      
      // Set results and turn off loading
      setSuggestions(data.suggestions);
      setRemaining(data.remaining);
      setLoading(false); // Turn off loading BEFORE showing results
      setShowResults(true);
    } catch (error: any) {
      console.error('[AIMealSuggestions] Error:', error);
      
      setLoading(false);
      setShowResults(false);
      
      const isTimeout = error.code === 'ECONNABORTED' || error.message?.includes('timeout');
      const isGoalsNotSet = error.response?.status === 404 || error.response?.status === 400;
      
      if (isGoalsNotSet) {
        if (Platform.OS === 'web') {
          window.alert(
            'Goals Not Set\n\nPlease set your daily nutrition goals before getting AI meal suggestions.\n\nNavigate to: Profile → Goals → Set Daily Macros'
          );
        } else {
          Alert.alert(
            'Goals Not Set',
            'Please set your daily nutrition goals before getting AI meal suggestions.\n\nNavigate to: Profile → Goals → Set Daily Macros',
            [{ text: 'OK', onPress: () => navigation.navigate('Profile' as never) }]
          );
        }
      } else if (isTimeout) {
        if (Platform.OS === 'web') {
          window.alert('Request Timeout\n\nThe meal generation took too long. Please try again.');
        } else {
          Alert.alert(
            'Request Timeout',
            'The meal generation took too long. Please try again.',
            [{ text: 'OK' }]
          );
        }
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'Failed to generate meal suggestions';
        if (Platform.OS === 'web') {
          window.alert(`Error\n\n${errorMessage}`);
        } else {
          Alert.alert('Error', errorMessage, [{ text: 'OK' }]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePreference = (preference: string) => {
    setSelectedPreferences(prev =>
      prev.includes(preference)
        ? prev.filter(p => p !== preference)
        : [...prev, preference]
    );
  };

  const handleFoodPreferencesChange = (preferred: string[], disliked: string[]) => {
    setPreferredFoods(preferred);
    setDislikedFoods(disliked);
  };

  const getMealTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snack: 'Snack',
    };
    return labels[type] || 'Meal';
  };

  const getMealTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      breakfast: 'coffee',
      lunch: 'food',
      dinner: 'silverware-fork-knife',
      snack: 'cookie',
    };
    return icons[type] || 'food';
  };

  const handleGenerateRecipe = async (meal: MealSuggestion) => {
    console.log('[AIMealSuggestions] Generate recipe for:', meal.name);
    
    // Check cache first
    const cacheKey = `${meal.name}-${meal.calories}-${meal.protein}`;
    if (recipeCache.has(cacheKey)) {
      console.log('[AIMealSuggestions] Recipe found in cache, navigating...');
      const cachedRecipe = recipeCache.get(cacheKey);
      navigation.navigate('RecipeViewer' as never, { recipe: cachedRecipe } as never);
      return;
    }
    
    try {
      setLoading(true);
      setLoadingProgress(0);
      setLoadingMessage('Generating your recipe...');
      
      const recipe = await apiService.generateRecipeFromSuggestion({
        mealName: meal.name,
        description: meal.description,
        ingredients: meal.ingredients,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        prepTime: meal.prepTime,
      });
      
      setLoading(false);
      
      // Cache the generated recipe
      setRecipeCache((prevCache) => {
        const newCache = new Map(prevCache);
        newCache.set(cacheKey, recipe);
        return newCache;
      });
      
      // Navigate to RecipeViewer screen with the generated recipe
      navigation.navigate('RecipeViewer' as never, { recipe } as never);
      
      console.log('[AIMealSuggestions] Recipe generated, cached, and navigated');
    } catch (error: any) {
      setLoading(false);
      console.error('[AIMealSuggestions] Recipe generation error:', error);
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate recipe';
      
      if (Platform.OS === 'web') {
        window.alert(`Error\n\n${errorMessage}`);
      } else {
        Alert.alert('Error', errorMessage);
      }
    }
  };

  const handleAddMeal = async (meal: MealSuggestion) => {
    console.log('[AIMealSuggestions] Add meal:', meal.name);
    
    try {
      const foods = meal.ingredients.map((ingredient) => ({
        foodName: ingredient,
        servingSize: 100,
        servings: 1,
        calories: Math.round(meal.calories / meal.ingredients.length),
        protein: Math.round(meal.protein / meal.ingredients.length),
        carbs: Math.round(meal.carbs / meal.ingredients.length),
        fats: Math.round(meal.fats / meal.ingredients.length),
      }));

      await apiService.addMealFromSuggestion({
        mealType: selectedMealType,
        mealName: meal.name,
        notes: `AI suggested meal - ${meal.description}`,
        foods,
      });

      try {
        await apiService.updateGoalProgress();
        console.log('✅ Goals auto-updated after AI meal');
      } catch (error) {
        console.warn('⚠️ Failed to auto-update goals:', error);
      }

      if (Platform.OS === 'web') {
        window.alert(`Success\n\n"${meal.name}" added to your meal log!`);
      } else {
        Alert.alert(
          'Success',
          `"${meal.name}" added to your meal log!`,
          [
            {
              text: 'View Log',
              onPress: () => navigation.navigate('MealLog' as never),
            },
            { text: 'OK' },
          ]
        );
      }
    } catch (error: any) {
      console.error('[AIMealSuggestions] Add meal error:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to add meal');
      } else {
        Alert.alert('Error', 'Failed to add meal');
      }
    }
  };

  const handleToggleFavorite = async (meal: MealSuggestion) => {
    console.log('[AIMealSuggestions] Toggle favorite:', meal.name);
    
    try {
      if (!currentRecipe) {
        await handleGenerateRecipe(meal);
      }
      
      await apiService.toggleRecipeFavorite(currentRecipe.id);
      
      if (Platform.OS === 'web') {
        window.alert('Favorite toggled!');
      } else {
        Alert.alert('Success', 'Recipe added to favorites!');
      }
    } catch (error) {
      console.error('[AIMealSuggestions] Favorite error:', error);
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.premiumLoadingContainer}>
          <View style={styles.loadingHeader}>
            <Text style={styles.loadingTitle}>RepSetGo Prep Chef</Text>
            <Text style={styles.loadingSubtitle}>Creating Your Perfect Meals</Text>
          </View>

          <View style={styles.iconContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>

          <View style={styles.progressContainer}>
            <ProgressBar 
              progress={loadingProgress} 
              color={COLORS.primary}
              style={styles.progressBar}
            />
            <Text style={styles.progressText}>
              {Math.round(loadingProgress * 100)}%
            </Text>
          </View>

          <Animated.View style={[styles.messageContainer, { opacity: fadeAnim }]}>
            <Text style={styles.loadingMessage}>{loadingMessage}</Text>
          </Animated.View>

          <View style={styles.infoContainer}>
            <Text style={styles.infoText}>
              Our AI is analysing thousands of meal combinations to find the perfect match for your goals
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // MAIN SINGLE SCREEN
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>RepSetGo Prep Chef</Text>
          <Text style={styles.subtitle}>
            Smart meal suggestions based on your goals
          </Text>
        </View>

        {/* INPUT FORM - HIDE WHEN SHOWING RESULTS */}
        {!showResults && (
          <>
            {/* MEAL TYPE SELECTION WITH EMOJI CARDS */}
            <Surface style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepNumber}>1</Text>
                </View>
                <Text style={styles.sectionTitleMain}>Select Meal Type</Text>
              </View>

              <View style={styles.mealTypeGrid}>
                {[
                  { value: 'breakfast', label: 'Breakfast', emoji: '🥞', color: '#FFB74D' },
                  { value: 'lunch', label: 'Lunch', emoji: '🥗', color: '#66BB6A' },
                  { value: 'dinner', label: 'Dinner', emoji: '🍽️', color: '#EF5350' },
                  { value: 'snack', label: 'Snack', emoji: '🍎', color: '#42A5F5' },
                ].map((meal) => (
                  <TouchableOpacity
                    key={meal.value}
                    style={[
                      styles.mealTypeCard,
                      selectedMealType === meal.value && styles.mealTypeCardSelected,
                      { borderColor: meal.color },
                    ]}
                    onPress={() => setSelectedMealType(meal.value)}
                  >
                    <Text style={styles.mealTypeEmoji}>{meal.emoji}</Text>
                    <Text style={styles.mealTypeLabel}>{meal.label}</Text>
                    {selectedMealType === meal.value && (
                      <IconButton
                        icon="check-circle"
                        size={20}
                        iconColor={meal.color}
                        style={styles.checkIcon}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </Surface>

            {/* FOOD PREFERENCES */}
            <View style={{ paddingHorizontal: 16 }}>
              <View style={styles.sectionHeader}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepNumber}>2</Text>
                </View>
                <Text style={styles.sectionTitleMain}>Food Preferences</Text>
              </View>
              <FoodPreferencesSelector 
                onPreferencesChange={handleFoodPreferencesChange}
                autoSave={false}
              />
            </View>

            {/* DIETARY PREFERENCES */}
            <Surface style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepNumber}>3</Text>
                </View>
                <Text style={styles.sectionTitleMain}>
                  Dietary Preferences{' '}
                  <Text style={styles.optionalText}>(Optional)</Text>
                </Text>
              </View>
              <Text style={styles.sectionSubtitle}>
                Select any dietary restrictions or preferences for your meal
              </Text>
              <View style={styles.chipsContainer}>
                {dietaryOptions.map((option) => (
                  <Chip
                    key={option}
                    selected={selectedPreferences.includes(option)}
                    onPress={() => togglePreference(option)}
                    style={styles.chip}
                    mode={selectedPreferences.includes(option) ? 'flat' : 'outlined'}
                    textStyle={styles.chipText}
                  >
                    {option}
                  </Chip>
                ))}
              </View>
            </Surface>

            {/* GENERATE BUTTON */}
            <GradientButton
              onPress={loadSuggestions}
              title={`Generate ${getMealTypeLabel(selectedMealType)} Suggestions`}
              icon="auto-fix"
              style={styles.generateButton}
            />
          </>
        )}

        {/* RESULTS SECTION */}
        {showResults && (
          <View style={styles.resultsContainer}>
            {/* REMAINING MACROS */}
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

            {/* SELECTED PREFERENCES (ONLY IF ANY) */}
            {selectedPreferences.length > 0 && (
              <View style={styles.selectedPreferencesSection}>
                <View style={styles.selectedPreferencesHeader}>
                  <Text style={styles.selectedPreferencesTitle}>Dietary Preferences:</Text>
                  <Button
                    mode="outlined"
                    compact
                    onPress={() => {
                      setShowResults(false);
                    }}
                    style={styles.changeButton}
                    labelStyle={styles.changeButtonLabel}
                  >
                    Change
                  </Button>
                </View>
                <View style={styles.selectedChipsContainer}>
                  {selectedPreferences.map((pref) => (
                    <Chip key={pref} style={styles.selectedChip} compact>
                      {pref}
                    </Chip>
                  ))}
                </View>
              </View>
            )}

            {/* MEAL SUGGESTIONS */}
            {suggestions.map((meal, index) => (
              <Card key={index} style={styles.mealCard}>
                <Card.Content>
                  <View style={styles.mealHeader}>
                    <Text style={styles.mealName}>{meal.name}</Text>
                    <View style={styles.prepTimeContainer}>
                      <IconButton 
                        icon="clock-outline" 
                        size={16} 
                        iconColor={COLORS.primary}
                        style={{ margin: 0 }}
                      />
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
                    {meal.ingredients.slice(0, 5).map((ingredient, idx) => (
                      <Text key={idx} style={styles.ingredientText}>• {ingredient}</Text>
                    ))}
                    {meal.ingredients.length > 5 && (
                      <Text style={styles.moreIngredientsText}>
                        +{meal.ingredients.length - 5} more (view recipe for full list)
                      </Text>
                    )}
                  </View>

                  <Button
                    mode="contained"
                    onPress={() => handleGenerateRecipe(meal)}
                    style={styles.singleActionButton}
                    icon="chef-hat"
                  >
                    View Recipe
                  </Button>
                </Card.Content>
              </Card>
            ))}

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Powered by advanced AI nutrition analysis
              </Text>
            </View>
          </View>
        )}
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
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  
  // LOADING STYLES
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
    color: COLORS.primary,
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
        shadowColor: COLORS.primary,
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
    marginBottom: 8,
  },
  progressText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  messageContainer: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  loadingMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  infoContainer: {
    paddingHorizontal: 40,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },

  // HEADER STYLES
  header: {
    width: '100%',
    maxWidth: 500, // Slightly narrower for better mobile experience
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },

  // MEAL TYPE DROPDOWN
  mealTypeSection: {
    width: '100%',
    maxWidth: 500,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  dropdownButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginLeft: 8,
  },

  // PREFERENCES SECTION
  preferencesSection: {
    width: '100%',
    maxWidth: 500,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-start', // Left-align chips
  },
  chip: {
    marginRight: 0,
    marginBottom: 0,
  },
  chipText: {
    fontSize: 13,
  },

  // GENERATE BUTTON
  generateButton: {
    width: '90%',
    maxWidth: 460,
    marginBottom: 32,
    marginTop: 12,
    borderRadius: 12,
    paddingVertical: 8,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  generateButtonLabel: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // RESULTS CONTAINER
  resultsContainer: {
    width: '100%',
    maxWidth: 500,
    paddingHorizontal: 24,
  },

  // REMAINING MACROS
  remainingCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  remainingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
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
    color: COLORS.primary,
  },
  macroLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },

  // SELECTED PREFERENCES
  selectedPreferencesSection: {
    marginBottom: 16,
  },
  selectedPreferencesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedPreferencesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  changeButton: {
    borderRadius: 8,
  },
  changeButtonLabel: {
    fontSize: 13,
  },
  selectedChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedChip: {
    backgroundColor: '#E3F2FD',
  },

  // MEAL CARDS
  mealCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  mealHeader: {
    marginBottom: 12,
  },
  mealTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  mealName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  prepTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prepTime: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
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
    paddingVertical: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    marginBottom: 16,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  ingredientsSection: {
    marginBottom: 16,
  },
  ingredientsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  ingredientText: {
    fontSize: 13,
    color: '#555',
    marginBottom: 4,
    lineHeight: 20,
  },
  moreIngredientsText: {
    fontSize: 12,
    color: COLORS.primary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  // Single action button (full width)
  singleActionButton: {
    marginTop: 12,
    borderRadius: 8,
  },

  // Old styles (kept for backwards compatibility if needed)
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
  },
  actionButton: {
    flex: 1,
    minWidth: 0,
  },

  // FOOTER
  footer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },

  // NEW EMOJI-BASED DESIGN STYLES
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2C3E50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumber: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitleMain: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
    flex: 1,
  },
  optionalText: {
    fontSize: 14,
    fontWeight: 'normal',
    color: '#666',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  mealTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  mealTypeCard: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 3,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    position: 'relative',
  },
  mealTypeCardSelected: {
    backgroundColor: '#F0F8FF',
  },
  mealTypeEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  mealTypeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    textAlign: 'center',
  },
  checkIcon: {
    position: 'absolute',
    top: 4,
    right: 4,
    margin: 0,
  },
});


export default AIMealSuggestionsScreen;
