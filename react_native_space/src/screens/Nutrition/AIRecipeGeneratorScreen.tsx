import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  Chip,
  Surface,
  IconButton,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AIRecipeGeneratorScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [selectedMealType, setSelectedMealType] = useState<string | null>(null);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);

  const mealTypes = [
    { value: 'breakfast', label: 'Breakfast', emoji: '🥞', color: '#FFB74D' },
    { value: 'lunch', label: 'Lunch', emoji: '🥗', color: '#66BB6A' },
    { value: 'dinner', label: 'Dinner', emoji: '🍽️', color: '#EF5350' },
    { value: 'snack', label: 'Snack', emoji: '🍎', color: '#42A5F5' },
  ];

  const dietaryOptions = [
    'Vegetarian',
    'Vegan',
    'Gluten-Free',
    'Dairy-Free',
    'High-Protein',
    'Low-Carb',
    'Keto',
    'Paleo',
  ];

  const togglePreference = (pref: string) => {
    if (selectedPreferences.includes(pref)) {
      setSelectedPreferences(selectedPreferences.filter((p) => p !== pref));
    } else {
      setSelectedPreferences([...selectedPreferences, pref]);
    }
  };

  const handleGenerate = () => {
    if (!selectedMealType) return;
    
    navigation.navigate('AIMealSuggestions' as never, {
      mealType: selectedMealType,
      dietaryPreferences: selectedPreferences,
    } as never);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Recipe Generator</Text>
          <Text style={styles.subtitle}>
            Choose your meal type and preferences to get personalized recipe suggestions
          </Text>
        </View>

        {/* Step 1: Meal Type Selection */}
        <Surface style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNumber}>1</Text>
            </View>
            <Text style={styles.sectionTitle}>Select Meal Type</Text>
          </View>

          <View style={styles.mealTypeGrid}>
            {mealTypes.map((meal) => (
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

        {/* Step 2: Dietary Preferences */}
        <Surface style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNumber}>2</Text>
            </View>
            <Text style={styles.sectionTitle}>Choose Dietary Preferences (Optional)</Text>
          </View>

          <Text style={styles.helperText}>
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
                selectedColor={COLORS.primary}
              >
                {option}
              </Chip>
            ))}
          </View>

          {selectedPreferences.length > 0 && (
            <View style={styles.selectedInfo}>
              <Text style={styles.selectedInfoText}>
                {selectedPreferences.length} preference{selectedPreferences.length > 1 ? 's' : ''} selected
              </Text>
            </View>
          )}
        </Surface>

        {/* Generate Button */}
        <Button
          mode="contained"
          onPress={handleGenerate}
          disabled={!selectedMealType}
          style={styles.generateButton}
          buttonColor={COLORS.primary}
          textColor="white"
          icon="auto-fix"
          contentStyle={styles.generateButtonContent}
        >
          Generate AI Meal Suggestions
        </Button>

        {!selectedMealType && (
          <Text style={styles.helperTextCenter}>
            Please select a meal type to continue
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  section: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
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
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumber: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  mealTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  mealTypeCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
    position: 'relative',
  },
  mealTypeCardSelected: {
    backgroundColor: '#F0F9FF',
    borderWidth: 2,
  },
  mealTypeEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  mealTypeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  checkIcon: {
    position: 'absolute',
    top: 4,
    right: 4,
    margin: 0,
  },
  helperText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  helperTextCenter: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 8,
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
  selectedInfo: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
  },
  selectedInfoText: {
    fontSize: 14,
    color: '#2E7D32',
    fontWeight: '500',
  },
  generateButton: {
    marginTop: 8,
    marginBottom: 16,
  },
  generateButtonContent: {
    paddingVertical: 8,
  },
});

export default AIRecipeGeneratorScreen;
