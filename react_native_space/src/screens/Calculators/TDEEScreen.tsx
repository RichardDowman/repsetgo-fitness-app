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

export const TDEEScreen: React.FC = () => {
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [activityLevel, setActivityLevel] = useState('1.2');
  const [result, setResult] = useState<{ bmr: number; tdee: number } | null>(null);

  const activityLevels = [
    { label: 'Sedentary (little or no exercise)', value: '1.2' },
    { label: 'Lightly Active (1-3 days/week)', value: '1.375' },
    { label: 'Moderately Active (3-5 days/week)', value: '1.55' },
    { label: 'Very Active (6-7 days/week)', value: '1.725' },
    { label: 'Super Active (very hard exercise)', value: '1.9' },
  ];

  const calculate = () => {
    const a = parseFloat(age);
    const w = parseFloat(weight);
    const h = parseFloat(height);
    const multiplier = parseFloat(activityLevel);

    if (a > 0 && w > 0 && h > 0) {
      // Mifflin-St Jeor Equation
      let bmr;
      if (gender === 'male') {
        bmr = 10 * w + 6.25 * h - 5 * a + 5;
      } else {
        bmr = 10 * w + 6.25 * h - 5 * a - 161;
      }

      const tdee = bmr * multiplier;
      setResult({ bmr: Math.round(bmr), tdee: Math.round(tdee) });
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
          <Text style={styles.title}>TDEE Calculator</Text>
          <Text style={styles.description}>
            Calculate your Total Daily Energy Expenditure
          </Text>

          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.label}>Gender</Text>
              <SegmentedButtons
                value={gender}
                onValueChange={(value) => setGender(value as 'male' | 'female')}
                buttons={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                ]}
                style={styles.segmented}
              />

              <TextInput
                label="Age (years)"
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <TextInput
                label="Weight (kg)"
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <TextInput
                label="Height (cm)"
                value={height}
                onChangeText={setHeight}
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

              {result && (
                <View style={styles.resultContainer}>
                  <View style={styles.resultRow}>
                    <Text style={styles.resultLabel}>BMR:</Text>
                    <Text style={styles.resultValue}>{result.bmr} cal/day</Text>
                  </View>
                  <View style={styles.resultRow}>
                    <Text style={styles.resultLabel}>TDEE:</Text>
                    <Text style={styles.resultValue}>{result.tdee} cal/day</Text>
                  </View>
                </View>
              )}
            </Card.Content>
          </Card>

          <Card style={styles.infoCard}>
            <Card.Content>
              <Text style={styles.infoTitle}>What is TDEE?</Text>
              <Text style={styles.infoText}>
                TDEE is the total number of calories you burn in a day. It's calculated
                using your Basal Metabolic Rate (BMR) and activity level. Use this to plan
                your nutrition goals.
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
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: '600',
  },
  resultValue: {
    fontSize: 24,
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
