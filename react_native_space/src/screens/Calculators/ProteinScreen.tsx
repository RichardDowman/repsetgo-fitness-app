import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TextInput, Button, Text, Card, SegmentedButtons } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { COLORS } from '../../constants/colors';

export const ProteinScreen: React.FC = () => {
  const [weight, setWeight] = useState('');
  const [unit, setUnit] = useState<'kg' | 'lbs'>('kg');
  const [activityLevel, setActivityLevel] = useState('1.2');
  const [result, setResult] = useState<number | null>(null);

  const activityLevels = [
    { label: 'Sedentary (0.8 g/kg)', value: '0.8' },
    { label: 'Light Training (1.2 g/kg)', value: '1.2' },
    { label: 'Moderate Training (1.6 g/kg)', value: '1.6' },
    { label: 'High Intensity (2.0 g/kg)', value: '2.0' },
  ];

  const calculate = () => {
    const w = parseFloat(weight);
    const multiplier = parseFloat(activityLevel);

    if (w > 0) {
      // Convert to kg if needed
      const weightInKg = unit === 'lbs' ? w * 0.453592 : w;
      const proteinIntake = weightInKg * multiplier;
      setResult(Math.round(proteinIntake));
    } else {
      setResult(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Protein Calculator</Text>
          <Text style={styles.description}>
            Calculate your daily protein requirements
          </Text>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.label}>Weight Unit</Text>
              <SegmentedButtons
                value={unit}
                onValueChange={(value) => setUnit(value as 'kg' | 'lbs')}
                buttons={[
                  { value: 'kg', label: 'kg' },
                  { value: 'lbs', label: 'lbs' },
                ]}
                style={styles.segmented}
              />

              <TextInput
                label={`Weight (${unit})`}
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <Text style={styles.label}>Activity Level</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={activityLevel}
                  onValueChange={(value) => setActivityLevel(value)}
                  style={styles.picker}
                >
                  {activityLevels.map((level) => (
                    <Picker.Item key={level.value} label={level.label} value={level.value} />
                  ))}
                </Picker>
              </View>

              <Button
                mode="contained" textColor="white"
                onPress={calculate}
                style={styles.button}
                buttonColor={COLORS.accent} textColor="white"
              >
                Calculate
              </Button>

              {result !== null && (
                <View style={styles.resultContainer}>
                  <Text style={styles.resultLabel}>Daily Protein Requirement:</Text>
                  <Text style={styles.resultValue}>{result} grams/day</Text>
                </View>
              )}
            </Card.Content>
          </Card>

          <Card style={styles.infoCard}>
            <Card.Content>
              <Text style={styles.infoTitle}>Why Protein?</Text>
              <Text style={styles.infoText}>
                Protein is essential for muscle recovery and growth. The amount you need
                depends on your body weight and training intensity. Aim to spread your
                protein intake throughout the day for optimal results.
              </Text>
            </Card.Content>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  segmented: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  picker: {
    height: 50,
  },
  button: {
    marginTop: 8,
    paddingVertical: 6,
  },
  resultContainer: {
    marginTop: 24,
    padding: 20,
    backgroundColor: COLORS.success,
    borderRadius: 12,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 8,
  },
  resultValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  infoCard: {
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
});
