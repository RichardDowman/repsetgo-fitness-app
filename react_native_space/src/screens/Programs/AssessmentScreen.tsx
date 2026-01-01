import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import {
  Text,
  Button,
  Card,
  ActivityIndicator,
  Portal,
  Modal,
  IconButton,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { AchievementToast } from '../../components/AchievementToast';

type Props = NativeStackScreenProps<RootStackParamList, 'Assessment'>;

type LiftType = 'squat' | 'bench' | 'deadlift' | 'ohp';

interface CalculatorData {
  weight: string;
  reps: string;
}

export default function AssessmentScreen({ route, navigation }: Props) {
  const { programId } = route.params;
  
  const [maxes, setMaxes] = useState({
    squat_max: '',
    bench_max: '',
    deadlift_max: '',
    ohp_max: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [showCalculator, setShowCalculator] = useState<LiftType | null>(null);
  const [calculatorData, setCalculatorData] = useState<CalculatorData>({
    weight: '',
    reps: '',
  });
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const calculateOneRepMax = (weight: number, reps: number): number => {
    // Epley formula: 1RM = weight × (1 + reps/30)
    return Math.round(weight * (1 + reps / 30));
  };

  const handleCalculate = () => {
    const weight = parseFloat(calculatorData.weight);
    const reps = parseInt(calculatorData.reps);
    
    if (!weight || !reps || reps < 1 || reps > 20) {
      Alert.alert('Invalid Input', 'Please enter valid weight and reps (1-20)');
      return;
    }
    
    const oneRepMax = calculateOneRepMax(weight, reps);
    
    setMaxes((prev) => ({
      ...prev,
      [`${showCalculator}_max`]: oneRepMax.toString(),
    }));
    
    setShowCalculator(null);
    setCalculatorData({ weight: '', reps: '' });
  };

  const handleStartProgram = async () => {
    // Validate all fields
    if (!maxes.squat_max || !maxes.bench_max || !maxes.deadlift_max || !maxes.ohp_max) {
      Alert.alert('Missing Data', 'Please fill in all your maxes or use the calculator');
      return;
    }
    
    setLoading(true);
    
    try {
      const assessmentData = {
        squat_max: parseFloat(maxes.squat_max),
        bench_max: parseFloat(maxes.bench_max),
        deadlift_max: parseFloat(maxes.deadlift_max),
        ohp_max: parseFloat(maxes.ohp_max),
      };
      
      // Call API to start program with assessment
      const result = await apiService.startProgramWithAssessment(programId, assessmentData);
      
      console.log('✅ Program started successfully:', result);
      
      // Show success toast
      setToastMessage('Program started! Check your first workout.');
      setToastVisible(true);
      
      // Navigate back to Programs tab to see NEXT WORKOUT
      setTimeout(() => {
        navigation.navigate('MainTabs', {
          screen: 'Programs',
        });
      }, 1500);
    } catch (error) {
      console.error('Error starting program:', error);
      Alert.alert('Error', 'Failed to start program. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderLiftInput = (
    label: string,
    lift: LiftType,
    icon: string,
  ) => {
    const key = `${lift}_max`;
    return (
      <View style={styles.inputRow}>
        <View style={styles.inputHeader}>
          <IconButton icon={icon} size={24} iconColor={COLORS.primary} />
          <Text style={styles.inputLabel}>{label}</Text>
        </View>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter 1RM"
            keyboardType="numeric"
            value={maxes[key]}
            onChangeText={(text) => setMaxes({ ...maxes, [key]: text })}
          />
          <Text style={styles.unitText}>kg</Text>
          
          <TouchableOpacity
            style={styles.calcButton}
            onPress={() => setShowCalculator(lift)}
          >
            <IconButton icon="calculator" size={20} iconColor={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>Strength Assessment</Text>
            <Text style={styles.subtitle}>
              Enter your 1-rep max (1RM) for each lift. Don't know your max? Use the calculator!
            </Text>

            <View style={styles.liftsContainer}>
              {renderLiftInput('Barbell Squat', 'squat', 'dumbbell')}
              {renderLiftInput('Bench Press', 'bench', 'arm-flex')}
              {renderLiftInput('Deadlift', 'deadlift', 'weight-lifter')}
              {renderLiftInput('Overhead Press', 'ohp', 'human-handsup')}
            </View>

            <Button
              mode="contained"
              onPress={handleStartProgram}
              loading={loading}
              disabled={loading}
              style={styles.startButton}
              contentStyle={styles.startButtonContent}
              labelStyle={styles.startButtonLabel}
            >
              Start Program
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Calculator Modal */}
      <Portal>
        <Modal
          visible={showCalculator !== null}
          onDismiss={() => setShowCalculator(null)}
          contentContainerStyle={styles.modalContent}
        >
          <Text style={styles.modalTitle}>1RM Calculator</Text>
          <Text style={styles.modalSubtitle}>
            Enter the weight and reps from a recent heavy set
          </Text>

          <View style={styles.calculatorInputs}>
            <View style={styles.calcInputGroup}>
              <Text style={styles.calcLabel}>Weight (kg)</Text>
              <TextInput
                style={styles.calcInput}
                placeholder="e.g., 100"
                keyboardType="numeric"
                value={calculatorData.weight}
                onChangeText={(text) =>
                  setCalculatorData({ ...calculatorData, weight: text })
                }
              />
            </View>

            <View style={styles.calcInputGroup}>
              <Text style={styles.calcLabel}>Reps (1-20)</Text>
              <TextInput
                style={styles.calcInput}
                placeholder="e.g., 5"
                keyboardType="numeric"
                value={calculatorData.reps}
                onChangeText={(text) =>
                  setCalculatorData({ ...calculatorData, reps: text })
                }
              />
            </View>
          </View>

          <View style={styles.modalButtons}>
            <Button
              mode="outlined"
              onPress={() => setShowCalculator(null)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleCalculate}
              style={styles.modalButton}
            >
              Calculate
            </Button>
          </View>
        </Modal>
      </Portal>

      {/* Success Toast */}
      <AchievementToast
        visible={toastVisible}
        message={toastMessage}
        onDismiss={() => setToastVisible(false)}
        duration={1500}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  card: {
    margin: 16,
    backgroundColor: COLORS.surface,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 24,
    lineHeight: 20,
  },
  liftsContainer: {
    marginBottom: 24,
  },
  inputRow: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: COLORS.text,
  },
  unitText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  calcButton: {
    margin: 0,
    padding: 0,
  },
  startButton: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
  },
  startButtonContent: {
    height: 50,
  },
  startButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    padding: 24,
    margin: 20,
    borderRadius: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  calculatorInputs: {
    marginBottom: 24,
  },
  calcInputGroup: {
    marginBottom: 16,
  },
  calcLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  calcInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
});
