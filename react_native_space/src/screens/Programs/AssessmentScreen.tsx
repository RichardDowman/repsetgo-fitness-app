import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, ActivityIndicator, HelperText } from 'react-native-paper';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import { COLORS } from '../../constants/colors';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiService } from '../../services/api';
import { AchievementToast } from '../../components/AchievementToast';

type AssessmentScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Assessment'>;
type AssessmentScreenRouteProp = RouteProp<RootStackParamList, 'Assessment'>;

type Props = {
  navigation: AssessmentScreenNavigationProp;
  route: AssessmentScreenRouteProp;
};

type LiftType = 'squat' | 'bench' | 'deadlift' | 'ohp';

interface MaxData {
  squat_max: string;
  bench_max: string;
  deadlift_max: string;
  ohp_max: string;
}

interface CalculatorData {
  weight: string;
  reps: string;
}

const AssessmentScreen: React.FC<Props> = ({ navigation, route }) => {
  const { programId, programName } = route.params || {};
  
  const [maxes, setMaxes] = useState<MaxData>({
    squat_max: '',
    bench_max: '',
    deadlift_max: '',
    ohp_max: '',
  });
  
  const [showCalculator, setShowCalculator] = useState<LiftType | null>(null);
  const [calculatorData, setCalculatorData] = useState<CalculatorData>({
    weight: '',
    reps: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Calculate 1RM using Epley formula: 1RM = weight × (1 + reps/30)
  const calculateOneRepMax = (weight: number, reps: number): number => {
    if (reps === 1) return weight;
    return Math.round(weight * (1 + reps / 30));
  };

  const openCalculator = (lift: LiftType) => {
    setShowCalculator(lift);
    setCalculatorData({ weight: '', reps: '' });
  };

  const applyCalculation = () => {
    const weight = parseFloat(calculatorData.weight);
    const reps = parseInt(calculatorData.reps);
    
    if (!weight || !reps || reps < 1 || reps > 15) {
      Alert.alert('Invalid Input', 'Please enter valid weight and reps (1-15 range works best)');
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
      
      console.log('🔥 Starting program with assessment:', { programId, assessmentData });
      
      // Call API to start program with assessment
      const result = await apiService.startProgramWithAssessment(programId, assessmentData);
      
      console.log('✅ Program started successfully:', result);
      
      // Navigate immediately to Programs tab
      navigation.navigate('App', {
        screen: 'Programs',
      } as any);
      
      // Show success toast on the Programs screen (brief delay to let screen mount)
      setTimeout(() => {
        setToastMessage('Program started! Check your first workout.');
        setToastVisible(true);
      }, 300);
    } catch (error) {
      console.error('❌ Error starting program:', error);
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
    const value = maxes[`${lift}_max`];
    
    return (
      <View style={styles.liftCard}>
        <View style={styles.liftHeader}>
          <Icon name={icon} size={32} color={COLORS.primary} />
          <Text style={styles.liftLabel}>{label}</Text>
        </View>
        
        <View style={styles.inputRow}>
          <TextInput
            style={styles.maxInput}
            value={value}
            onChangeText={(text) => setMaxes((prev) => ({ ...prev, [`${lift}_max`]: text }))}
            placeholder="Enter max"
            placeholderTextColor={COLORS.textLight}
            keyboardType="numeric"
          />
          <Text style={styles.unitText}>kg</Text>
        </View>
        
        <TouchableOpacity
          style={styles.calculatorButton}
          onPress={() => openCalculator(lift)}
        >
          <Icon name="calculator" size={20} color={COLORS.primary} />
          <Text style={styles.calculatorButtonText}>Use Calculator</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Strength Assessment</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.introCard}>
          <Icon name="information" size={32} color={COLORS.primary} />
          <Text style={styles.introTitle}>Personalise Your Program</Text>
          <Text style={styles.introText}>
            To create workouts tailored to your strength level, we need to know your 1-rep max for key lifts.
          </Text>
          <Text style={styles.introSubtext}>
            Don't know your max? No problem! Use the calculator to estimate it from a recent heavy set.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Your Maxes</Text>
        
        {renderLiftInput('Barbell Squat', 'squat', 'weight-lifter')}
        {renderLiftInput('Bench Press', 'bench', 'weight')}
        {renderLiftInput('Deadlift', 'deadlift', 'dumbbell')}
        {renderLiftInput('Overhead Press', 'ohp', 'arm-flex')}

        <Button
          mode="contained"
          onPress={handleStartProgram}
          style={styles.startButton}
          contentStyle={styles.startButtonContent}
          labelStyle={styles.startButtonLabel}
          loading={loading}
          disabled={loading}
        >
          Start Program
        </Button>
      </ScrollView>

      {/* Calculator Modal */}
      {showCalculator && (
        <View style={styles.calculatorOverlay}>
          <View style={styles.calculatorModal}>
            <Text style={styles.calculatorTitle}>
              Calculate 1RM - {showCalculator.charAt(0).toUpperCase() + showCalculator.slice(1)}
            </Text>
            
            <Text style={styles.calculatorInstructions}>
              Enter the weight and reps from your recent heavy set (best results with 3-10 reps)
            </Text>
            
            <View style={styles.calculatorInputRow}>
              <View style={styles.calculatorInputContainer}>
                <Text style={styles.calculatorInputLabel}>Weight (kg)</Text>
                <TextInput
                  style={styles.calculatorInput}
                  value={calculatorData.weight}
                  onChangeText={(text) => setCalculatorData((prev) => ({ ...prev, weight: text }))}
                  placeholder="e.g., 80"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="numeric"
                />
              </View>
              
              <View style={styles.calculatorInputContainer}>
                <Text style={styles.calculatorInputLabel}>Reps</Text>
                <TextInput
                  style={styles.calculatorInput}
                  value={calculatorData.reps}
                  onChangeText={(text) => setCalculatorData((prev) => ({ ...prev, reps: text }))}
                  placeholder="e.g., 5"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="numeric"
                />
              </View>
            </View>
            
            {calculatorData.weight && calculatorData.reps && (
              <View style={styles.calculatorResult}>
                <Text style={styles.calculatorResultLabel}>Estimated 1RM:</Text>
                <Text style={styles.calculatorResultValue}>
                  {calculateOneRepMax(parseFloat(calculatorData.weight), parseInt(calculatorData.reps))} kg
                </Text>
              </View>
            )}
            
            <View style={styles.calculatorButtons}>
              <Button
                mode="outlined"
                onPress={() => setShowCalculator(null)}
                style={styles.calculatorCancelButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={applyCalculation}
                style={styles.calculatorApplyButton}
              >
                Apply
              </Button>
            </View>
          </View>
        </View>
      )}

      {/* Success Toast */}
      <AchievementToast
        visible={toastVisible}
        message={toastMessage}
        onDismiss={() => setToastVisible(false)}
        duration={1500}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: COLORS.primary,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  introCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  introText: {
    fontSize: 15,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 22,
  },
  introSubtext: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  liftCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  liftHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  liftLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 12,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  maxInput: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    color: COLORS.text,
    fontSize: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    textAlign: 'center',
  },
  unitText: {
    fontSize: 16,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  calculatorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  calculatorButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  startButton: {
    marginTop: 24,
    marginBottom: 32,
    borderRadius: 12,
  },
  startButtonContent: {
    paddingVertical: 8,
  },
  startButtonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  calculatorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  calculatorModal: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 2,
    borderColor: COLORS.primary,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  calculatorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  calculatorInstructions: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 20,
  },
  calculatorInputRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  calculatorInputContainer: {
    flex: 1,
  },
  calculatorInputLabel: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
  calculatorInput: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    color: COLORS.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    textAlign: 'center',
  },
  calculatorResult: {
    backgroundColor: COLORS.primary + '20',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  calculatorResultLabel: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  calculatorResultValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
  },
  calculatorButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  calculatorCancelButton: {
    flex: 1,
  },
  calculatorApplyButton: {
    flex: 1,
  },
});

export default AssessmentScreen;