import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TextInput, Button, Text, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';

export const OneRepMaxScreen: React.FC = () => {
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [result, setResult] = useState<number | null>(null);

  const calculate = () => {
    const w = parseFloat(weight);
    const r = parseFloat(reps);

    if (w > 0 && r > 0) {
      // Epley formula: 1RM = weight * (1 + reps/30)
      const oneRepMax = w * (1 + r / 30);
      setResult(Math.round(oneRepMax));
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
          <Text style={styles.title}>1-Rep Max Calculator</Text>
          <Text style={styles.description}>
            Calculate your estimated one-rep maximum using the Epley formula
          </Text>

          <Card style={styles.card}>
            <Card.Content>
              <TextInput
                label="Weight Lifted (kg)"
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <TextInput
                label="Reps Performed"
                value={reps}
                onChangeText={setReps}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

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
                  <Text style={styles.resultLabel}>Your Estimated 1RM:</Text>
                  <Text style={styles.resultValue}>{result} kg</Text>
                </View>
              )}
            </Card.Content>
          </Card>

          <Card style={styles.infoCard}>
            <Card.Content>
              <Text style={styles.infoTitle}>How it works</Text>
              <Text style={styles.infoText}>
                The Epley formula estimates your one-rep maximum based on the weight
                you can lift for a given number of reps. This is useful for
                programming your training intensity.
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
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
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
