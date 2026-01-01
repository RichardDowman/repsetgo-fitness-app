import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { Text, Card, Button, Divider, Chip, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/colors';
import { Ionicons } from '@expo/vector-icons';
import { ShareButton } from '../../components/ShareButton';
import { apiService } from '../../services/api';
import Toast from 'react-native-toast-message';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'RecipeDetail'>;

const RecipeDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp>();
  const { recipe: routeRecipe } = route.params as { recipe: any };
  
  const [recipe, setRecipe] = useState(routeRecipe);
  const [servings, setServings] = useState(routeRecipe.servings || 1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkFavoriteStatus();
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

  const adjustServings = (delta: number) => {
    const newServings = Math.max(1, servings + delta);
    setServings(newServings);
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
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          />
          <Text style={styles.headerTitle} numberOfLines={2}>{recipe.name}</Text>
        </View>
        <View style={styles.headerActions}>
          <IconButton
            icon={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            iconColor={isFavorite ? '#FF6B6B' : COLORS.text}
            onPress={toggleFavorite}
            disabled={loading}
            style={styles.iconButton}
          />
          <ShareButton
            type="recipe"
            data={recipe}
            iconName="share-variant"
            iconColor={COLORS.primary}
            size={20}
            style={styles.iconButton}
          />
          <IconButton
            icon="book-open-variant"
            size={20}
            iconColor={COLORS.primary}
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

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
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
    color: COLORS.text,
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
});

export default RecipeDetailScreen;
