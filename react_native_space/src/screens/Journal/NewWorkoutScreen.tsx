import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput as RNTextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, TextInput, Button, IconButton, Card, Chip, Icon } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';
import { PlusIcon } from '../../components/TabIcons';
import { ExercisePicker } from '../../components/ExercisePicker';
import { filterExercisesByWorkoutName, ExerciseData } from '../../data/exercises';
import { GoalCelebrationModal } from '../../components/GoalCelebrationModal';
import { RestTimerBar } from '../../components/RestTimerBar';
import { ExerciseModifierModal } from '../../components/ExerciseModifierModal';
import { ExerciseNotesModal } from '../../components/ExerciseNotesModal';

type NewWorkoutScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'NewWorkout'>;

type SetType = 'standard' | 'superset' | 'dropset';

interface Set {
  weight: string;
  reps: string;
  notes: string;
  setType?: SetType;
}

interface Exercise {
  name: string;
  sets: Set[];
  exerciseType?: 'standard' | 'dropset' | 'superset';
  dropsetCount?: number;
  supersetPairWith?: string;
  supersetSetCount?: number;
}

type Props = NativeStackNavigationProp<RootStackParamList, 'NewWorkout'> & {
  route: { params?: { template?: any; repsetgoWorkout?: any } };
};

// Helper function to abbreviate exercise names
const abbreviateExerciseName = (name: string): string => {
  // Common abbreviations
  const abbreviations: { [key: string]: string } = {
    'barbell': 'BB',
    'dumbbell': 'DB',
    'cable': 'Cable',
    'machine': 'Mach',
    'bodyweight': 'BW',
    'bench press': 'Bench',
    'incline': 'Incl',
    'decline': 'Decl',
    'overhead': 'OH',
    'lateral': 'Lat',
    'bicep': 'Bi',
    'tricep': 'Tri',
    'squat': 'Squat',
    'deadlift': 'DL',
    'press': 'Press',
    'curl': 'Curl',
    'extension': 'Ext',
    'raise': 'Raise',
    'pulldown': 'PD',
    'pullup': 'Pullup',
    'row': 'Row',
  };

  let abbreviated = name.toLowerCase();
  
  // Apply common abbreviations
  for (const [full, abbr] of Object.entries(abbreviations)) {
    abbreviated = abbreviated.replace(new RegExp(full, 'gi'), abbr);
  }
  
  // Capitalize first letter of each word
  abbreviated = abbreviated
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  
  // If still too long, truncate
  if (abbreviated.length > 15) {
    abbreviated = abbreviated.substring(0, 12) + '...';
  }
  
  return abbreviated;
};

export const NewWorkoutScreen: React.FC<any> = ({ route }) => {
  const navigation = useNavigation<NewWorkoutScreenNavigationProp>();
  const { template, repsetgoWorkout } = route?.params || {};
  
  const [workoutName, setWorkoutName] = useState('');
  const [bodyWeight, setBodyWeight] = useState('');
  const [duration, setDuration] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [suggestedExercises, setSuggestedExercises] = useState<ExerciseData[]>([]);
  const [showGoalCelebration, setShowGoalCelebration] = useState(false);
  const [completedGoal, setCompletedGoal] = useState<any>(null);
  const [restTimerVisible, setRestTimerVisible] = useState(false);
  const [restTimerDuration, setRestTimerDuration] = useState(90);
  const [modifierModalVisible, setModifierModalVisible] = useState(false);
  const [notesModalVisible, setNotesModalVisible] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState<number | null>(null);

  // Update suggested exercises when workout name changes
  useEffect(() => {
    if (workoutName.trim()) {
      const filtered = filterExercisesByWorkoutName(workoutName);
      setSuggestedExercises(filtered);
      console.log(`Found ${filtered.length} suggested exercises for "${workoutName}"`);
    } else {
      setSuggestedExercises([]);
    }
  }, [workoutName]);

  // Load template or RepSetGo workout
  useEffect(() => {
    console.log('[NewWorkoutScreen] useEffect triggered');
    console.log('[NewWorkoutScreen] template:', JSON.stringify(template, null, 2));
    console.log('[NewWorkoutScreen] repsetgoWorkout:', JSON.stringify(repsetgoWorkout, null, 2));
    
    // CRITICAL FIX: Unwrap structured object if present
    // HomeScreen passes { type: 'template', data: {...} } but we need just the data
    let actualTemplate = template;
    let actualRepSetGo = repsetgoWorkout;
    
    if (template && template.type === 'template' && template.data) {
      console.log('[NewWorkoutScreen] Unwrapping structured template object');
      actualTemplate = template.data;
    } else if (template && template.type === 'repsetgo' && template.data) {
      console.log('[NewWorkoutScreen] Template has repsetgo type, moving to repsetgo');
      actualRepSetGo = template.data;
      actualTemplate = null;
    }
    
    if (actualTemplate) {
      console.log('[NewWorkoutScreen] Loading template:', actualTemplate.name);
      console.log('[NewWorkoutScreen] Template exercises:', actualTemplate.exercises);
      setWorkoutName(actualTemplate.name || '');
      setDuration(actualTemplate.duration_min?.toString() || '');
      
      if (!actualTemplate.exercises || actualTemplate.exercises.length === 0) {
        console.error('[NewWorkoutScreen] Template has no exercises!');
        setExercises([]);
        return;
      }
      
      // FIXED: Handle both formats - template from backend might have 'sets' as a number or array
      const templateExercises = (actualTemplate.exercises || []).map((ex: any, idx: number) => {
        console.log(`[NewWorkoutScreen] Processing template exercise ${idx}:`, ex);
        const numSets = typeof ex.sets === 'number' ? ex.sets : (Array.isArray(ex.sets) ? ex.sets.length : 3);
        return {
          name: ex.exerciseName || ex.name,
          sets: Array(numSets).fill(null).map(() => ({ weight: '', reps: '', notes: '' })),
        };
      });
      console.log('[NewWorkoutScreen] Loaded template exercises:', templateExercises);
      setExercises(templateExercises);
    } else if (actualRepSetGo) {
      console.log('[NewWorkoutScreen] Loading RepSetGo workout:', actualRepSetGo.name);
      console.log('[NewWorkoutScreen] RepSetGo exercises:', actualRepSetGo.exercises);
      setWorkoutName(actualRepSetGo.name || '');
      setDuration(actualRepSetGo.duration_min?.toString() || '');
      
      if (!actualRepSetGo.exercises || actualRepSetGo.exercises.length === 0) {
        console.error('[NewWorkoutScreen] RepSetGo workout has no exercises!');
        setExercises([]);
        return;
      }
      
      const workoutExercises = (actualRepSetGo.exercises || []).map((ex: any, idx: number) => {
        console.log(`[NewWorkoutScreen] Processing RepSetGo exercise ${idx}:`, ex);
        const numSets = typeof ex.sets === 'number' ? ex.sets : (Array.isArray(ex.sets) ? ex.sets.length : 3);
        return {
          name: ex.exerciseName || ex.name,
          sets: Array(numSets).fill(null).map(() => ({ weight: '', reps: '', notes: '' })),
        };
      });
      console.log('[NewWorkoutScreen] Loaded RepSetGo exercises:', workoutExercises);
      setExercises(workoutExercises);
    } else {
      console.log('[NewWorkoutScreen] No template or RepSetGo workout provided - blank workout');
    }
  }, [template, repsetgoWorkout]);

  const addExercise = () => {
    setExercises([
      ...exercises,
      {
        name: '',
        sets: [{ weight: '', reps: '', notes: '', setType: 'standard' }],
      },
    ]);
  };

  const removeExercise = (exerciseIndex: number) => {
    const updated = exercises.filter((_, i) => i !== exerciseIndex);
    setExercises(updated);
  };

  const updateExerciseName = (index: number, name: string) => {
    const updated = [...exercises];
    updated[index].name = name;
    setExercises(updated);
  };

  const addSet = (exerciseIndex: number) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets.push({ weight: '', reps: '', notes: '', setType: 'standard' });
    setExercises(updated);
  };

  const removeSet = (exerciseIndex: number, setIndex: number) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets = updated[exerciseIndex].sets.filter((_, i) => i !== setIndex);
    setExercises(updated);
  };

  const updateSet = (
    exerciseIndex: number,
    setIndex: number,
    field: 'weight' | 'reps' | 'notes',
    value: string
  ) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets[setIndex][field] = value;
    setExercises(updated);
  };

  const handleApplyModifier = (modifierType: 'dropset' | 'superset', config: any) => {
    if (currentExerciseIndex === null) return;

    const updated = [...exercises];
    const exercise = updated[currentExerciseIndex];

    if (modifierType === 'dropset') {
      // Create multiple sets for dropset
      const count = config.count || 3;
      exercise.exerciseType = 'dropset';
      exercise.dropsetCount = count;
      
      // Replace with dropset sets (remove existing and create new ones)
      exercise.sets = Array.from({ length: count }, (_, i) => ({
        weight: '',
        reps: '',
        notes: '',
        setType: 'dropset',
      }));
    } else if (modifierType === 'superset') {
      // Mark as superset and store pair
      exercise.exerciseType = 'superset';
      exercise.supersetPairWith = config.pairWith;
      exercise.supersetSetCount = exercise.sets.length; // Initialize with current set count
      
      // Add a new exercise for the superset pair
      const pairExercise: Exercise = {
        name: config.pairWith,
        sets: [{ weight: '', reps: '', notes: '', setType: 'superset' }],
        exerciseType: 'superset',
        supersetPairWith: exercise.name,
        supersetSetCount: 1, // Start with 1 set
      };
      updated.splice(currentExerciseIndex + 1, 0, pairExercise);
    }

    setExercises(updated);
    setModifierModalVisible(false);
    setCurrentExerciseIndex(null);
  };

  const handleSaveExerciseNotes = (notes: string) => {
    if (currentExerciseIndex === null) return;

    const updated = [...exercises];
    // Store notes at exercise level or in first set
    if (updated[currentExerciseIndex].sets.length > 0) {
      updated[currentExerciseIndex].sets[0].notes = notes;
    }
    setExercises(updated);
  };

  const handleSave = async () => {
    console.log('Save button pressed');
    console.log('Workout name:', workoutName);
    console.log('Exercises:', exercises.length);
    
    if (!workoutName.trim()) {
      console.log('Validation failed: No workout name');
      Alert.alert('Error', 'Please enter a workout name');
      return;
    }

    if (exercises.length === 0) {
      console.log('Validation failed: No exercises');
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    // Validate exercises
    for (let i = 0; i < exercises.length; i++) {
      if (!exercises[i].name.trim()) {
        console.log(`Validation failed: Exercise ${i + 1} has no name`);
        Alert.alert('Error', `Please enter a name for exercise ${i + 1}`);
        return;
      }
      if (exercises[i].sets.length === 0) {
        console.log(`Validation failed: ${exercises[i].name} has no sets`);
        Alert.alert('Error', `Please add at least one set for ${exercises[i].name}`);
        return;
      }
    }

    console.log('Validation passed, preparing workout data...');
    setSaving(true);
    
    try {
      const workoutData = {
        workoutName: workoutName,
        date: new Date().toISOString(),
        bodyWeight: bodyWeight ? parseFloat(bodyWeight) : 0,
        duration: duration ? parseInt(duration) : 0,
        notes: '',
        exercises: exercises.map((exercise) => ({
          exerciseName: exercise.name,
          sets: exercise.sets.map((set) => ({
            weight: set.weight ? parseFloat(set.weight) : 0,
            reps: set.reps ? parseInt(set.reps) : 0,
            setType: set.setType || 'standard',
            notes: set.notes || '',
          })),
        })),
      };

      console.log('Sending workout data:', JSON.stringify(workoutData, null, 2));
      
      const result = await apiService.createWorkout(workoutData);
      console.log('Workout saved successfully:', result);
      
      // Auto-update goal progress after workout
      try {
        await apiService.updateGoalProgress();
        console.log('✅ Goals auto-updated after workout');
      } catch (error) {
        console.log('⚠️ Failed to auto-update goals (non-critical)');
      }
      
      // Check if any goals were completed
      if (result.completedGoals && result.completedGoals.length > 0) {
        console.log('🎉 Goals completed:', result.completedGoals);
        const firstCompletedGoal = result.completedGoals[0];
        setCompletedGoal(firstCompletedGoal);
        setShowGoalCelebration(true);
      } else {
        // No goals completed - show normal toast and navigate
        Toast.show({
          type: 'success',
          text1: 'Workout Saved!',
          text2: 'Your workout has been logged successfully',
          position: 'top',
          visibilityTime: 3000,
        });
        navigation.navigate('App', { screen: 'Journal' });
      }
    } catch (error: any) {
      console.error('Error saving workout:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      const errorMessage = error.response?.data?.message 
        || error.message 
        || 'Failed to save workout. Please try again.';
      
      Alert.alert('Error', errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAsTemplate = async () => {
    console.log('handleSaveAsTemplate called');
    console.log('Workout name:', workoutName);
    console.log('Exercises count:', exercises.length);
    
    if (!workoutName.trim()) {
      console.log('Validation failed: no workout name');
      Alert.alert('Error', 'Please enter a workout name');
      return;
    }

    if (exercises.length === 0) {
      console.log('Validation failed: no exercises');
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    try {
      const templateData = {
        name: workoutName,
        description: `Template for ${workoutName}`,
        exercises: exercises.map((exercise) => ({
          exerciseName: exercise.name,
          sets: exercise.sets.length,
        })),
      };

      console.log('Template data:', JSON.stringify(templateData, null, 2));
      const response = await apiService.createTemplate(templateData);
      console.log('Template created successfully:', response);
      
      // FIXED: Show Toast for better feedback
      Toast.show({
        type: 'success',
        text1: 'Template Saved!',
        text2: `"${workoutName}" has been saved as a template`,
        position: 'top',
        visibilityTime: 3000,
      });
      
      if (Platform.OS === 'web') {
        Alert.alert('Success', 'Workout saved as template!');
      }
    } catch (error: any) {
      console.error('Error saving template:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', error.response?.data?.message || 'Failed to save template');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Rest Timer Bar - Docked at top */}
      <RestTimerBar
        visible={restTimerVisible}
        defaultSeconds={restTimerDuration}
        onDismiss={() => setRestTimerVisible(false)}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          style={[
            styles.scrollView,
            restTimerVisible && { paddingTop: 130 } // Push content down when timer is visible (70 + 60 for controls)
          ]} 
          keyboardShouldPersistTaps="handled"
        >
          {/* Workout Info */}
          <View style={styles.section}>
            <TextInput
              label="Workout Name"
              value={workoutName}
              onChangeText={setWorkoutName}
              mode="outlined"
              style={styles.input}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
              placeholder="e.g., Chest Day, Pull Day"
            />
            
            <View style={styles.row}>
              <TextInput
                label="Body Weight (kg)"
                value={bodyWeight}
                onChangeText={setBodyWeight}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                keyboardType="decimal-pad"
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />
              
              <TextInput
                label="Duration (min)"
                value={duration}
                onChangeText={setDuration}
                mode="outlined"
                style={[styles.input, styles.halfInput]}
                keyboardType="number-pad"
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />
            </View>
          </View>

          {/* Exercises */}
          {exercises.map((exercise, exerciseIndex) => {
            // Skip if this exercise was already rendered as part of a superset pair
            if (exercise.exerciseType === 'superset' && exerciseIndex > 0) {
              const prevExercise = exercises[exerciseIndex - 1];
              if (prevExercise.exerciseType === 'superset' && 
                  prevExercise.supersetPairWith === exercise.name) {
                return null;
              }
            }

            // Check if this is a superset with a paired exercise
            const isSupersetPrimary = exercise.exerciseType === 'superset' && exercise.supersetPairWith;
            const pairedExerciseIndex = isSupersetPrimary 
              ? exercises.findIndex((e, i) => i > exerciseIndex && e.name === exercise.supersetPairWith)
              : -1;
            const pairedExercise = pairedExerciseIndex >= 0 ? exercises[pairedExerciseIndex] : null;

            return (
            <Card key={exerciseIndex} style={styles.exerciseCard}>
              {/* Exercise Header(s) */}
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseNameContainer}>
                  <ExercisePicker
                    value={exercise.name}
                    onChange={(name) => updateExerciseName(exerciseIndex, name)}
                    suggestedExercises={suggestedExercises}
                    placeholder="Select exercise"
                  />
                </View>
                
                <IconButton
                  icon="close"
                  size={20}
                  iconColor={COLORS.textLight}
                  onPress={() => removeExercise(exerciseIndex)}
                />
              </View>

              {/* Sets - Handle Superset, Dropset, or Standard */}
              {pairedExercise ? (
                // SUPERSET: Horizontal split with grouped container
                <View style={styles.supersetContainer}>
                  <View style={styles.supersetHeader}>
                    <Text style={styles.supersetHeaderLabel}>SUPERSET</Text>
                    <View style={styles.headerIcons}>
                      <IconButton
                        icon="plus"
                        size={16}
                        iconColor={COLORS.white}
                        onPress={() => {
                          // Add set to both exercises in superset AND increment supersetSetCount
                          addSet(exerciseIndex);
                          addSet(pairedExerciseIndex);
                          const updatedExercises = [...exercises];
                          updatedExercises[exerciseIndex].supersetSetCount = (updatedExercises[exerciseIndex].supersetSetCount || exercise.sets.length) + 1;
                          updatedExercises[pairedExerciseIndex].supersetSetCount = (updatedExercises[pairedExerciseIndex].supersetSetCount || pairedExercise.sets.length) + 1;
                          setExercises(updatedExercises);
                        }}
                        style={styles.headerIconButton}
                      />
                      <IconButton
                        icon="flash"
                        size={16}
                        iconColor={COLORS.white}
                        onPress={() => {
                          setCurrentExerciseIndex(exerciseIndex);
                          setModifierModalVisible(true);
                        }}
                        style={styles.headerIconButton}
                      />
                      <IconButton
                        icon="close"
                        size={16}
                        iconColor={COLORS.white}
                        onPress={() => {
                          // Remove superset modifier, keep first exercise and its sets
                          const updatedExercises = [...exercises];
                          updatedExercises[exerciseIndex] = {
                            ...updatedExercises[exerciseIndex],
                            exerciseType: 'standard',
                            supersetPairWith: undefined,
                          };
                          // Remove the paired exercise completely
                          updatedExercises.splice(pairedExerciseIndex, 1);
                          setExercises(updatedExercises);
                        }}
                        style={styles.headerIconButton}
                      />
                    </View>
                  </View>
                  
                  {/* Exercise Names Row */}
                  <View style={styles.supersetNamesRow}>
                    <Text style={styles.supersetExerciseName} numberOfLines={1}>
                      {abbreviateExerciseName(exercise.name)}
                    </Text>
                    <Text style={styles.supersetExerciseName} numberOfLines={1}>
                      {abbreviateExerciseName(pairedExercise.name)}
                    </Text>
                  </View>
                  
                  {/* Column Headers */}
                  <View style={styles.supersetHeadersRow}>
                    <View style={styles.supersetHalfColumn}>
                      <Text style={styles.supersetColumnLabel}>W</Text>
                      <Text style={styles.supersetColumnLabel}>R</Text>
                    </View>
                    <View style={styles.supersetHalfColumn}>
                      <Text style={styles.supersetColumnLabel}>W</Text>
                      <Text style={styles.supersetColumnLabel}>R</Text>
                    </View>
                  </View>
                  
                  {/* Sets Rows - Horizontal Split - Only show superset sets */}
                  {exercise.sets.slice(0, exercise.supersetSetCount || exercise.sets.length).map((set, setIndex) => (
                    <View key={setIndex} style={styles.supersetSetRow}>
                      <Text style={styles.supersetSetNumberText}>{setIndex + 1}</Text>
                      
                      {/* Exercise 1 Inputs */}
                      <View style={styles.supersetHalfColumn}>
                        <RNTextInput
                          value={set.weight}
                          onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'weight', text)}
                          style={styles.supersetInput}
                          keyboardType="decimal-pad"
                          placeholder="0"
                          placeholderTextColor={COLORS.textLight}
                        />
                        <RNTextInput
                          value={set.reps}
                          onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'reps', text)}
                          style={styles.supersetInput}
                          keyboardType="number-pad"
                          placeholder="0"
                          placeholderTextColor={COLORS.textLight}
                        />
                      </View>
                      
                      {/* Exercise 2 Inputs */}
                      <View style={styles.supersetHalfColumn}>
                        <RNTextInput
                          value={pairedExercise.sets[setIndex]?.weight || ''}
                          onChangeText={(text) => updateSet(pairedExerciseIndex, setIndex, 'weight', text)}
                          style={styles.supersetInput}
                          keyboardType="decimal-pad"
                          placeholder="0"
                          placeholderTextColor={COLORS.textLight}
                        />
                        <RNTextInput
                          value={pairedExercise.sets[setIndex]?.reps || ''}
                          onChangeText={(text) => updateSet(pairedExerciseIndex, setIndex, 'reps', text)}
                          style={styles.supersetInput}
                          keyboardType="number-pad"
                          placeholder="0"
                          placeholderTextColor={COLORS.textLight}
                        />
                      </View>
                      
                      {/* Delete Set Button */}
                      {(exercise.supersetSetCount || exercise.sets.length) > 1 && (
                        <IconButton
                          icon="close"
                          size={14}
                          iconColor={COLORS.textLight}
                          onPress={() => {
                            removeSet(exerciseIndex, setIndex);
                            if (pairedExercise.sets[setIndex]) {
                              removeSet(pairedExerciseIndex, setIndex);
                            }
                            // Decrement supersetSetCount
                            const updatedExercises = [...exercises];
                            if (updatedExercises[exerciseIndex].supersetSetCount) {
                              updatedExercises[exerciseIndex].supersetSetCount--;
                            }
                            if (updatedExercises[pairedExerciseIndex].supersetSetCount) {
                              updatedExercises[pairedExerciseIndex].supersetSetCount--;
                            }
                            setExercises(updatedExercises);
                          }}
                          style={styles.supersetDeleteButton}
                        />
                      )}
                    </View>
                  ))}
                </View>
              ) : exercise.exerciseType === 'dropset' && exercise.dropsetCount ? (
                // DROPSET: Visual grouping of dropset sets
                <View style={styles.dropsetContainer}>
                  <View style={styles.dropsetHeader}>
                    <Text style={styles.dropsetLabel}>DROP SET x{exercise.dropsetCount}</Text>
                    <View style={styles.headerIcons}>
                      <IconButton
                        icon="flash"
                        size={16}
                        iconColor={COLORS.white}
                        onPress={() => {
                          setCurrentExerciseIndex(exerciseIndex);
                          setModifierModalVisible(true);
                        }}
                        style={styles.headerIconButton}
                      />
                      <IconButton
                        icon="note-text"
                        size={16}
                        iconColor={COLORS.white}
                        onPress={() => {
                          setCurrentExerciseIndex(exerciseIndex);
                          setNotesModalVisible(true);
                        }}
                        style={styles.headerIconButton}
                      />
                      <IconButton
                        icon="close"
                        size={16}
                        iconColor={COLORS.white}
                        onPress={() => {
                          // Remove dropset modifier, keep ONLY the dropset sets
                          const updatedExercises = [...exercises];
                          const dropsetCount = updatedExercises[exerciseIndex].dropsetCount || 0;
                          updatedExercises[exerciseIndex] = {
                            ...updatedExercises[exerciseIndex],
                            exerciseType: 'standard',
                            dropsetCount: undefined,
                            sets: updatedExercises[exerciseIndex].sets.slice(0, dropsetCount),
                          };
                          setExercises(updatedExercises);
                        }}
                        style={styles.headerIconButton}
                      />
                    </View>
                  </View>
                  {exercise.sets.slice(0, exercise.dropsetCount).map((set, setIndex) => (
                    <View key={setIndex} style={styles.dropsetRow}>
                      <View style={styles.setRow}>
                        <View style={styles.setNumber}>
                          <Text style={styles.setNumberText}>{setIndex + 1}</Text>
                        </View>
                        <View style={styles.setInputs}>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setLabel}>Weight</Text>
                            <RNTextInput
                              value={set.weight}
                              onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'weight', text)}
                              style={styles.setInput}
                              keyboardType="decimal-pad"
                              placeholder="0"
                              placeholderTextColor={COLORS.textLight}
                            />
                          </View>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setLabel}>Reps</Text>
                            <RNTextInput
                              value={set.reps}
                              onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'reps', text)}
                              style={styles.setInput}
                              keyboardType="number-pad"
                              placeholder="0"
                              placeholderTextColor={COLORS.textLight}
                            />
                          </View>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
              
              {/* Render standard sets after superset container (first exercise only) */}
              {pairedExercise && exercise.supersetSetCount && exercise.sets.length > exercise.supersetSetCount ? (
                exercise.sets.slice(exercise.supersetSetCount).map((set, setIndex) => {
                  const actualSetIndex = exercise.supersetSetCount! + setIndex;
                  return (
                    <View key={actualSetIndex} style={styles.setRowContainer}>
                      <View style={styles.setRow}>
                        <View style={styles.setNumber}>
                          <Text style={styles.setNumberText}>{actualSetIndex + 1}</Text>
                        </View>
                        <View style={styles.setInputs}>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setLabel}>Weight</Text>
                            <RNTextInput
                              value={set.weight}
                              onChangeText={(text) => updateSet(exerciseIndex, actualSetIndex, 'weight', text)}
                              style={styles.setInput}
                              keyboardType="decimal-pad"
                              placeholder="0"
                              placeholderTextColor={COLORS.textLight}
                            />
                          </View>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setLabel}>Reps</Text>
                            <RNTextInput
                              value={set.reps}
                              onChangeText={(text) => updateSet(exerciseIndex, actualSetIndex, 'reps', text)}
                              style={styles.setInput}
                              keyboardType="number-pad"
                              placeholder="0"
                              placeholderTextColor={COLORS.textLight}
                            />
                          </View>
                        </View>
                        <View style={styles.setIcons}>
                          <IconButton
                            icon="flash"
                            size={18}
                            iconColor={COLORS.primary}
                            onPress={() => {
                              setCurrentExerciseIndex(exerciseIndex);
                              setModifierModalVisible(true);
                            }}
                            style={styles.setIconButton}
                          />
                          <IconButton
                            icon="note-text"
                            size={18}
                            iconColor={COLORS.primary}
                            onPress={() => {
                              setCurrentExerciseIndex(exerciseIndex);
                              setNotesModalVisible(true);
                            }}
                            style={styles.setIconButton}
                          />
                          {exercise.sets.length > 1 && (
                            <IconButton
                              icon="close"
                              size={18}
                              iconColor={COLORS.error}
                              onPress={() => removeSet(exerciseIndex, actualSetIndex)}
                              style={styles.setIconButton}
                            />
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })
              ) : null}
              
              {/* Render standard sets after dropset container */}
              {exercise.exerciseType === 'dropset' && exercise.dropsetCount && exercise.sets.length > exercise.dropsetCount ? (
                exercise.sets.slice(exercise.dropsetCount).map((set, setIndex) => {
                  const actualSetIndex = exercise.dropsetCount! + setIndex;
                  return (
                    <View key={actualSetIndex} style={styles.setRowContainer}>
                      <View style={styles.setRow}>
                        <View style={styles.setNumber}>
                          <Text style={styles.setNumberText}>{actualSetIndex + 1}</Text>
                        </View>
                        <View style={styles.setInputs}>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setLabel}>Weight</Text>
                            <RNTextInput
                              value={set.weight}
                              onChangeText={(text) => updateSet(exerciseIndex, actualSetIndex, 'weight', text)}
                              style={styles.setInput}
                              keyboardType="decimal-pad"
                              placeholder="0"
                              placeholderTextColor={COLORS.textLight}
                            />
                          </View>
                          <View style={styles.setInputGroup}>
                            <Text style={styles.setLabel}>Reps</Text>
                            <RNTextInput
                              value={set.reps}
                              onChangeText={(text) => updateSet(exerciseIndex, actualSetIndex, 'reps', text)}
                              style={styles.setInput}
                              keyboardType="number-pad"
                              placeholder="0"
                              placeholderTextColor={COLORS.textLight}
                            />
                          </View>
                        </View>
                        <View style={styles.setIcons}>
                          <IconButton
                            icon="flash"
                            size={18}
                            iconColor={COLORS.primary}
                            onPress={() => {
                              setCurrentExerciseIndex(exerciseIndex);
                              setModifierModalVisible(true);
                            }}
                            style={styles.setIconButton}
                          />
                          <IconButton
                            icon="note-text"
                            size={18}
                            iconColor={COLORS.primary}
                            onPress={() => {
                              setCurrentExerciseIndex(exerciseIndex);
                              setNotesModalVisible(true);
                            }}
                            style={styles.setIconButton}
                          />
                          {exercise.sets.length > 1 && (
                            <IconButton
                              icon="close"
                              size={18}
                              iconColor={COLORS.error}
                              onPress={() => removeSet(exerciseIndex, actualSetIndex)}
                              style={styles.setIconButton}
                            />
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })
              ) : null}
              
              {!pairedExercise && exercise.exerciseType !== 'dropset' ? (
                // STANDARD: Regular sets
                exercise.sets.map((set, setIndex) => (
                  <View key={setIndex} style={styles.setRowContainer}>
                    <View style={styles.setRow}>
                      <View style={styles.setNumber}>
                        <Text style={styles.setNumberText}>{setIndex + 1}</Text>
                      </View>
                      <View style={styles.setInputs}>
                        <View style={styles.setInputGroup}>
                          <Text style={styles.setLabel}>Weight</Text>
                          <RNTextInput
                            value={set.weight}
                            onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'weight', text)}
                            style={styles.setInput}
                            keyboardType="decimal-pad"
                            placeholder="0"
                            placeholderTextColor={COLORS.textLight}
                          />
                        </View>
                        <View style={styles.setInputGroup}>
                          <Text style={styles.setLabel}>Reps</Text>
                          <RNTextInput
                            value={set.reps}
                            onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'reps', text)}
                            style={styles.setInput}
                            keyboardType="number-pad"
                            placeholder="0"
                            placeholderTextColor={COLORS.textLight}
                          />
                        </View>
                      </View>
                      <View style={styles.setIcons}>
                        <IconButton
                          icon="flash"
                          size={18}
                          iconColor={COLORS.primary}
                          onPress={() => {
                            setCurrentExerciseIndex(exerciseIndex);
                            setModifierModalVisible(true);
                          }}
                          style={styles.setIconButton}
                        />
                        <IconButton
                          icon="note-text"
                          size={18}
                          iconColor={COLORS.primary}
                          onPress={() => {
                            setCurrentExerciseIndex(exerciseIndex);
                            setNotesModalVisible(true);
                          }}
                          style={styles.setIconButton}
                        />
                        {exercise.sets.length > 1 && (
                          <IconButton
                            icon="close"
                            size={18}
                            iconColor={COLORS.textLight}
                            onPress={() => removeSet(exerciseIndex, setIndex)}
                            style={styles.setIconButton}
                          />
                        )}
                      </View>
                    </View>
                  </View>
                ))
              ) : null}

              {/* Add Set and Rest Timer Row */}
              {pairedExercise ? (
                // Superset: Add button adds standard sets after superset
                <View style={styles.addSetRow}>
                  <TouchableOpacity
                    style={styles.addSetButton}
                    onPress={() => addSet(exerciseIndex)}
                  >
                    <Text style={styles.addSetButtonText}>+ Set</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.restTimerButton}
                    onPress={() => {
                      setRestTimerDuration(90);
                      setRestTimerVisible(true);
                    }}
                  >
                    <Icon source="timer-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.restTimerButtonText}>Rest</Text>
                  </TouchableOpacity>
                </View>
              ) : exercise.exerciseType === 'dropset' ? (
                // Dropset: Show both +Set (adds standard sets after) and Rest
                <View style={styles.addSetRow}>
                  <TouchableOpacity
                    style={styles.addSetButton}
                    onPress={() => addSet(exerciseIndex)}
                  >
                    <Text style={styles.addSetButtonText}>+ Set</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.restTimerButton}
                    onPress={() => {
                      setRestTimerDuration(90);
                      setRestTimerVisible(true);
                    }}
                  >
                    <Icon source="timer-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.restTimerButtonText}>Rest</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                // Standard: Show both buttons
                <View style={styles.addSetRow}>
                  <TouchableOpacity
                    style={styles.addSetButton}
                    onPress={() => addSet(exerciseIndex)}
                  >
                    <Text style={styles.addSetButtonText}>+ Set</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.restTimerButton}
                    onPress={() => {
                      setRestTimerDuration(90);
                      setRestTimerVisible(true);
                    }}
                  >
                    <Icon source="timer-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.restTimerButtonText}>Rest</Text>
                  </TouchableOpacity>
                </View>
              )}
            </Card>
            );
          })}

          {/* Add Exercise Button */}
          <TouchableOpacity style={styles.addExerciseButton} onPress={addExercise}>
            <PlusIcon color={COLORS.primary} size={20} />
            <Text style={styles.addExerciseText}>Add Exercise</Text>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Save Buttons */}
        <View style={styles.footer}>
          <Button
            mode="outlined"
            onPress={handleSaveAsTemplate}
            disabled={saving}
            style={[styles.saveButton, { marginBottom: 8 }]}
            textColor={COLORS.primary}
          >
            Save as Template
          </Button>
          <Button
            mode="contained" textColor="white"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
            buttonColor={COLORS.accent} textColor="white"
            labelStyle={styles.saveButtonLabel}
          >
            {saving ? 'Saving...' : 'Save Workout'}
          </Button>
        </View>
      </KeyboardAvoidingView>

      <GoalCelebrationModal
        visible={showGoalCelebration}
        onDismiss={() => {
          setShowGoalCelebration(false);
          Toast.show({
            type: 'success',
            text1: 'Workout Saved!',
            text2: 'Your workout has been logged successfully',
            position: 'top',
            visibilityTime: 3000,
          });
          navigation.navigate('App', { screen: 'Journal' });
        }}
        goal={completedGoal}
      />

      <ExerciseModifierModal
        visible={modifierModalVisible}
        onDismiss={() => {
          setModifierModalVisible(false);
          setCurrentExerciseIndex(null);
        }}
        onApply={handleApplyModifier}
        availableExercises={suggestedExercises}
      />

      <ExerciseNotesModal
        visible={notesModalVisible}
        onDismiss={() => {
          setNotesModalVisible(false);
          setCurrentExerciseIndex(null);
        }}
        onSave={handleSaveExerciseNotes}
        initialNotes={
          currentExerciseIndex !== null && exercises[currentExerciseIndex]?.sets[0]?.notes
            ? exercises[currentExerciseIndex].sets[0].notes
            : ''
        }
        exerciseName={
          currentExerciseIndex !== null ? exercises[currentExerciseIndex]?.name || 'Exercise' : 'Exercise'
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  exerciseCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  exerciseNameContainer: {
    flex: 1,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  setNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  setNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  setInputs: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  setIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  setIconButton: {
    margin: 0,
    padding: 0,
    marginHorizontal: 0,
  },
  setInputGroup: {
    flex: 1,
  },
  setLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    marginBottom: 4,
    fontWeight: '500',
  },
  setInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  setRowContainer: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  addSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: COLORS.background,
  },
  addSetButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  addSetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  restTimerButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 6,
  },
  restTimerButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  supersetDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  supersetLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.primary,
    opacity: 0.3,
  },
  supersetLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginHorizontal: 12,
    letterSpacing: 1,
  },
  supersetContainer: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 12,
    backgroundColor: `${COLORS.primary}08`,
    overflow: 'hidden',
  },
  supersetHeader: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  supersetHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 1,
  },
  supersetNamesRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  supersetExerciseName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  supersetHeadersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  supersetColumnLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textLight,
    textAlign: 'center',
  },
  supersetSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  supersetSetNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  supersetSetNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    width: 20,
    marginRight: 4,
  },
  supersetHalfColumn: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  supersetInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 6,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.white,
    textAlign: 'center',
  },
  supersetDeleteButton: {
    margin: 0,
    marginLeft: 4,
  },
  dropsetContainer: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 2,
    borderColor: COLORS.accent,
    borderRadius: 12,
    backgroundColor: `${COLORS.accent}10`,
    overflow: 'hidden',
  },
  dropsetHeader: {
    backgroundColor: COLORS.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropsetLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 1,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconButton: {
    margin: 0,
    padding: 0,
    marginLeft: 4,
  },
  dropsetRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    backgroundColor: COLORS.white,
  },
  addExerciseText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 8,
  },
  footer: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  saveButton: {
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
