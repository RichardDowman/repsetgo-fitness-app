import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { Text, Chip, Surface, Button, ActivityIndicator } from 'react-native-paper';
import { FOOD_ITEMS, FOOD_CATEGORIES, FoodItem } from '../../constants/foodPreferences';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

interface FoodPreferencesSelectorProps {
  onPreferencesChange?: (preferred: string[], disliked: string[]) => void;
  autoSave?: boolean;
}

export const FoodPreferencesSelector: React.FC<FoodPreferencesSelectorProps> = ({
  onPreferencesChange,
  autoSave = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('protein');
  const [foodPreferences, setFoodPreferences] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      const response = await apiService.getFoodPreferences();
      const prefsMap = new Map<string, number>();
      
      response.preferences.forEach((pref: any) => {
        prefsMap.set(pref.foodItem, pref.preference);
      });
      
      setFoodPreferences(prefsMap);
    } catch (error) {
      console.log('No existing preferences or error loading:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFoodPreference = async (foodName: string) => {
    const current = foodPreferences.get(foodName) || 0;
    let next = 0;
    
    // Cycle: neutral (0) -> preferred (1) -> disliked (-1) -> neutral (0)
    if (current === 0) {
      next = 1; // Prefer
    } else if (current === 1) {
      next = -1; // Dislike
    } else {
      next = 0; // Neutral
    }
    
    const newPrefs = new Map(foodPreferences);
    newPrefs.set(foodName, next);
    setFoodPreferences(newPrefs);

    // Notify parent component
    if (onPreferencesChange) {
      const preferred = Array.from(newPrefs.entries())
        .filter(([_, pref]) => pref === 1)
        .map(([food]) => food);
      const disliked = Array.from(newPrefs.entries())
        .filter(([_, pref]) => pref === -1)
        .map(([food]) => food);
      onPreferencesChange(preferred, disliked);
    }

    // Auto-save if enabled
    if (autoSave) {
      await savePreferences(newPrefs);
    }
  };

  const savePreferences = async (prefs?: Map<string, number>) => {
    const prefsToSave = prefs || foodPreferences;
    
    try {
      setSaving(true);
      const preferences = Array.from(prefsToSave.entries())
        .filter(([_, pref]) => pref !== 0) // Only save non-neutral
        .map(([food, pref]) => {
          const foodItem = FOOD_ITEMS.find(f => f.name === food);
          return {
            foodItem: food,
            category: foodItem?.category || 'other',
            preference: pref,
          };
        });

      await apiService.setFoodPreferences({ preferences });
    } catch (error) {
      console.error('Error saving preferences:', error);
    } finally {
      setSaving(false);
    }
  };

  const renderFoodIcon = (foodName: string) => {
    const pref = foodPreferences.get(foodName) || 0;
    
    if (pref === 1) {
      return <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />;
    } else if (pref === -1) {
      return <Ionicons name="close-circle" size={20} color={COLORS.error} />;
    }
    return null;
  };

  const getFoodStyle = (foodName: string) => {
    const pref = foodPreferences.get(foodName) || 0;
    
    if (pref === 1) {
      return { ...styles.foodChip, backgroundColor: '#e8f5e9', borderColor: COLORS.success, borderWidth: 2 };
    } else if (pref === -1) {
      return { ...styles.foodChip, backgroundColor: '#ffebee', borderColor: COLORS.error, borderWidth: 2 };
    }
    return styles.foodChip;
  };

  const filteredFoods = FOOD_ITEMS.filter(f => f.category === selectedCategory);

  const getPreferenceStats = () => {
    let preferred = 0;
    let disliked = 0;
    foodPreferences.forEach(pref => {
      if (pref === 1) preferred++;
      if (pref === -1) disliked++;
    });
    return { preferred, disliked };
  };

  const stats = getPreferenceStats();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading your preferences...</Text>
      </View>
    );
  }

  return (
    <Surface style={styles.container} elevation={2}>
      <View style={styles.header}>
        <Text style={styles.title}>Food Preferences</Text>
        <Text style={styles.subtitle}>
          Tap once for ✓ (preferred), twice for ✗ (avoid), three times to reset
        </Text>
        {stats.preferred + stats.disliked > 0 && (
          <View style={styles.statsRow}>
            <Chip icon="check" style={styles.statChip} textStyle={styles.statText}>
              {stats.preferred} preferred
            </Chip>
            <Chip icon="close" style={styles.statChip} textStyle={styles.statText}>
              {stats.disliked} to avoid
            </Chip>
          </View>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
        {FOOD_CATEGORIES.map((cat) => (
          <Chip
            key={cat.id}
            selected={selectedCategory === cat.id}
            onPress={() => setSelectedCategory(cat.id)}
            style={styles.categoryChip}
            mode={selectedCategory === cat.id ? 'flat' : 'outlined'}
          >
            {cat.emoji} {cat.label}
          </Chip>
        ))}
      </ScrollView>

      <View style={styles.foodsContainer}>
        {filteredFoods.map((food) => (
          <TouchableOpacity
            key={food.name}
            onPress={() => toggleFoodPreference(food.name)}
            style={getFoodStyle(food.name)}
            activeOpacity={0.7}
          >
            <Text style={styles.foodEmoji}>{food.emoji}</Text>
            <Text style={styles.foodName} numberOfLines={1}>
              {food.name}
            </Text>
            {renderFoodIcon(food.name)}
          </TouchableOpacity>
        ))}
      </View>

      {!autoSave && (
        <Button
          mode="contained"
          onPress={() => savePreferences()}
          style={styles.saveButton}
          loading={saving}
          disabled={saving}
          buttonColor={COLORS.primary}
        >
          Save Preferences
        </Button>
      )}

      {autoSave && saving && (
        <View style={styles.savingIndicator}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.savingText}>Saving...</Text>
        </View>
      )}
    </Surface>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  statChip: {
    height: 28,
  },
  statText: {
    fontSize: 11,
  },
  categoriesScroll: {
    marginBottom: 16,
  },
  categoryChip: {
    marginRight: 8,
  },
  foodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  foodChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minWidth: Platform.OS === 'web' ? 140 : 110,
  },
  foodEmoji: {
    fontSize: 16,
  },
  foodName: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  saveButton: {
    marginTop: 8,
  },
  savingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 8,
  },
  savingText: {
    fontSize: 12,
    color: '#666',
  },
});
