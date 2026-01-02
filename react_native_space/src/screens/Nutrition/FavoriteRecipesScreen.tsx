import React, { useState, useEffect, useLayoutEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  IconButton,
  FAB,
  ActivityIndicator,
  Menu,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { ShareButton } from '../../components/ShareButton';

interface Recipe {
  id: string;
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  prepTime: number;
  cookTime: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
  savedAt: string;
}

const FavoriteRecipesScreen: React.FC = () => {
  const navigation = useNavigation();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadRecipes();
    }, [])
  );

  useLayoutEffect(() => {
    if (recipes.length > 0) {
      navigation.setOptions({
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
            <IconButton
              icon="download"
              iconColor="white"
              size={20}
              onPress={handleExportAll}
            />
            <ShareButton
              type="cookbook"
              data={{ recipes }}
              iconName="share-variant"
              iconColor="white"
            />
          </View>
        ),
      });
    }
  }, [navigation, recipes]);

  const loadRecipes = async () => {
    try {
      const data = await apiService.getFavoriteRecipes();
      setRecipes(data);
    } catch (error) {
      console.error('Error loading favorite recipes:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to load favorite recipes');
      } else {
        Alert.alert('Error', 'Failed to load favorite recipes');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRecipes();
  };

  const handleDeleteRecipe = async (recipeId: string) => {
    const confirmed = Platform.OS === 'web'
      ? window.confirm('Are you sure you want to remove this recipe from favorites?')
      : await new Promise<boolean>((resolve) => {
          Alert.alert(
            'Remove Recipe',
            'Are you sure you want to remove this recipe from favorites?',
            [
              { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
              { text: 'Remove', onPress: () => resolve(true), style: 'destructive' },
            ]
          );
        });

    if (!confirmed) return;

    try {
      await apiService.deleteFavoriteRecipe(recipeId);
      setRecipes(recipes.filter(r => r.id !== recipeId));
      if (Platform.OS === 'web') {
        window.alert('Recipe removed from favorites');
      } else {
        Alert.alert('Success', 'Recipe removed from favorites');
      }
    } catch (error) {
      console.error('Error deleting recipe:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to remove recipe');
      } else {
        Alert.alert('Error', 'Failed to remove recipe');
      }
    }
  };

  const handleViewRecipe = (recipe: Recipe) => {
    navigation.navigate('RecipeViewer' as never, { recipe } as never);
  };

  const handleShareRecipe = async (recipe: Recipe) => {
    try {
      const message = `Check out this delicious recipe: ${recipe.name}!\n\nNutrition (per serving):\nCalories: ${recipe.calories} | Protein: ${recipe.protein}g | Carbs: ${recipe.carbs}g | Fats: ${recipe.fats}g\n\nTotal time: ${recipe.prepTime + recipe.cookTime} min\n\nSaved on RepSetGo!`;
      
      if (Platform.OS === 'web') {
        if (navigator.share) {
          await navigator.share({
            title: recipe.name,
            text: message
          });
        } else {
          await navigator.clipboard.writeText(message);
          window.alert('Recipe details copied to clipboard!');
        }
      } else {
        const RN = await import('react-native');
        await RN.Share.share({
          title: recipe.name,
          message: message
        });
      }
    } catch (error) {
      console.error('Error sharing recipe:', error);
    }
  };

  const handleAddToToday = async (recipe: Recipe) => {
    // Show confirmation popup
    const confirmed = Platform.OS === 'web'
      ? window.confirm(
          `Would you like to log these meal macros to your daily consumption?\n\n` +
          `${recipe.name}\n` +
          `Calories: ${recipe.calories} | Protein: ${recipe.protein}g | Carbs: ${recipe.carbs}g | Fats: ${recipe.fats}g`
        )
      : await new Promise<boolean>((resolve) => {
          Alert.alert(
            'Log Meal',
            `Would you like to log these meal macros to your daily consumption?\n\n` +
            `${recipe.name}\n` +
            `Calories: ${recipe.calories} | Protein: ${recipe.protein}g | Carbs: ${recipe.carbs}g | Fats: ${recipe.fats}g`,
            [
              { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
              { text: 'Log Meal', onPress: () => resolve(true) },
            ]
          );
        });

    if (!confirmed) return;

    try {
      // Convert recipe to foods format for meal logging
      const foods = recipe.ingredients.map((ingredient) => {
        const ingredientName = typeof ingredient === 'string' ? ingredient : ingredient.item;
        return {
          foodName: ingredientName,
          servingSize: 100,
          servings: 1,
          calories: Math.round(recipe.calories / recipe.ingredients.length),
          protein: Math.round(recipe.protein / recipe.ingredients.length),
          carbs: Math.round(recipe.carbs / recipe.ingredients.length),
          fats: Math.round(recipe.fats / recipe.ingredients.length),
        };
      });

      await apiService.addMealFromSuggestion({
        mealType: 'lunch', // Default to lunch, user can change later
        mealName: recipe.name,
        notes: `From favorites: ${recipe.description || ''}`,
        foods,
      });

      // Update goals after adding meal
      try {
        await apiService.updateGoalProgress();
      } catch (error) {
        console.warn('Failed to auto-update goals:', error);
      }

      if (Platform.OS === 'web') {
        window.alert(`✅ "${recipe.name}" logged to today's meals!`);
      } else {
        Alert.alert('Success', `"${recipe.name}" logged to today's meals!`);
      }
    } catch (error) {
      console.error('Error adding recipe to today:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to log meal. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to log meal. Please try again.');
      }
    }
  };

  const handleExportPDF = async (recipe: Recipe) => {
    try {
      const pdfUrl = await apiService.exportRecipeToPDF(recipe.id);
      if (Platform.OS === 'web') {
        window.open(pdfUrl, '_blank');
      } else {
        Alert.alert('Success', 'Recipe PDF generated! Opening...');
        // Open PDF viewer
      }
    } catch (error) {
      console.error('Error exporting PDF:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to export PDF');
      } else {
        Alert.alert('Error', 'Failed to export PDF');
      }
    }
  };

  const handleExportAll = async () => {
    try {
      const pdfUrl = await apiService.exportAllRecipesToPDF();
      if (Platform.OS === 'web') {
        window.open(pdfUrl, '_blank');
      } else {
        Alert.alert('Success', 'Recipe collection PDF generated!');
      }
    } catch (error) {
      console.error('Error exporting all recipes:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to export recipes');
      } else {
        Alert.alert('Error', 'Failed to export recipes');
      }
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>View and Log Favourites</Text>
        <Text style={styles.subtitle}>{recipes.length} saved recipe{recipes.length !== 1 ? 's' : ''}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {recipes.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>No Saved Recipes Yet</Text>
              <Text style={styles.emptySubtext}>
                Save your favorite AI-generated recipes here for quick access!
              </Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('AIMealSuggestions' as never)}
                style={styles.emptyButton}
                buttonColor={COLORS.primary}
                textColor="white"
                icon="auto-fix"
              >
                Generate Recipes
              </Button>
            </Card.Content>
          </Card>
        ) : (
          recipes.map((recipe) => (
            <Card key={recipe.id} style={styles.recipeCard}>
              <Card.Content>
                <View style={styles.recipeHeader}>
                  <View style={styles.recipeInfo}>
                    <Text style={styles.recipeName}>{recipe.name}</Text>
                    <Text style={styles.recipeDescription} numberOfLines={2}>
                      {recipe.description}
                    </Text>
                  </View>
                  <Menu
                    visible={menuVisible === recipe.id}
                    onDismiss={() => setMenuVisible(null)}
                    anchor={
                      <IconButton
                        icon="dots-vertical"
                        size={20}
                        onPress={() => setMenuVisible(recipe.id)}
                      />
                    }
                  >
                    <Menu.Item
                      onPress={() => {
                        setMenuVisible(null);
                        handleExportPDF(recipe);
                      }}
                      title="Export PDF"
                      leadingIcon="file-pdf-box"
                    />
                    <Menu.Item
                      onPress={() => {
                        setMenuVisible(null);
                        handleDeleteRecipe(recipe.id);
                      }}
                      title="Remove"
                      leadingIcon="delete"
                    />
                  </Menu>
                </View>

                <View style={styles.macrosRow}>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>{recipe.calories}</Text>
                    <Text style={styles.macroLabel}>cal</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>{recipe.protein}g</Text>
                    <Text style={styles.macroLabel}>protein</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>{recipe.carbs}g</Text>
                    <Text style={styles.macroLabel}>carbs</Text>
                  </View>
                  <View style={styles.macroItem}>
                    <Text style={styles.macroValue}>{recipe.fats}g</Text>
                    <Text style={styles.macroLabel}>fats</Text>
                  </View>
                </View>

                <View style={styles.recipeDetails}>
                  <Text style={styles.detailText}>{recipe.prepTime + recipe.cookTime} min</Text>
                  <Text style={styles.detailText}>{recipe.servings} serving{recipe.servings > 1 ? 's' : ''}</Text>
                </View>

                <View style={styles.buttonRow}>
                  <Button
                    mode="outlined"
                    onPress={() => handleViewRecipe(recipe)}
                    style={styles.thirdButton}
                    icon="eye"
                    compact
                  >
                    View
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => handleShareRecipe(recipe)}
                    style={styles.thirdButton}
                    icon="share-variant"
                    compact
                  >
                    Share
                  </Button>
                  <Button
                    mode="contained"
                    onPress={() => handleAddToToday(recipe)}
                    style={styles.thirdButton}
                    buttonColor={COLORS.primary}
                    compact
                    textColor="white"
                  >
                    Log
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      {recipes.length > 0 && (
        <FAB
          icon="plus"
          style={styles.fab}
          color={COLORS.white}
          onPress={() => navigation.navigate('AIMealSuggestions' as never)}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  actionsBar: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  exportButton: {
    alignSelf: 'flex-start',
  },
  scrollView: {
    flex: 1,
  },
  emptyCard: {
    margin: 16,
    backgroundColor: COLORS.white,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyButton: {
    marginTop: 8,
  },
  recipeCard: {
    margin: 16,
    marginTop: 8,
    backgroundColor: COLORS.white,
  },
  recipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recipeInfo: {
    flex: 1,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  recipeDescription: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  macrosRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  macroItem: {
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  macroLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },
  recipeDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.text,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  halfButton: {
    flex: 1,
  },
  thirdButton: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.accent,
  },
});

export default FavoriteRecipesScreen;
