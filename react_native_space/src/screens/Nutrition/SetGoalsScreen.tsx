import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ToastAndroid,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  SegmentedButtons,
  ActivityIndicator,
  Snackbar,
} from 'react-native-paper';
import { GradientButton } from '../../components/common/GradientButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';

export default function SetGoalsScreen({ navigation }: any) {
  const route = useRoute();
  const tdeeData = (route.params as any)?.tdeeData;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [goalType, setGoalType] = useState('maintain');
  const [dailyCalories, setDailyCalories] = useState('');
  const [dailyProtein, setDailyProtein] = useState('');
  const [dailyCarbs, setDailyCarbs] = useState('');
  const [dailyFats, setDailyFats] = useState('');
  const [showToast, setShowToast] = useState(false);
  
  // Store TDEE presets for easy switching
  const [tdeePresets, setTdeePresets] = useState<any>(null);

  useEffect(() => {
    // Check if TDEE data is provided first
    if (tdeeData) {
      console.log('TDEE data received - skipping goal load:', tdeeData);
      setLoading(false);
      
      // Store all TDEE presets
      const presets = {
        cutting: {
          calories: tdeeData.cutting,
          protein: tdeeData.protein,
          carbs: Math.round((tdeeData.cutting * 0.4) / 4),
          fats: Math.round((tdeeData.cutting * 0.25) / 9),
        },
        maintain: {
          calories: tdeeData.maintenance,
          protein: tdeeData.protein,
          carbs: tdeeData.carbs,
          fats: tdeeData.fats,
        },
        bulking: {
          calories: tdeeData.bulking,
          protein: Math.round(tdeeData.protein * 1.1),
          carbs: Math.round((tdeeData.bulking * 0.45) / 4),
          fats: Math.round((tdeeData.bulking * 0.25) / 9),
        },
      };
      setTdeePresets(presets);
      
      // IMMEDIATELY populate with maintenance values
      setDailyCalories(tdeeData.maintenance.toString());
      setDailyProtein(tdeeData.protein.toString());
      setDailyCarbs(tdeeData.carbs.toString());
      setDailyFats(tdeeData.fats.toString());
      setGoalType('maintain');
      
      // Show toast notification
      if (Platform.OS === 'android') {
        ToastAndroid.show('TDEE values imported! Switch between Cutting/Maintain/Bulking.', ToastAndroid.LONG);
      } else {
        setShowToast(true);
      }
    } else {
      // Only load existing goals if no TDEE data provided
      loadExistingGoals();
    }
  }, [tdeeData]);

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
    
    // Use TDEE presets if available, otherwise use default values
    if (tdeePresets && tdeePresets[type]) {
      const preset = tdeePresets[type];
      setDailyCalories(preset.calories.toString());
      setDailyProtein(preset.protein.toString());
      setDailyCarbs(preset.carbs.toString());
      setDailyFats(preset.fats.toString());
      console.log(`Applied TDEE preset for ${type}:`, preset);
    } else {
      // Fallback to default example values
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
    }
  };

  const autoCalculateMacros = () => {
    const calories = parseInt(dailyCalories);
    if (isNaN(calories) || calories <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid calorie amount first');
      return;
    }

    // Calculate macros based on goal type and standard ratios
    let protein, carbs, fats;
    
    if (goalType === 'cutting') {
      // Cutting: High protein (35%), Moderate carbs (35%), Low fat (30%)
      protein = Math.round((calories * 0.35) / 4);  // 4 cal/g protein
      carbs = Math.round((calories * 0.35) / 4);    // 4 cal/g carbs
      fats = Math.round((calories * 0.30) / 9);     // 9 cal/g fat
    } else if (goalType === 'bulking') {
      // Bulking: High protein (25%), High carbs (50%), Moderate fat (25%)
      protein = Math.round((calories * 0.25) / 4);
      carbs = Math.round((calories * 0.50) / 4);
      fats = Math.round((calories * 0.25) / 9);
    } else {
      // Maintain: Balanced (30% protein, 40% carbs, 30% fat)
      protein = Math.round((calories * 0.30) / 4);
      carbs = Math.round((calories * 0.40) / 4);
      fats = Math.round((calories * 0.30) / 9);
    }

    setDailyProtein(protein.toString());
    setDailyCarbs(carbs.toString());
    setDailyFats(fats.toString());

    Toast.show({
      type: 'success',
      text1: 'Macros Calculated!',
      text2: `Based on your ${goalType} goal`,
      position: 'bottom',
      visibilityTime: 2000,
    });
  };

  const handleSave = async () => {
    console.log('handleSave called');
    console.log('Current values:', { dailyCalories, dailyProtein, dailyCarbs, dailyFats });
    
    // Validation
    if (!dailyCalories || !dailyProtein || !dailyCarbs || !dailyFats) {
      console.log('Validation failed: empty fields');
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const calories = parseInt(dailyCalories);
    const protein = parseInt(dailyProtein);
    const carbs = parseInt(dailyCarbs);
    const fats = parseInt(dailyFats);

    console.log('Parsed values:', { calories, protein, carbs, fats });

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
      console.log('Validation failed: invalid numbers');
      Alert.alert('Error', 'Please enter valid positive numbers');
      return;
    }

    // Check if macros add up reasonably to calories
    const macroCalories = protein * 4 + carbs * 4 + fats * 9;
    const difference = Math.abs(macroCalories - calories);
    
    console.log('Macro validation:', { macroCalories, calories, difference });
    
    if (difference > calories * 0.15) {
      console.log('Macro mismatch detected, showing alert');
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

    console.log('All validation passed, calling saveGoals');
    await saveGoals(calories, protein, carbs, fats);
  };

  const saveGoals = async (
    calories: number,
    protein: number,
    carbs: number,
    fats: number
  ) => {
    try {
      console.log('saveGoals called with:', { calories, protein, carbs, fats, goalType });
      setSaving(true);
      
      const payload = {
        dailyCalories: calories,
        dailyProtein: protein,
        dailyCarbs: carbs,
        dailyFats: fats,
        goalType,
      };
      
      console.log('API payload:', payload);
      const response = await apiService.setNutritionGoals(payload);
      console.log('API response:', response);
      
      // Show success toast
      Toast.show({
        type: 'success',
        text1: 'Goals Saved!',
        text2: `${calories} cal · ${protein}g protein · ${carbs}g carbs · ${fats}g fats`,
        position: 'bottom',
        visibilityTime: 3000,
      });
      
      // Navigate to Nutrition Dashboard
      setTimeout(() => {
        navigation.navigate('NutritionDashboard');
      }, 500);
    } catch (error: any) {
      console.error('Error saving goals:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      const errorMessage = error.response?.data?.message || 'Failed to save nutrition goals. Please try again.';
      Alert.alert('Error', errorMessage);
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

          {/* TDEE Calculator Tip - FIXED: Removed left shadow, cleaner design */}
          <Card style={styles.tipCard}>
            <Card.Content>
              <Text variant="bodyMedium" style={styles.tipText}>
                Tip: Use the{' '}
                <Text
                  style={styles.linkText}
                  onPress={() => navigation.navigate('TDEE')}
                >
                  TDEE Calculator
                </Text>
                {' '}to determine your daily calorie needs based on your activity level and goals.
              </Text>
            </Card.Content>
          </Card>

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
                  { value: 'cutting', label: 'Cutting', style: styles.segmentButton },
                  { value: 'maintain', label: 'Maintain', style: styles.segmentButton },
                  { value: 'bulking', label: 'Bulking', style: styles.segmentButton },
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
              <Button
                mode="outlined"
                onPress={autoCalculateMacros}
                style={styles.calculateButton}
                icon="calculator"
              >
                Auto-Calculate Macros
              </Button>
              <Text variant="bodySmall" style={styles.helperText}>
                We'll calculate your protein, carbs, and fats based on your goal type
              </Text>
            </Card.Content>
          </Card>

          {/* Macros Input */}
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.cardTitle}>
                Daily Macros (or customize below)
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

          {/* Save Button */}
          <GradientButton
            onPress={handleSave}
            title="Save Goals"
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
      
      {/* Toast/Snackbar for TDEE import confirmation */}
      <Snackbar
        visible={showToast}
        onDismiss={() => setShowToast(false)}
        duration={4000}
        action={{
          label: 'OK',
          onPress: () => setShowToast(false),
        }}
      >
        TDEE values imported! Adjust for your goal (Cutting/Bulking).
      </Snackbar>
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
  segmentButton: {
    flex: 1,
    minWidth: 90,
    maxWidth: 120,
    paddingHorizontal: 4,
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
  // FIXED: Removed left shadow, cleaner spacing
  tipCard: {
    marginTop: 16,
    marginBottom: 16,
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
  },
  tipText: {
    color: '#1976D2',
    lineHeight: 22,
  },
  saveButton: {
    marginTop: 8,
    paddingVertical: 6,
  },
  calculateButton: {
    marginTop: 12,
    borderColor: COLORS.primary,
  },
  helperText: {
    marginTop: 8,
    color: '#666',
    fontStyle: 'italic',
  },
});
