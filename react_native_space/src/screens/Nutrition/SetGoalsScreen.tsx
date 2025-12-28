import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  SegmentedButtons,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';

export default function SetGoalsScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [goalType, setGoalType] = useState('maintain');
  const [dailyCalories, setDailyCalories] = useState('');
  const [dailyProtein, setDailyProtein] = useState('');
  const [dailyCarbs, setDailyCarbs] = useState('');
  const [dailyFats, setDailyFats] = useState('');

  useEffect(() => {
    loadExistingGoals();
  }, []);

  const loadExistingGoals = async () => {
    try {
      const goals = await apiService.getNutritionGoals();
      setDailyCalories(goals.dailyCalories.toString());
      setDailyProtein(goals.dailyProtein.toString());
      setDailyCarbs(goals.dailyCarbs.toString());
      setDailyFats(goals.dailyFats.toString());
      setGoalType(goals.goalType || 'maintain');
    } catch (error: any) {
      // No goals set yet, that's okay
      if (error.response?.status !== 404) {
        console.error('Error loading goals:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePreset = (type: string) => {
    setGoalType(type);
    
    // Calculate from TDEE if user has set it
    // For now, just provide example values
    if (type === 'cutting') {
      setDailyCalories('1800');
      setDailyProtein('150');
      setDailyCarbs('150');
      setDailyFats('60');
    } else if (type === 'bulking') {
      setDailyCalories('2800');
      setDailyProtein('180');
      setDailyCarbs('350');
      setDailyFats('80');
    } else {
      setDailyCalories('2200');
      setDailyProtein('165');
      setDailyCarbs('240');
      setDailyFats('70');
    }
  };

  const handleSave = async () => {
    // Validation
    if (!dailyCalories || !dailyProtein || !dailyCarbs || !dailyFats) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const calories = parseInt(dailyCalories);
    const protein = parseInt(dailyProtein);
    const carbs = parseInt(dailyCarbs);
    const fats = parseInt(dailyFats);

    if (
      isNaN(calories) ||
      isNaN(protein) ||
      isNaN(carbs) ||
      isNaN(fats) ||
      calories <= 0 ||
      protein <= 0 ||
      carbs <= 0 ||
      fats <= 0
    ) {
      Alert.alert('Error', 'Please enter valid positive numbers');
      return;
    }

    // Check if macros add up reasonably to calories
    const macroCalories = protein * 4 + carbs * 4 + fats * 9;
    const difference = Math.abs(macroCalories - calories);
    
    if (difference > calories * 0.15) {
      Alert.alert(
        'Macro Mismatch',
        `Your macros (${Math.round(macroCalories)} cal) don't match your calorie goal (${calories} cal). Continue anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            onPress: () => saveGoals(calories, protein, carbs, fats),
          },
        ]
      );
      return;
    }

    await saveGoals(calories, protein, carbs, fats);
  };

  const saveGoals = async (
    calories: number,
    protein: number,
    carbs: number,
    fats: number
  ) => {
    try {
      setSaving(true);
      await apiService.setNutritionGoals({
        dailyCalories: calories,
        dailyProtein: protein,
        dailyCarbs: carbs,
        dailyFats: fats,
        goalType,
      });
      Alert.alert('Success', 'Nutrition goals saved successfully!', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save nutrition goals');
      console.error('Error saving goals:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text variant="headlineMedium" style={styles.title}>
            Set Your Nutrition Goals
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Set your daily calorie and macro targets based on your fitness goals.
          </Text>

          {/* Goal Type Selector */}
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>
                Goal Type
              </Text>
              <SegmentedButtons
                value={goalType}
                onValueChange={(value) => handlePreset(value)}
                buttons={[
                  { value: 'cutting', label: 'Cutting' },
                  { value: 'maintain', label: 'Maintain' },
                  { value: 'bulking', label: 'Bulking' },
                ]}
                style={styles.segmentedButtons}
              />
            </Card.Content>
          </Card>

          {/* Calorie Input */}
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>
                Daily Calories
              </Text>
              <TextInput
                mode="outlined"
                label="Calories per day"
                value={dailyCalories}
                onChangeText={setDailyCalories}
                keyboardType="numeric"
                right={<TextInput.Affix text="cal" />}
                style={styles.input}
              />
            </Card.Content>
          </Card>

          {/* Macros Input */}
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>
                Daily Macros
              </Text>
              <TextInput
                mode="outlined"
                label="Protein"
                value={dailyProtein}
                onChangeText={setDailyProtein}
                keyboardType="numeric"
                right={<TextInput.Affix text="g" />}
                style={styles.input}
              />
              <TextInput
                mode="outlined"
                label="Carbohydrates"
                value={dailyCarbs}
                onChangeText={setDailyCarbs}
                keyboardType="numeric"
                right={<TextInput.Affix text="g" />}
                style={styles.input}
              />
              <TextInput
                mode="outlined"
                label="Fats"
                value={dailyFats}
                onChangeText={setDailyFats}
                keyboardType="numeric"
                right={<TextInput.Affix text="g" />}
                style={styles.input}
              />
              {dailyProtein && dailyCarbs && dailyFats && (
                <Text variant="bodySmall" style={styles.macroCalories}>
                  Macros total: ~
                  {Math.round(
                    parseInt(dailyProtein || '0') * 4 +
                      parseInt(dailyCarbs || '0') * 4 +
                      parseInt(dailyFats || '0') * 9
                  )}{' '}
                  calories
                </Text>
              )}
            </Card.Content>
          </Card>

          {/* Info Card */}
          <Card style={styles.infoCard}>
            <Card.Content>
              <Text variant="bodySmall" style={styles.infoText}>
                Tip: Use the{' '}
                <Text
                  style={styles.linkText}
                  onPress={() => navigation.navigate('Calculators', { screen: 'TDEECalculator' })}
                >
                  TDEE Calculator
                </Text>
                {' '}to determine your daily calorie needs based on your activity level and goals.
              </Text>
            </Card.Content>
          </Card>

          {/* Save Button */}
          <Button
            mode="contained"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
          >
            Save Goals
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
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
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1A1A2E',
  },
  subtitle: {
    color: '#666',
    marginBottom: 24,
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
  segmentedButtons: {
    marginTop: 8,
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  macroCalories: {
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  infoCard: {
    marginBottom: 16,
    backgroundColor: '#E8F4F8',
    borderRadius: 12,
  },
  infoText: {
    color: '#2C5F6F',
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  saveButton: {
    marginTop: 8,
    paddingVertical: 6,
  },
});
