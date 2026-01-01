import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Platform,
  Alert,
  Animated,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  Text,
  Card,
  Chip,
  Surface,
  Divider,
  FAB,
  Portal,
  Button,
  IconButton,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { ShareButton } from '../../components/ShareButton';
import { Ionicons } from '@expo/vector-icons';

interface Recipe {
  id?: string;
  name: string;
  description: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  ingredients: Array<{ item: string; amount: string }>;
  instructions: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
  };
  tips?: string[];
  variations?: string[];
  allergens?: string[];
  mealType?: string;
}

const RecipeDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { recipe } = route.params as { recipe: Recipe };
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedRecipeId, setSavedRecipeId] = useState<string | null>(null);
  const [servings, setServings] = useState(recipe.servings);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return '#4CAF50';
      case 'medium':
        return '#FF9800';
      case 'hard':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const getMealTypeIcon = (mealType?: string) => {
    switch (mealType?.toLowerCase()) {
      case 'breakfast':
        return 'coffee';
      case 'lunch':
        return 'food';
      case 'dinner':
        return 'restaurant';
      case 'snack':
        return 'nutrition';
      default:
        return 'food-variant';
    }
  };

  const animateBook = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSaveFavorite = async () => {
    if (saving) return;

    try {
      setSaving(true);
      
      if (saved && savedRecipeId) {
        await apiService.deleteFavoriteRecipe(savedRecipeId);
        setSaved(false);
        setSavedRecipeId(null);
        
        if (Platform.OS === 'web') {
          window.alert('Recipe removed from your cookbook');
        } else {
          Alert.alert('Removed', 'Recipe removed from your cookbook');
        }
      } else {
        const flattenedRecipe = {
          ...recipe,
          calories: recipe.nutrition.calories,
          protein: recipe.nutrition.protein,
          carbs: recipe.nutrition.carbs,
          fats: recipe.nutrition.fats,
          fiber: recipe.nutrition.fiber,
        };
        const result = await apiService.saveFavoriteRecipe(flattenedRecipe);
        setSaved(true);
        setSavedRecipeId(result.id || recipe.name);
        animateBook();
        
        if (Platform.OS === 'web') {
          window.alert('Recipe added to your cookbook');
        } else {
          Alert.alert('Success', 'Recipe added to your cookbook');
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to update cookbook');
      } else {
        Alert.alert('Error', 'Failed to update cookbook');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      const pdfUrl = await apiService.exportRecipeToPDF(recipe);
      if (Platform.OS === 'web') {
        window.open(pdfUrl, '_blank');
      } else {
        Alert.alert('Success', 'Recipe PDF generated!');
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

  const scaleIngredient = (amount: string): string => {
    const scale = servings / recipe.servings;
    const numbers = amount.match(/\d+\.?\d*/g);
    if (!numbers) return amount;
    
    return amount.replace(/\d+\.?\d*/g, (match) => {
      const scaled = parseFloat(match) * scale;
      return scaled % 1 === 0 ? scaled.toString() : scaled.toFixed(1);
    });
  };

  const getShareData = () => {
    const title = `${recipe.name} Recipe`;
    const message = `Check out this delicious ${recipe.difficulty} recipe: ${recipe.name}!\n\nNutrition (per serving):\nCalories: ${recipe.nutrition.calories}\nProtein: ${recipe.nutrition.protein}g\nCarbs: ${recipe.nutrition.carbs}g\nFats: ${recipe.nutrition.fats}g\n\nTotal time: ${recipe.prepTime + recipe.cookTime} min\n\nSaved on RepSetGo!`;
    return { title, message };
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Action Buttons */}
      <View style={styles.headerActions}>
        <TouchableOpacity
          onPress={() => navigation.navigate('FavoriteRecipes')}
          style={styles.headerActionButton}
        >
          <Ionicons name="book" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            const { message } = getShareData();
            if (Platform.OS === 'web') {
              if (navigator.share) {
                navigator.share({ title: recipe.name, text: message });
              } else {
                navigator.clipboard.writeText(message);
                window.alert('Recipe copied to clipboard!');
              }
            } else {
              import('react-native').then((RN) => {
                RN.Share.share({ title: recipe.name, message });
              });
            }
          }}
          style={styles.headerActionButton}
        >
          <Ionicons name="share-social" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Header with Image Placeholder */}
        <View style={styles.headerImageContainer}>
          <View style={styles.imagePlaceholder}>
            <Ionicons name={getMealTypeIcon(recipe.mealType)} size={64} color="#FFF" />
          </View>
          <View style={styles.headerOverlay}>
            <Text style={styles.title}>{recipe.name}</Text>
            <Text style={styles.description}>{recipe.description}</Text>
          </View>
        </View>

        {/* Quick Info Bar */}
        <View style={styles.quickInfoBar}>
          <View style={styles.metaRow}>
            <Chip
              icon="account-group"
              style={styles.metaChip}
              textStyle={styles.chipText}
            >
              {recipe.servings} servings
            </Chip>
            <Chip
              icon="clock-outline"
              style={styles.metaChip}
              textStyle={styles.chipText}
            >
              {recipe.prepTime + recipe.cookTime} min
            </Chip>
            <Chip
              style={[
                styles.metaChip,
                { 
                  backgroundColor: 'transparent',
                  borderWidth: 1,
                  borderColor: getDifficultyColor(recipe.difficulty)
                },
              ]}
              textStyle={[styles.chipText, { color: getDifficultyColor(recipe.difficulty) }]}
            >
              {recipe.difficulty}
            </Chip>
          </View>
        </View>

        {/* Allergen Info */}
        {recipe.allergens && recipe.allergens.length > 0 && (
          <Card style={styles.allergenCard}>
            <Card.Content>
              <View style={styles.allergenHeader}>
                <Ionicons name="warning" size={20} color="#FF9800" />
                <Text style={styles.allergenTitle}>Allergen Information</Text>
              </View>
              <View style={styles.allergenTags}>
                {recipe.allergens.map((allergen, index) => (
                  <Chip key={index} style={styles.allergenChip} textStyle={styles.allergenChipText}>
                    {allergen}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Nutrition Card */}
        <Surface style={styles.nutritionCard}>
          <Text style={styles.sectionTitle}>Nutrition (per serving)</Text>
          <View style={styles.nutritionGrid}>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{recipe.nutrition.calories}</Text>
              <Text style={styles.nutritionLabel}>Calories</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{recipe.nutrition.protein}g</Text>
              <Text style={styles.nutritionLabel}>Protein</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{recipe.nutrition.carbs}g</Text>
              <Text style={styles.nutritionLabel}>Carbs</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{recipe.nutrition.fats}g</Text>
              <Text style={styles.nutritionLabel}>Fats</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={styles.nutritionValue}>{recipe.nutrition.fiber}g</Text>
              <Text style={styles.nutritionLabel}>Fiber</Text>
            </View>
          </View>
        </Surface>

        {/* Servings Scaler */}
        <Card style={styles.servingsCard}>
          <Card.Content>
            <Text style={styles.servingsTitle}>Adjust Servings</Text>
            <View style={styles.servingsControls}>
              <IconButton
                icon="minus-circle"
                size={32}
                iconColor={COLORS.primary}
                onPress={() => setServings(Math.max(1, servings - 1))}
              />
              <Text style={styles.servingsValue}>{servings}</Text>
              <IconButton
                icon="plus-circle"
                size={32}
                iconColor={COLORS.primary}
                onPress={() => setServings(servings + 1)}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Ingredients */}
        <Card style={styles.section}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            {recipe.ingredients.map((ingredient, index) => (
              <View key={index} style={styles.ingredientRow}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.ingredientText}>
                  <Text style={styles.ingredientAmount}>{scaleIngredient(ingredient.amount)}</Text>{' '}
                  {ingredient.item}
                </Text>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Instructions */}
        <Card style={styles.section}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Instructions</Text>
            {recipe.instructions.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* Variations */}
        {recipe.variations && recipe.variations.length > 0 && (
          <Card style={[styles.section, styles.variationsCard]}>
            <Card.Content>
              <View style={styles.variationsHeader}>
                <Ionicons name="color-wand" size={20} color="#9C27B0" />
                <Text style={[styles.sectionTitle, { marginLeft: 8, marginBottom: 0 }]}>Variations</Text>
              </View>
              {recipe.variations.map((variation, index) => (
                <View key={index} style={styles.variationRow}>
                  <Text style={styles.variationIcon}>✨</Text>
                  <Text style={styles.variationText}>{variation}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Tips */}
        {recipe.tips && recipe.tips.length > 0 && (
          <Card style={styles.section}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Pro Tips</Text>
              {recipe.tips.map((tip, index) => (
                <View key={index} style={styles.tipRow}>
                  <Text style={styles.tipIcon}>💡</Text>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        <View style={styles.footer} />
      </ScrollView>

      {/* Floating Action Buttons */}
      <Portal>
        <FAB.Group
          open={false}
          visible
          icon={saved ? 'book-check' : 'book-plus'}
          actions={[
            {
              icon: 'file-pdf-box',
              label: 'Export PDF',
              onPress: handleExportPDF,
            },
            {
              icon: saved ? 'book-check' : 'book-plus',
              label: saved ? 'Saved' : 'Add to Cookbook',
              onPress: handleSaveFavorite,
              disabled: saving,
            },
          ]}
          onStateChange={() => {}}
          onPress={handleSaveFavorite}
          fabStyle={{
            backgroundColor: '#FFFFFF',
            transform: [{ scale: scaleAnim }],
          }}
          color={saved ? '#4CAF50' : '#666666'}
        />
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerActions: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    gap: 12,
    zIndex: 10,
  },
  headerActionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  scrollView: {
    flex: 1,
  },
  headerImageContainer: {
    height: 250,
    position: 'relative',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#E8F5E9',
    lineHeight: 20,
  },
  quickInfoBar: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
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
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaChip: {
    backgroundColor: '#E8F5E9',
  },
  chipText: {
    color: COLORS.primary,
    fontSize: 12,
  },
  allergenCard: {
    margin: 16,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#FFF3E0',
  },
  allergenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  allergenTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FF9800',
    marginLeft: 8,
  },
  allergenTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  allergenChip: {
    backgroundColor: '#FFECB3',
  },
  allergenChipText: {
    fontSize: 11,
    color: '#F57C00',
  },
  nutritionCard: {
    margin: 16,
    marginTop: 8,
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
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  nutritionLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
  },
  servingsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
  },
  servingsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976D2',
    marginBottom: 8,
    textAlign: 'center',
  },
  servingsControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  servingsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1976D2',
    marginHorizontal: 20,
  },
  section: {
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
        elevation: 2,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  ingredientRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  bulletPoint: {
    fontSize: 16,
    color: '#4CAF50',
    marginRight: 8,
    fontWeight: 'bold',
  },
  ingredientText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  ingredientAmount: {
    fontWeight: '600',
    color: '#666',
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  stepText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    lineHeight: 20,
  },
  variationsCard: {
    backgroundColor: '#F3E5F5',
  },
  variationsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  variationRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  variationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  variationText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
    lineHeight: 20,
  },
  tipRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  tipIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    flex: 1,
    lineHeight: 20,
  },

  footer: {
    height: 80,
  },
});

export default RecipeDetailScreen;
