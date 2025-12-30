import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  SegmentedButtons,
  IconButton,
  Searchbar,
  List,
  Divider,
  ActivityIndicator,
  Chip,
  Portal,
  Dialog,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';

export default function AddMealScreen({ navigation, route }: any) {
  const scannedFood = route.params?.scannedFood;
  
  const [mealType, setMealType] = useState('breakfast');
  const [mealName, setMealName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [recentFoods, setRecentFoods] = useState<any[]>([]);
  const [selectedFoods, setSelectedFoods] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [showFoodAddedDialog, setShowFoodAddedDialog] = useState(false);
  const [lastAddedFood, setLastAddedFood] = useState<any>(null);
  const [showQuantityDialog, setShowQuantityDialog] = useState(false);
  const [pendingFood, setPendingFood] = useState<any>(null);
  const [quantityInput, setQuantityInput] = useState('1');

  useEffect(() => {
    loadRecentFoods();
    
    // If scanned food data provided, add it immediately
    if (scannedFood) {
      handleAddFood({
        id: scannedFood.id,
        name: scannedFood.name,
        brand: scannedFood.brand,
        servingSize: scannedFood.servingSize || 100,
        nutritionPer100g: {
          calories: scannedFood.calories,
          protein: scannedFood.protein,
          carbs: scannedFood.carbs,
          fats: scannedFood.fats,
        },
      });
    }
  }, []);

  const loadRecentFoods = async () => {
    try {
      const foods = await apiService.getRecentFoods(5);
      setRecentFoods(foods);
    } catch (error) {
      console.error('Error loading recent foods:', error);
    } finally {
      setLoadingRecent(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setSearching(true);
      const results = await apiService.searchFoods(searchQuery);
      setSearchResults(results);
    } catch (error) {
      Alert.alert('Error', 'Failed to search foods');
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery.length >= 2) {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const handleAddFood = (food: any) => {
    // Step 1: Store the pending food and show quantity input dialog
    const servingSize = food.servingSize || 100;
    const defaultQuantity = detectSmartQuantity(food.name, servingSize);
    
    setPendingFood({
      ...food,
      servingSize,
      unit: detectUnit(food.name),
    });
    setQuantityInput(defaultQuantity.toString());
    setSearchQuery('');
    setSearchResults([]);
    
    // Show quantity input dialog BEFORE adding
    setShowQuantityDialog(true);
  };

  const handleConfirmQuantity = () => {
    if (!pendingFood) return;
    
    const quantity = parseFloat(quantityInput) || 1;
    
    // Step 2: Add food with user-specified quantity
    const newFood = {
      foodId: pendingFood.id,
      foodName: pendingFood.name + (pendingFood.brand ? ` (${pendingFood.brand})` : ''),
      servingSize: pendingFood.servingSize,
      servings: quantity,
      caloriesPer100g: pendingFood.nutritionPer100g.calories,
      proteinPer100g: pendingFood.nutritionPer100g.protein,
      carbsPer100g: pendingFood.nutritionPer100g.carbs,
      fatsPer100g: pendingFood.nutritionPer100g.fats,
      unit: pendingFood.unit,
    };
    
    setSelectedFoods([...selectedFoods, newFood]);
    setLastAddedFood(newFood);
    setShowQuantityDialog(false);
    
    // Step 3: Show "Food Added" confirmation
    setShowFoodAddedDialog(true);
  };

  const calculateFoodNutrition = (food: any) => {
    const multiplier = (food.servingSize / 100) * food.servings;
    return {
      calories: Math.round(food.caloriesPer100g * multiplier),
      protein: Math.round(food.proteinPer100g * multiplier * 10) / 10,
      carbs: Math.round(food.carbsPer100g * multiplier * 10) / 10,
      fats: Math.round(food.fatsPer100g * multiplier * 10) / 10,
    };
  };

  const calculateTotalNutrition = () => {
    return selectedFoods.reduce((total, food) => {
      const nutrition = calculateFoodNutrition(food);
      return {
        calories: total.calories + nutrition.calories,
        protein: total.protein + nutrition.protein,
        carbs: total.carbs + nutrition.carbs,
        fats: total.fats + nutrition.fats,
      };
    }, { calories: 0, protein: 0, carbs: 0, fats: 0 });
  };

  const detectSmartQuantity = (foodName: string, servingSize: number): number => {
    const name = foodName.toLowerCase();
    
    // If the food name contains a quantity, extract it
    const match = name.match(/(\d+)\s*(egg|slice|piece|cup|scoop|spoon)/);
    if (match) {
      return 1; // Default to 1 serving of the stated amount
    }
    
    return 1;
  };

  const detectUnit = (foodName: string): string => {
    const name = foodName.toLowerCase();
    
    if (name.includes('egg')) return 'eggs';
    if (name.includes('slice')) return 'slices';
    if (name.includes('piece')) return 'pieces';
    if (name.includes('scoop')) return 'scoops';
    if (name.includes('cup')) return 'cups';
    if (name.includes('spoon') || name.includes('tbsp') || name.includes('tsp')) return 'spoons';
    if (name.includes('serving')) return 'servings';
    
    return 'g'; // Default to grams
  };

  const handleRemoveFood = (index: number) => {
    const updated = [...selectedFoods];
    updated.splice(index, 1);
    setSelectedFoods(updated);
  };

  const handleUpdateServings = (index: number, servings: string) => {
    const updated = [...selectedFoods];
    const servingNum = parseFloat(servings) || 0;
    updated[index].servings = servingNum;
    setSelectedFoods(updated);
  };

  const calculateTotals = () => {
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFats = 0;

    selectedFoods.forEach((food) => {
      const multiplier = (food.servingSize / 100) * food.servings;
      totalCalories += food.caloriesPer100g * multiplier;
      totalProtein += food.proteinPer100g * multiplier;
      totalCarbs += food.carbsPer100g * multiplier;
      totalFats += food.fatsPer100g * multiplier;
    });

    return {
      calories: Math.round(totalCalories),
      protein: Math.round(totalProtein),
      carbs: Math.round(totalCarbs),
      fats: Math.round(totalFats),
    };
  };

  const handleSaveMeal = async () => {
    if (selectedFoods.length === 0) {
      Alert.alert('Error', 'Please add at least one food item');
      return;
    }

    try {
      setSaving(true);
      
      const mealData = {
        mealType,
        mealName: mealName || undefined,
        date: new Date().toISOString(),
        notes: undefined,
        foods: selectedFoods.map((food) => {
          const multiplier = (food.servingSize / 100) * food.servings;
          console.log('[AddMealScreen] Food calculation:', {
            name: food.foodName,
            servingSize: food.servingSize,
            servings: food.servings,
            caloriesPer100g: food.caloriesPer100g,
            multiplier,
            finalCalories: food.caloriesPer100g * multiplier,
          });
          return {
            foodId: food.foodId,
            foodName: food.foodName,
            servingSize: food.servingSize,
            servings: food.servings,
            calories: Math.round(food.caloriesPer100g * multiplier),
            protein: Math.round(food.proteinPer100g * multiplier * 10) / 10,
            carbs: Math.round(food.carbsPer100g * multiplier * 10) / 10,
            fats: Math.round(food.fatsPer100g * multiplier * 10) / 10,
          };
        }),
      };

      console.log('[AddMealScreen] Final mealData:', JSON.stringify(mealData, null, 2));
      await apiService.logMeal(mealData);
      
      // Auto-update goal progress after meal
      try {
        await apiService.updateGoalProgress();
        console.log('✅ Goals auto-updated after meal');
      } catch (error) {
        console.log('⚠️ Failed to auto-update goals (non-critical)');
      }
      
      // Show success modal with options
      Alert.alert(
        '✅ Meal Logged!',
        `Successfully logged ${selectedFoods.length} food item(s)`,
        [
          {
            text: 'Log Another Meal',
            onPress: () => {
              // Reset form
              setSelectedFoods([]);
              setMealType('breakfast');
              setMealName('');
            },
          },
          {
            text: 'Done',
            style: 'cancel',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to log meal');
      console.error('Save meal error:', error);
    } finally {
      setSaving(false);
    }
  };

  const totals = calculateTotals();

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Meal Type Selector */}
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>
                Meal Type
              </Text>
              <View style={styles.mealTypeContainer}>
                {['breakfast', 'lunch', 'dinner', 'snack'].map((type) => (
                  <Chip
                    key={type}
                    selected={mealType === type}
                    onPress={() => setMealType(type)}
                    style={[
                      styles.mealTypeChip,
                      mealType === type && styles.mealTypeChipSelected
                    ]}
                    textStyle={mealType === type && styles.mealTypeChipText}
                    mode={mealType === type ? 'flat' : 'outlined'}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>

          {/* Optional Meal Name */}
          <Card style={styles.card}>
            <Card.Content>
              <TextInput
                mode="outlined"
                label="Meal Name (Optional)"
                value={mealName}
                onChangeText={setMealName}
                placeholder="e.g., Post-workout meal"
                style={styles.input}
              />
            </Card.Content>
          </Card>

          {/* Food Search */}
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>
                Add Foods
              </Text>
              <Searchbar
                placeholder="Search foods..."
                onChangeText={setSearchQuery}
                value={searchQuery}
                style={styles.searchBar}
                loading={searching}
              />

              {/* Search Results */}
              {searchResults.length > 0 && (
                <View style={styles.resultsContainer}>
                  {searchResults.map((food, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleAddFood(food)}
                      style={styles.resultItem}
                    >
                      <View style={styles.resultInfo}>
                        <Text variant="bodyMedium" style={styles.resultName}>
                          {food.name}
                        </Text>
                        {food.brand && (
                          <Text variant="bodySmall" style={styles.resultBrand}>
                            {food.brand}
                          </Text>
                        )}
                        <Text variant="bodySmall" style={styles.resultNutrition}>
                          {Math.round(food.nutritionPer100g.calories)} cal • 
                          {Math.round(food.nutritionPer100g.protein)}g protein per 100g
                        </Text>
                      </View>
                      <IconButton icon="plus" size={20} />
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Recent Foods */}
              {!searchQuery && recentFoods.length > 0 && (
                <>
                  <Text variant="titleSmall" style={styles.recentTitle}>
                    Recent Foods
                  </Text>
                  {recentFoods.map((food, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleAddFood(food)}
                      style={styles.recentItem}
                    >
                      <Text variant="bodyMedium">{food.name}</Text>
                      <IconButton icon="plus" size={20} />
                    </TouchableOpacity>
                  ))}
                </>
              )}

              {/* Scan Barcode Button */}
              <Button
                mode="outlined"
                icon="barcode-scan"
                onPress={() => navigation.navigate('BarcodeScanner')}
                style={styles.scanButton}
              >
                Scan Barcode
              </Button>
            </Card.Content>
          </Card>

          {/* Selected Foods */}
          {selectedFoods.length > 0 && (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.cardTitle}>
                  Meal Items ({selectedFoods.length})
                </Text>
                {selectedFoods.map((food, index) => (
                  <View key={index} style={styles.selectedFood}>
                    <View style={styles.foodInfo}>
                      <Text variant="bodyMedium" style={styles.foodName}>
                        {food.foodName}
                      </Text>
                      <View style={styles.servingRow}>
                        <View style={styles.quantityContainer}>
                          <Text variant="bodySmall" style={styles.quantityLabel}>
                            Quantity:
                          </Text>
                          <TextInput
                            mode="outlined"
                            value={food.servings.toString()}
                            onChangeText={(value) => handleUpdateServings(index, value)}
                            keyboardType="decimal-pad"
                            style={styles.servingInput}
                            dense
                            placeholder="1"
                          />
                          <Text variant="bodySmall" style={styles.unitText}>
                            {food.unit}
                          </Text>
                        </View>
                        <View style={styles.calorieInfo}>
                          <Text variant="bodySmall" style={styles.calorieText}>
                            = {Math.round(
                              food.caloriesPer100g * (food.servingSize / 100) * food.servings
                            )} cal
                          </Text>
                          <Text variant="bodySmall" style={styles.macroText}>
                            P: {Math.round(food.proteinPer100g * (food.servingSize / 100) * food.servings)}g • 
                            C: {Math.round(food.carbsPer100g * (food.servingSize / 100) * food.servings)}g • 
                            F: {Math.round(food.fatsPer100g * (food.servingSize / 100) * food.servings)}g
                          </Text>
                        </View>
                      </View>
                    </View>
                    <IconButton
                      icon="delete"
                      size={20}
                      onPress={() => handleRemoveFood(index)}
                    />
                  </View>
                ))}
                <Divider style={styles.divider} />
                <View style={styles.totalsContainer}>
                  <Text variant="titleMedium" style={styles.totalsTitle}>
                    Meal Totals
                  </Text>
                  <View style={styles.totalsRow}>
                    <Chip mode="flat" style={styles.totalChip}>
                      {totals.calories} cal
                    </Chip>
                    <Chip mode="flat" style={styles.totalChip}>
                      P: {totals.protein}g
                    </Chip>
                    <Chip mode="flat" style={styles.totalChip}>
                      C: {totals.carbs}g
                    </Chip>
                    <Chip mode="flat" style={styles.totalChip}>
                      F: {totals.fats}g
                    </Chip>
                  </View>
                </View>
              </Card.Content>
            </Card>
          )}

          {/* Save Button */}
          {selectedFoods.length > 0 && (
            <Button
              mode="contained"
              onPress={handleSaveMeal}
              loading={saving}
              disabled={saving}
              style={styles.saveButton}
            >
              Log Meal
            </Button>
          )}

          <View style={{ height: 50 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Quantity Input Dialog */}
      <Portal>
        <Dialog visible={showQuantityDialog} onDismiss={() => setShowQuantityDialog(false)}>
          <Dialog.Title>Enter Quantity</Dialog.Title>
          <Dialog.Content>
            {pendingFood && (
              <View>
                <Text style={styles.dialogFoodName}>{pendingFood.name}</Text>
                {pendingFood.brand && (
                  <Text style={styles.dialogBrand}>{pendingFood.brand}</Text>
                )}
                <Text style={styles.dialogServingInfo}>
                  Nutrition per 100g: {pendingFood.nutritionPer100g.calories} cal • 
                  P: {pendingFood.nutritionPer100g.protein}g • 
                  C: {pendingFood.nutritionPer100g.carbs}g • 
                  F: {pendingFood.nutritionPer100g.fats}g
                </Text>
                <TextInput
                  label={`Amount (${pendingFood.unit})`}
                  value={quantityInput}
                  onChangeText={setQuantityInput}
                  keyboardType="numeric"
                  mode="outlined"
                  style={{ marginTop: 16 }}
                />
              </View>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowQuantityDialog(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleConfirmQuantity}>Add to Meal</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Food Added Dialog */}
      <Portal>
        <Dialog visible={showFoodAddedDialog} onDismiss={() => setShowFoodAddedDialog(false)}>
          <Dialog.Title>Food Added!</Dialog.Title>
          <Dialog.Content>
            {lastAddedFood && (
              <View>
                <Text style={styles.dialogFoodName}>{lastAddedFood.foodName}</Text>
                <Text style={styles.dialogNutrition}>
                  {calculateFoodNutrition(lastAddedFood).calories} cal • 
                  P: {calculateFoodNutrition(lastAddedFood).protein}g • 
                  C: {calculateFoodNutrition(lastAddedFood).carbs}g • 
                  F: {calculateFoodNutrition(lastAddedFood).fats}g
                </Text>
                <Divider style={{ marginVertical: 12 }} />
                <Text style={styles.dialogTotalLabel}>Current Meal Total:</Text>
                <Text style={styles.dialogTotalValue}>
                  {calculateTotalNutrition().calories} calories
                </Text>
              </View>
            )}
          </Dialog.Content>
          <Dialog.Actions style={styles.dialogActions}>
            <Button 
              mode="outlined" 
              onPress={() => {
                setShowFoodAddedDialog(false);
                // Focus search bar to add another food
              }}
              style={styles.dialogButton}
            >
              Add More
            </Button>
            <Button 
              mode="contained" 
              onPress={async () => {
                setShowFoodAddedDialog(false);
                await handleSaveMeal();
              }}
              style={styles.dialogButton}
            >
              Finish Logging
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  mealTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  mealTypeChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  mealTypeChipSelected: {
    backgroundColor: COLORS.primary,
  },
  mealTypeChipText: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  searchBar: {
    marginBottom: 12,
    backgroundColor: '#F5F7FA',
  },
  resultsContainer: {
    marginTop: 8,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontWeight: '600',
    color: '#1A1A2E',
  },
  resultBrand: {
    color: '#666',
    marginTop: 2,
  },
  resultNutrition: {
    color: '#999',
    marginTop: 4,
  },
  recentTitle: {
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: '#666',
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  scanButton: {
    marginTop: 16,
  },
  selectedFood: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  servingRow: {
    flexDirection: 'column',
    gap: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityLabel: {
    color: '#666',
    fontWeight: '600',
  },
  servingInput: {
    width: 60,
    height: 40,
    backgroundColor: '#FFFFFF',
  },
  unitText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 14,
  },
  calorieInfo: {
    flexDirection: 'column',
    gap: 4,
  },
  calorieText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 15,
  },
  macroText: {
    color: '#999',
    fontSize: 12,
  },
  servingText: {
    color: '#666',
  },
  divider: {
    marginVertical: 16,
  },
  totalsContainer: {
    marginTop: 8,
  },
  totalsTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1A1A2E',
  },
  totalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  totalChip: {
    backgroundColor: '#E8F4F8',
  },
  saveButton: {
    marginTop: 8,
    paddingVertical: 6,
  },
  // Dialog styles
  dialogFoodName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  dialogBrand: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  dialogServingInfo: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
  },
  dialogNutrition: {
    fontSize: 14,
    color: '#666',
  },
  dialogTotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  dialogTotalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  dialogActions: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  dialogButton: {
    marginHorizontal: 4,
  },
});
