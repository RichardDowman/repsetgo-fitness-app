import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { Text, Card, Button, Divider, Chip, IconButton, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';

import { apiService } from '../../services/api';
import Toast from 'react-native-toast-message';
import * as Print from 'expo-print';
import { ActivityIndicator } from 'react-native-paper';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RecipeDetail'>;

const RecipeDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp>();
  const { recipe: routeRecipe } = route.params as { recipe: any };
  
  const [recipe, setRecipe] = useState(routeRecipe);
  const [servings, setServings] = useState(routeRecipe.servings || 1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatingPDF, setGeneratingPDF] = useState(false);
  const [isInCookbook, setIsInCookbook] = useState(false);

  useEffect(() => {
    checkFavoriteStatus();
    checkCookbookStatus();
  }, []);

  const checkFavoriteStatus = async () => {
    try {
      const favorites = await apiService.getFavoriteRecipes();
      const isFav = favorites.some(fav => 
        fav.recipe_name === recipe.name && fav.recipe_type === recipe.type
      );
      setIsFavorite(isFav);
    } catch (error) {
      console.log('Failed to check favorite status:', error);
    }
  };

  const checkCookbookStatus = async () => {
    try {
      const favorites = await apiService.getFavoriteRecipes();
      const inCookbook = favorites.some(fav => 
        fav.recipe_name === recipe.name && fav.recipe_type === recipe.type
      );
      setIsInCookbook(inCookbook);
    } catch (error) {
      console.log('Failed to check cookbook status:', error);
    }
  };

  const toggleFavorite = async () => {
    setLoading(true);
    try {
      if (isFavorite) {
        await apiService.removeFavoriteRecipe(recipe.name, recipe.type);
        setIsFavorite(false);
        Toast.show({
          type: 'success',
          text1: 'Removed from Favorites',
          position: 'top',
        });
      } else {
        await apiService.addFavoriteRecipe({
          recipe_name: recipe.name,
          recipe_type: recipe.type,
          recipe_data: recipe,
        });
        setIsFavorite(true);
        Toast.show({
          type: 'success',
          text1: 'Added to Favorites',
          position: 'top',
        });
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to update favorites',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleCookbook = async () => {
    setLoading(true);
    try {
      if (isInCookbook) {
        await apiService.removeFavoriteRecipe(recipe.name, recipe.type);
        setIsInCookbook(false);
        Toast.show({
          type: 'success',
          text1: 'Removed from Cookbook',
          position: 'top',
        });
      } else {
        await apiService.addFavoriteRecipe({
          recipe_name: recipe.name,
          recipe_type: recipe.type,
          recipe_data: recipe,
        });
        setIsInCookbook(true);
        Toast.show({
          type: 'success',
          text1: 'Added to Cookbook',
          position: 'top',
        });
      }
      // Also sync favorite status
      setIsFavorite(isInCookbook ? false : true);
    } catch (error) {
      console.error('Failed to toggle cookbook:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to update cookbook',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const adjustServings = (delta: number) => {
    const newServings = Math.max(1, servings + delta);
    setServings(newServings);
  };

  const generatePDF = async () => {
    try {
      setGeneratingPDF(true);

      const currentDate = new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

      const ingredients = getAdjustedIngredients();
      const nutrition = getAdjustedNutrition();

      let ingredientsHTML = '';
      ingredients.forEach((ingredient: string) => {
        ingredientsHTML += `
          <div style="margin-bottom: 8px; padding: 8px; background: #f9f9f9; border-radius: 4px;">
            ${ingredient}
          </div>
        `;
      });

      let instructionsHTML = '';
      if (recipe.instructions && Array.isArray(recipe.instructions)) {
        recipe.instructions.forEach((instruction: string, index: number) => {
          instructionsHTML += `
            <div style="margin-bottom: 16px;">
              <div style="display: flex; align-items: flex-start;">
                <div style="background: ${COLORS.primary}; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 12px; flex-shrink: 0; font-weight: bold;">
                  ${index + 1}
                </div>
                <div style="flex: 1; padding-top: 4px;">
                  ${instruction}
                </div>
              </div>
            </div>
          `;
        });
      }

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                margin: 0;
                padding: 20px;
                color: #333;
              }
              .header {
                background: ${COLORS.primary};
                color: white;
                padding: 24px;
                border-radius: 12px;
                margin-bottom: 24px;
                text-align: center;
              }
              .logo {
                font-size: 32px;
                font-weight: bold;
                margin-bottom: 8px;
              }
              .recipe-name {
                font-size: 24px;
                font-weight: bold;
                margin-top: 12px;
              }
              .meta {
                display: flex;
                justify-content: space-around;
                margin-top: 12px;
                font-size: 14px;
                opacity: 0.9;
              }
              .section {
                margin-bottom: 32px;
              }
              .section-title {
                color: ${COLORS.primary};
                font-size: 20px;
                font-weight: bold;
                margin-bottom: 16px;
                border-bottom: 3px solid ${COLORS.primary};
                padding-bottom: 8px;
              }
              .nutrition-grid {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 16px;
                margin-top: 16px;
              }
              .nutrition-item {
                text-align: center;
                padding: 16px;
                background: #f0f0f0;
                border-radius: 8px;
              }
              .nutrition-value {
                font-size: 24px;
                font-weight: bold;
                color: ${COLORS.primary};
              }
              .nutrition-label {
                font-size: 12px;
                color: #666;
                margin-top: 4px;
              }
              .footer {
                margin-top: 40px;
                padding-top: 20px;
                border-top: 2px solid #e0e0e0;
                text-align: center;
                color: #999;
                font-size: 12px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">RepSetGo</div>
              <div style="font-size: 14px; opacity: 0.9;">Nutrition & Fitness</div>
              <div class="recipe-name">${recipe.name}</div>
              <div class="meta">
                <div>🍽️ ${servings} serving${servings > 1 ? 's' : ''}</div>
                ${recipe.prepTime ? `<div>⏱️ ${recipe.prepTime} min prep</div>` : ''}
                ${recipe.cookTime ? `<div>👨‍🍳 ${recipe.cookTime} min cook</div>` : ''}
              </div>
            </div>

            ${nutrition ? `
            <div class="section">
              <div class="section-title">Nutrition (per serving)</div>
              <div class="nutrition-grid">
                <div class="nutrition-item">
                  <div class="nutrition-value">${nutrition.calories || 0}</div>
                  <div class="nutrition-label">Calories</div>
                </div>
                <div class="nutrition-item">
                  <div class="nutrition-value">${nutrition.protein || 0}g</div>
                  <div class="nutrition-label">Protein</div>
                </div>
                <div class="nutrition-item">
                  <div class="nutrition-value">${nutrition.carbs || 0}g</div>
                  <div class="nutrition-label">Carbs</div>
                </div>
                <div class="nutrition-item">
                  <div class="nutrition-value">${nutrition.fat || 0}g</div>
                  <div class="nutrition-label">Fats</div>
                </div>
              </div>
            </div>
            ` : ''}

            <div class="section">
              <div class="section-title">Ingredients</div>
              ${ingredientsHTML}
            </div>

            ${instructionsHTML ? `
            <div class="section">
              <div class="section-title">Instructions</div>
              ${instructionsHTML}
            </div>
            ` : ''}

            <div class="footer">
              Generated by RepSetGo on ${currentDate}<br>
              Your complete fitness and nutrition platform
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      
      if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = uri;
        link.download = `${recipe.name.replace(/[^a-z0-9]/gi, '_')}_recipe.pdf`;
        link.click();
        
        Toast.show({
          type: 'success',
          text1: 'PDF Downloaded',
          position: 'top',
        });
      } else {
        // For mobile, just save to device
        Toast.show({
          type: 'success',
          text1: 'PDF Generated',
          text2: 'Check your downloads folder',
          position: 'top',
        });
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to generate PDF. Please try again.');
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed to generate PDF',
          position: 'top',
        });
      }
    } finally {
      setGeneratingPDF(false);
    }
  };

  const getAdjustedIngredients = () => {
    if (!recipe.ingredients) return [];
    const multiplier = servings / (recipe.servings || 1);
    return recipe.ingredients.map((ingredient: string) => {
      const match = ingredient.match(/(\d+\.?\d*)\s*(.+)/);
      if (match) {
        const amount = parseFloat(match[1]) * multiplier;
        const rest = match[2];
        return `${amount.toFixed(1)} ${rest}`;
      }
      return ingredient;
    });
  };

  const getAdjustedNutrition = () => {
    if (!recipe.nutrition) return recipe.nutrition;
    const multiplier = servings / (recipe.servings || 1);
    return {
      calories: Math.round((recipe.nutrition.calories || 0) * multiplier),
      protein: Math.round((recipe.nutrition.protein || 0) * multiplier),
      carbs: Math.round((recipe.nutrition.carbs || 0) * multiplier),
      fat: Math.round((recipe.nutrition.fat || 0) * multiplier),
    };
  };

  const ingredients = getAdjustedIngredients();
  const nutrition = getAdjustedNutrition();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'hard': return '#F44336';
      default: return COLORS.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* FIXED: Compact header with wrapping title and neat icons */}
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <IconButton
            icon="arrow-left"
            size={20}
            iconColor="white"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          />
          <Text style={styles.headerTitle} numberOfLines={2}>{recipe.name}</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            iconColor={isFavorite ? '#FFB6C1' : 'white'}
            onPress={toggleFavorite}
            disabled={loading}
            style={styles.iconButton}
          />
          {generatingPDF ? (
            <View style={{ width: 48, alignItems: 'center', justifyContent: 'center' }}>
              <ActivityIndicator size="small" color="white" />
            </View>
          ) : (
            <IconButton
              icon="download"
              size={20}
              iconColor="white"
              onPress={generatePDF}
              style={styles.iconButton}
            />
          )}
          <IconButton
            icon="book-variant"
            size={20}
            iconColor="white"
            onPress={() => navigation.navigate('FavoriteRecipes')}
            style={styles.iconButton}
          />
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Recipe Type Tag */}
        {recipe.type && (
          <View style={styles.typeContainer}>
            <Chip
              mode="flat"
              style={[styles.typeChip, { borderColor: COLORS.primary, backgroundColor: 'transparent' }]}
              textStyle={{ color: COLORS.primary, fontSize: 12 }}
            >
              {recipe.type}
            </Chip>
          </View>
        )}

        {/* Servings Adjuster */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Servings</Text>
            <View style={styles.servingsRow}>
              <IconButton
                icon="minus"
                size={20}
                onPress={() => adjustServings(-1)}
                disabled={servings <= 1}
                iconColor={COLORS.primary}
              />
              <Text style={styles.servingsValue}>{servings}</Text>
              <IconButton
                icon="plus"
                size={20}
                onPress={() => adjustServings(1)}
                iconColor={COLORS.primary}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Nutrition Info */}
        {nutrition && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Nutrition Facts</Text>
              <View style={styles.nutritionGrid}>
                <View style={styles.nutritionItem}>
                  <Ionicons name="flame" size={24} color="#FF6B35" />
                  <Text style={styles.nutritionValue}>{nutrition.calories}</Text>
                  <Text style={styles.nutritionLabel}>Calories</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Ionicons name="fitness" size={24} color="#4ECDC4" />
                  <Text style={styles.nutritionValue}>{nutrition.protein}g</Text>
                  <Text style={styles.nutritionLabel}>Protein</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Ionicons name="leaf" size={24} color="#95E1D3" />
                  <Text style={styles.nutritionValue}>{nutrition.carbs}g</Text>
                  <Text style={styles.nutritionLabel}>Carbs</Text>
                </View>
                <View style={styles.nutritionItem}>
                  <Ionicons name="water" size={24} color="#F38181" />
                  <Text style={styles.nutritionValue}>{nutrition.fat}g</Text>
                  <Text style={styles.nutritionLabel}>Fat</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Ingredients */}
        {ingredients && ingredients.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              {ingredients.map((ingredient: string, index: number) => (
                <View key={index} style={styles.ingredientRow}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                  <Text style={styles.ingredientText}>{ingredient}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Instructions */}
        {recipe.instructions && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Instructions</Text>
              {Array.isArray(recipe.instructions) ? (
                recipe.instructions.map((instruction: string, index: number) => (
                  <View key={index} style={styles.instructionRow}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.instructionText}>{instruction}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.instructionText}>{recipe.instructions}</Text>
              )}
            </Card.Content>
          </Card>
        )}

        {/* Recipe Meta */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.metaRow}>
              {recipe.cookTime && (
                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={20} color={COLORS.textLight} />
                  <Text style={styles.metaText}>{recipe.cookTime} min</Text>
                </View>
              )}
              {recipe.difficulty && (
                <Chip
                  mode="flat"
                  style={[styles.difficultyChip, { borderColor: getDifficultyColor(recipe.difficulty), backgroundColor: 'transparent' }]}
                  textStyle={{ color: getDifficultyColor(recipe.difficulty), fontSize: 12 }}
                >
                  {recipe.difficulty}
                </Chip>
              )}
            </View>
          </Card.Content>
        </Card>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Floating Action Button for Add to Cookbook */}
      <FAB
        icon={isInCookbook ? "book" : "book-plus"}
        style={[styles.fab, isInCookbook && styles.fabActive]}
        onPress={toggleCookbook}
        disabled={loading}
        color={isInCookbook ? COLORS.primary : "white"}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 8,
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
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  backButton: {
    margin: 0,
    marginRight: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    flex: 1,
    flexWrap: 'wrap',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  iconButton: {
    margin: 0,
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
  },
  typeContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  typeChip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsValue: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    marginHorizontal: 20,
    minWidth: 40,
    textAlign: 'center',
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  nutritionItem: {
    alignItems: 'center',
    width: '22%',
    marginBottom: 12,
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 8,
  },
  nutritionLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 4,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  ingredientText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  instructionRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  instructionText: {
    fontSize: 14,
    color: COLORS.text,
    flex: 1,
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginLeft: 8,
  },
  difficultyChip: {
    borderWidth: 1,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.primary,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabActive: {
    backgroundColor: '#4CAF50',
  },
});

export default RecipeDetailScreen;
