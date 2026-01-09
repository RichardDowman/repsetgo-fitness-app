import React, { useState, useEffect, useLayoutEffect } from 'react';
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
import { Text, TextInput, Button, IconButton, Card, Chip, Icon, Dialog, Portal } from 'react-native-paper';
import Toast from 'react-native-toast-message';
import { RedGradientButton } from '../../components/common/RedGradientButton';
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
import { WorkoutAdviceModal } from '../../components/WorkoutAdviceModal';
import { ExerciseVideoModal } from '../../../components/ExerciseVideoModal';
import { useBadgeContext } from '../../context/BadgeContext';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { UPGRADE_MESSAGES } from '../../constants/upgradeMessages';

type NewWorkoutScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'NewWorkout'>;

type SetType = 'standard' | 'superset' | 'dropset';

interface SupersetPair {
  exerciseName: string;
  weight: string;
  reps: string;
}

interface Set {
  weight: string; // For resistance exercises
  reps: string; // For resistance exercises
  duration?: string; // For cardio/stretching exercises (seconds)
  distance?: string; // For cardio exercises
  speed?: string; // For cardio exercises
  resistance_or_incline?: string; // For cardio exercises (treadmill incline, bike resistance, etc.)
  notes: string;
  setType?: SetType;
  supersetPair?: SupersetPair; // For superset sets
  dropsetGroupId?: string; // For grouping consecutive dropset sets
  supersetGroupId?: string; // For grouping consecutive superset sets
}

type ExerciseType = 'RESISTANCE' | 'CARDIO' | 'STRETCHING';

interface Exercise {
  name: string;
  sets: Set[];
  exerciseType?: ExerciseType; // Track exercise type for conditional rendering
  video?: {
    id: string;
    video_url: string;
    thumbnail_url?: string;
    title: string;
  } | null;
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
  const { triggerBadgeCheck } = useBadgeContext();
  const { hasPremiumAccess, limits } = useSubscription();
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
  const [currentSetIndex, setCurrentSetIndex] = useState<number | null>(null);
  const [weightUnit, setWeightUnit] = useState('kg');
  const [distanceUnit, setDistanceUnit] = useState('km');
  const [exerciseTypeMap, setExerciseTypeMap] = useState<Map<string, ExerciseType>>(new Map());
  const [exerciseDataMap, setExerciseDataMap] = useState<Map<string, any>>(new Map());
  const [workoutAdviceVisible, setWorkoutAdviceVisible] = useState(false);
  const [exercisesWithVideos, setExercisesWithVideos] = useState<Set<string>>(new Set());
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  const [selectedExerciseName, setSelectedExerciseName] = useState('');
  const [saveTemplateDialogVisible, setSaveTemplateDialogVisible] = useState(false);
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);

  // Set header buttons for save template and workout advice
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton
            icon="bookmark-outline"
            iconColor={COLORS.white}
            size={24}
            onPress={() => setSaveTemplateDialogVisible(true)}
          />
          <IconButton
            icon="information-outline"
            iconColor={COLORS.white}
            size={24}
            onPress={() => setWorkoutAdviceVisible(true)}
          />
        </View>
      ),
    });
  }, [navigation]);

  // Load exercise types from database
  useEffect(() => {
    const loadExerciseTypes = async () => {
      try {
        const exercises = await apiService.getExercises();
        
        // Create lookup maps: exercise name → type and exercise name → full data
        const typeMap = new Map<string, ExerciseType>();
        const dataMap = new Map<string, any>();
        exercises.forEach((ex: any) => {
          typeMap.set(ex.name, ex.type as ExerciseType);
          dataMap.set(ex.name, ex); // Store full exercise data including video
        });
        setExerciseTypeMap(typeMap);
        setExerciseDataMap(dataMap);
        console.log('[NewWorkoutScreen] Loaded', exercises.length, 'exercises,', 
                    exercises.filter((ex: any) => ex.video).length, 'with videos');
      } catch (error) {
        console.error('Failed to load exercise types:', error);
      }
    };
    loadExerciseTypes();
  }, []);

  // Load user unit preferences on mount
  useEffect(() => {
    const loadUnitPreferences = async () => {
      try {
        const profile = await apiService.getUserProfile();
        setWeightUnit(profile.weight_unit || 'kg');
        setDistanceUnit(profile.distance_unit || 'km');
      } catch (error) {
        console.error('Failed to load unit preferences:', error);
      }
    };
    loadUnitPreferences();
  }, []);

  // Load exercises that have form videos
  useEffect(() => {
    const loadExercisesWithVideos = async () => {
      try {
        const result = await apiService.getExercisesWithVideos();
        const exerciseNames = new Set(result.exercises.map((ex: any) => ex.exercise_name));
        setExercisesWithVideos(exerciseNames);
        console.log('[NewWorkoutScreen] Loaded', exerciseNames.size, 'exercises with form videos');
      } catch (error) {
        console.error('Failed to load exercises with videos:', error);
      }
    };
    loadExercisesWithVideos();
  }, []);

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
    // CRITICAL: Wait for exercise type map to load before processing exercises
    if (exerciseTypeMap.size === 0) {
      console.log('[NewWorkoutScreen] Waiting for exercise type map to load...');
      return;
    }
    
    console.log('[NewWorkoutScreen] useEffect triggered with', exerciseTypeMap.size, 'exercise types loaded');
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
      console.log('[NewWorkoutScreen] User preferences:', actualTemplate.user_preferences);
      
      setWorkoutName(actualTemplate.name || '');
      setDuration(actualTemplate.duration_min?.toString() || '');
      
      // Set user preferences if provided
      if (actualTemplate.user_preferences) {
        if (actualTemplate.user_preferences.distance_unit) {
          console.log('[NewWorkoutScreen] Setting distance unit to:', actualTemplate.user_preferences.distance_unit);
          setDistanceUnit(actualTemplate.user_preferences.distance_unit);
        }
        if (actualTemplate.user_preferences.weight_unit) {
          console.log('[NewWorkoutScreen] Setting weight unit to:', actualTemplate.user_preferences.weight_unit);
          setWeightUnit(actualTemplate.user_preferences.weight_unit);
        }
      }
      
      if (!actualTemplate.exercises || actualTemplate.exercises.length === 0) {
        console.error('[NewWorkoutScreen] Template has no exercises!');
        setExercises([]);
        return;
      }
      
      // FIXED: Handle both formats - template from backend might have 'sets' as a number or array
      const templateExercises = (actualTemplate.exercises || []).map((ex: any, idx: number) => {
        console.log(`[NewWorkoutScreen] Processing template exercise ${idx}:`, ex);
        
        const exerciseName = ex.exerciseName || ex.name;
        // IMPORTANT: Use type from template if provided (from programs), otherwise lookup
        const exerciseType = ex.type || exerciseTypeMap.get(exerciseName) || 'RESISTANCE';
        console.log(`[NewWorkoutScreen] Exercise "${exerciseName}" type: ${exerciseType}`);
        
        // Check if sets is an array of objects with actual data (from programs)
        if (Array.isArray(ex.sets) && ex.sets.length > 0 && typeof ex.sets[0] === 'object') {
          console.log(`[NewWorkoutScreen] ✅ Using pre-filled set data for ${exerciseName}`);
          console.log(`[NewWorkoutScreen]   Exercise type: ${exerciseType}`);
          console.log(`[NewWorkoutScreen]   Raw sets from ProgramsScreen:`, JSON.stringify(ex.sets, null, 2));
          
          const mappedSets = ex.sets.map((s: any, setIdx: number) => {
            console.log(`[NewWorkoutScreen]   Set ${setIdx} - Fields available:`, Object.keys(s));
            console.log(`[NewWorkoutScreen]   Set ${setIdx} - weight: "${s.weight}", reps: "${s.reps}", duration: "${s.duration}"`);
            
            return {
              weight: s.weight?.toString() || '',
              reps: s.reps?.toString() || '',
              duration: s.duration?.toString() || '',
              distance: s.distance?.toString() || '',
              speed: s.speed?.toString() || '',
              resistance_or_incline: s.resistance_or_incline?.toString() || '',
              notes: s.notes || '',
              setType: s.setType || 'standard',
            };
          });
          
          console.log(`[NewWorkoutScreen]   Mapped sets:`, JSON.stringify(mappedSets, null, 2));
          
          return {
            name: exerciseName,
            exerciseType,
            sets: mappedSets,
          };
        }
        
        // Otherwise, create blank sets
        const numSets = typeof ex.sets === 'number' ? ex.sets : (Array.isArray(ex.sets) ? ex.sets.length : 3);
        const blankSet = exerciseType === 'CARDIO' 
          ? { duration: '', distance: '', speed: '', resistance_or_incline: '', notes: '' }
          : exerciseType === 'STRETCHING'
          ? { duration: '', distance: '', notes: '' } // distance field reused for hold time
          : { weight: '', reps: '', notes: '', setType: 'standard' };
        
        return {
          name: exerciseName,
          exerciseType,
          sets: Array(numSets).fill(null).map(() => ({ ...blankSet })),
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
        
        const exerciseName = ex.exerciseName || ex.name;
        const exerciseType = exerciseTypeMap.get(exerciseName) || 'RESISTANCE';
        console.log(`[NewWorkoutScreen] Exercise "${exerciseName}" type: ${exerciseType}`);
        
        // CRITICAL FIX: Preserve set modifiers (dropset, superset) from RepSetGo workouts
        let setsArray;
        if (Array.isArray(ex.sets)) {
          // Sets are pre-defined with modifiers - use them!
          setsArray = ex.sets.map((s: any) => ({
            weight: s.weight?.toString() || '',
            reps: s.reps?.toString() || '',
            speed: s.speed?.toString() || '',
            resistance_or_incline: s.resistance_or_incline?.toString() || '',
            notes: s.notes || '',
            setType: s.setType || 'standard',
            dropsetGroupId: s.dropsetGroupId,
            supersetGroupId: s.supersetGroupId,
            supersetPair: s.supersetPair ? {
              exerciseName: s.supersetPair.exerciseName || '',
              weight: s.supersetPair.weight?.toString() || '',
              reps: s.supersetPair.reps?.toString() || '',
            } : undefined,
          }));
        } else {
          // Fallback: just a number of sets
          const numSets = typeof ex.sets === 'number' ? ex.sets : 3;
          setsArray = Array(numSets).fill(null).map(() => ({ 
            weight: '', 
            reps: '', 
            notes: '', 
            setType: 'standard' as SetType 
          }));
        }
        
        return {
          name: exerciseName,
          exerciseType,
          sets: setsArray,
        };
      });
      console.log('[NewWorkoutScreen] Loaded RepSetGo exercises:', workoutExercises);
      setExercises(workoutExercises);
    } else {
      console.log('[NewWorkoutScreen] No template or RepSetGo workout provided - blank workout');
    }
  }, [template, repsetgoWorkout, exerciseTypeMap]);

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

  const updateExerciseName = (index: number, name: string, type?: ExerciseType) => {
    const updated = [...exercises];
    updated[index].name = name;
    if (type) {
      updated[index].exerciseType = type;
    }
    setExercises(updated);
  };

  const addSet = (exerciseIndex: number, setType: SetType = 'standard') => {
    const updated = [...exercises];
    const exercise = updated[exerciseIndex];
    const exerciseType = exercise.exerciseType || 'RESISTANCE';
    
    // Create appropriate blank set based on exercise type
    let newSet: Set;
    if (exerciseType === 'CARDIO') {
      newSet = { 
        duration: '', 
        distance: '', 
        speed: '', 
        resistance_or_incline: '', 
        notes: '',
        weight: '',
        reps: '',
      };
    } else if (exerciseType === 'STRETCHING') {
      newSet = { 
        duration: '', 
        distance: '', // reused for hold time
        notes: '',
        weight: '',
        reps: '',
      };
    } else {
      // RESISTANCE
      newSet = { 
        weight: '', 
        reps: '', 
        notes: '', 
        setType 
      };
    }
    
    updated[exerciseIndex].sets.push(newSet);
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
    field: 'weight' | 'reps' | 'duration' | 'distance' | 'speed' | 'resistance_or_incline' | 'notes',
    value: string
  ) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets[setIndex][field] = value;
    setExercises(updated);
  };

  // Helper function to render input fields based on exercise type
  const renderSetInputs = (exercise: Exercise, exerciseIndex: number, set: Set, setIndex: number) => {
    const exerciseType = exercise.exerciseType || 'RESISTANCE';

    // CARDIO exercises: 4 fields in 2 rows (Duration, Distance | Speed, Resistance/Incline)
    if (exerciseType === 'CARDIO') {
      const distanceLabel = distanceUnit === 'km' ? 'Distance (km)' : 'Distance (mi)';
      const speedLabel = distanceUnit === 'km' ? 'Speed (km/h)' : 'Speed (mph)';
      
      // Convert duration from seconds to minutes for display
      const durationInMinutes = set.duration ? (parseFloat(set.duration) / 60).toFixed(1) : '';
      
      return (
        <View style={styles.cardioInputsContainer}>
          {/* Row 1: Duration and Distance */}
          <View style={styles.cardioInputRow}>
            <View style={styles.cardioInputHalf}>
              <Text style={styles.setLabel}>Duration (min)</Text>
              <RNTextInput
                value={durationInMinutes}
                onChangeText={(text) => {
                  // Convert minutes back to seconds for storage
                  const seconds = text ? String(Math.round(parseFloat(text) * 60)) : '';
                  updateSet(exerciseIndex, setIndex, 'duration', seconds);
                }}
                style={styles.setInput}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <View style={styles.cardioInputHalf}>
              <Text style={styles.setLabel}>{distanceLabel}</Text>
              <RNTextInput
                value={set.distance || ''}
                onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'distance', text)}
                style={styles.setInput}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          </View>
          
          {/* Row 2: Speed and Resistance/Incline */}
          <View style={styles.cardioInputRow}>
            <View style={styles.cardioInputHalf}>
              <Text style={styles.setLabel}>{speedLabel}</Text>
              <RNTextInput
                value={set.speed || ''}
                onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'speed', text)}
                style={styles.setInput}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
            <View style={styles.cardioInputHalf}>
              <Text style={styles.setLabel} numberOfLines={1}>Resist/Incline</Text>
              <RNTextInput
                value={set.resistance_or_incline || ''}
                onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'resistance_or_incline', text)}
                style={styles.setInput}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          </View>
        </View>
      );
    }

    // STRETCHING exercises: Duration (seconds) and Hold Time (seconds)
    if (exerciseType === 'STRETCHING') {
      return (
        <>
          <View style={styles.setInputGroup}>
            <Text style={styles.setLabel}>Duration (sec)</Text>
            <RNTextInput
              value={set.duration || ''}
              onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'duration', text)}
              style={styles.setInput}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={COLORS.textLight}
            />
          </View>
          <View style={styles.setInputGroup}>
            <Text style={styles.setLabel}>Hold (sec)</Text>
            <RNTextInput
              value={set.distance || ''}
              onChangeText={(text) => updateSet(exerciseIndex, setIndex, 'distance', text)}
              style={styles.setInput}
              keyboardType="number-pad"
              placeholder="0"
              placeholderTextColor={COLORS.textLight}
            />
          </View>
        </>
      );
    }

    // RESISTANCE exercises (default): Weight, Reps
    const weightLabel = weightUnit === 'kg' ? 'Weight (kg)' : 'Weight (lbs)';
    
    return (
      <>
        <View style={styles.setInputGroup}>
          <Text style={styles.setLabel}>{weightLabel}</Text>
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
      </>
    );
  };

  const updateSupersetPair = (
    exerciseIndex: number,
    setIndex: number,
    field: 'weight' | 'reps',
    value: string
  ) => {
    const updated = [...exercises];
    const set = updated[exerciseIndex].sets[setIndex];
    if (set.supersetPair) {
      set.supersetPair[field] = value;
      setExercises(updated);
    }
  };

  const removeSetModifier = (exerciseIndex: number, setIndex: number) => {
    const updated = [...exercises];
    const set = updated[exerciseIndex].sets[setIndex];
    
    // Safety check
    if (!set) {
      console.error(`[REMOVE MODIFIER] Set at index ${setIndex} not found`);
      return;
    }
    
    if (set.setType === 'dropset' && set.dropsetGroupId) {
      // Remove all sets in the dropset group and replace with one standard set
      const groupId = set.dropsetGroupId;
      const dropsetIndices: number[] = [];
      
      updated[exerciseIndex].sets.forEach((s, idx) => {
        if (s.dropsetGroupId === groupId) {
          dropsetIndices.push(idx);
        }
      });
      
      // Remove all dropsets in the group completely (no replacement)
      updated[exerciseIndex].sets = updated[exerciseIndex].sets.filter(
        (s) => s.dropsetGroupId !== groupId
      );
      
      console.log(`[REMOVE MODIFIER] Removed ${dropsetIndices.length} dropset rows completely`);
    } else if (set.setType === 'superset' && set.supersetGroupId) {
      // Remove all supersets in the group and replace with one standard set
      const groupId = set.supersetGroupId;
      const supersetIndices: number[] = [];
      
      updated[exerciseIndex].sets.forEach((s, idx) => {
        if (s.supersetGroupId === groupId) {
          supersetIndices.push(idx);
        }
      });
      
      // Remove all supersets in the group completely (no replacement)
      updated[exerciseIndex].sets = updated[exerciseIndex].sets.filter(
        (s) => s.supersetGroupId !== groupId
      );
      
      console.log(`[REMOVE MODIFIER] Removed ${supersetIndices.length} superset rows completely`);
    }
    
    setExercises(updated);
  };

  const handleApplyModifier = (modifierType: 'dropset' | 'superset', config: any) => {
    if (currentExerciseIndex === null) {
      console.error('[MODIFIER] Cannot apply - currentExerciseIndex is null');
      return;
    }

    console.log(`[MODIFIER] ============ STARTING MODIFIER APPLICATION ============`);
    console.log(`[MODIFIER] Applying ${modifierType} to exercise ${currentExerciseIndex}`);
    console.log(`[MODIFIER] currentSetIndex:`, currentSetIndex);
    console.log(`[MODIFIER] Total sets before:`, exercises[currentExerciseIndex].sets.length);
    console.log(`[MODIFIER] Current sets:`, exercises[currentExerciseIndex].sets.map((s, i) => `${i}:${s.setType}`).join(', '));

    const updated = [...exercises];
    const exercise = updated[currentExerciseIndex];
    const count = config.count || 3;
    const dropsetGroupId = `dropset-${Date.now()}`;
    const supersetGroupId = `superset-${Date.now()}`;

    // If currentSetIndex is null, we're ADDING a new special set at the end
    const isAddingNew = currentSetIndex === null;
    const insertIndex = isAddingNew ? exercise.sets.length : currentSetIndex;

    if (modifierType === 'dropset') {
      console.log(`[MODIFIER] ${isAddingNew ? 'ADDING' : 'REPLACING'} dropset at index ${insertIndex}`);
      
      const newSets = [...exercise.sets];
      
      // If replacing, remove the existing set first
      if (!isAddingNew) {
        const removed = newSets.splice(insertIndex, 1);
        console.log(`[MODIFIER] Removed set at index ${insertIndex}:`, removed[0]?.setType);
      }
      
      // Create dropset sets with group ID
      const dropsetSets: Set[] = Array.from({ length: count }, (_, i) => ({
        weight: '',
        reps: '',
        notes: '',
        setType: 'dropset',
        dropsetGroupId,
      }));
      console.log(`[MODIFIER] Created ${dropsetSets.length} dropset sets`);
      
      // Insert dropsets at insertIndex position
      newSets.splice(insertIndex, 0, ...dropsetSets);
      console.log(`[MODIFIER] After inserting ${count} dropsets at position ${insertIndex}:`, newSets.map((s, i) => `${i}:${s.setType}`).join(', '));
      
      exercise.sets = newSets;
      
    } else if (modifierType === 'superset') {
      console.log(`[MODIFIER] ${isAddingNew ? 'ADDING' : 'CONVERTING'} superset at index ${insertIndex} with ${config.pairWith}`);
      
      if (isAddingNew) {
        // Add new superset at the end
        const newSuperset: Set = {
          weight: '',
          reps: '',
          notes: '',
          setType: 'superset',
          supersetGroupId,
          supersetPair: {
            exerciseName: config.pairWith,
            weight: '',
            reps: '',
          },
        };
        exercise.sets.push(newSuperset);
      } else {
        // Convert existing set to superset
        exercise.sets[insertIndex] = {
          ...exercise.sets[insertIndex],
          setType: 'superset',
          supersetGroupId,
          supersetPair: {
            exerciseName: config.pairWith,
            weight: '',
            reps: '',
          },
        };
      }
      console.log(`[MODIFIER] After superset:`, exercise.sets.map((s, i) => `${i}:${s.setType}`).join(', '));
    }

    console.log(`[MODIFIER] FINAL RESULT: ${exercise.sets.length} total sets`);
    console.log(`[MODIFIER] Final sets:`, exercise.sets.map((s, i) => `${i}:${s.setType}`).join(', '));
    console.log(`[MODIFIER] updated array (exercise ${currentExerciseIndex}):`, updated[currentExerciseIndex].sets.map((s, i) => `${i}:${s.setType}`).join(', '));
    console.log(`[MODIFIER] About to call setExercises with updated array`);

    setExercises(updated);
    console.log(`[MODIFIER] ============ MODIFIER APPLICATION COMPLETE ============`);
    
    setModifierModalVisible(false);
    setCurrentExerciseIndex(null);
    setCurrentSetIndex(null);
  };

  const handleSaveExerciseNotes = (notes: string) => {
    if (currentExerciseIndex === null || currentSetIndex === null) return;

    const updated = [...exercises];
    const set = updated[currentExerciseIndex].sets[currentSetIndex];
    
    console.log(`[NOTES] Saving notes to set index ${currentSetIndex}`);
    console.log(`[NOTES] Set exists:`, !!set);
    console.log(`[NOTES] Total sets:`, updated[currentExerciseIndex].sets.length);
    
    // Safety check
    if (!set) {
      console.error(`[NOTES] Set at index ${currentSetIndex} not found!`);
      alert(`Error: Cannot find set at index ${currentSetIndex}. Please refresh and try again.`);
      setNotesModalVisible(false);
      setCurrentSetIndex(null);
      return;
    }
    
    // Check if this is a dropset or superset - apply notes to the whole group/pair
    if (set.setType === 'dropset' && set.dropsetGroupId) {
      // Apply notes to all sets in the dropset group
      const groupId = set.dropsetGroupId;
      updated[currentExerciseIndex].sets.forEach((s) => {
        if (s.dropsetGroupId === groupId) {
          s.notes = notes;
        }
      });
      console.log(`[NOTES] Saved notes to all sets in dropset group`);
    } else if (set.setType === 'superset' && set.supersetGroupId) {
      // Apply notes to all sets in the superset group
      const groupId = set.supersetGroupId;
      updated[currentExerciseIndex].sets.forEach((s) => {
        if (s.supersetGroupId === groupId) {
          s.notes = notes;
        }
      });
      console.log(`[NOTES] Saved notes to all sets in superset group`);
    } else {
      // Apply notes to the specific set
      updated[currentExerciseIndex].sets[currentSetIndex].notes = notes;
      console.log(`[NOTES] Saved notes to set ${currentSetIndex}`);
    }
    
    setExercises(updated);
    setNotesModalVisible(false);
    setCurrentSetIndex(null);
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
          exerciseType: exercise.exerciseType || 'RESISTANCE',
          sets: exercise.sets.map((set) => {
            const baseSet: any = {
              notes: set.notes || '',
            };
            
            // Add fields based on exercise type
            const exerciseType = exercise.exerciseType || 'RESISTANCE';
            if (exerciseType === 'CARDIO') {
              baseSet.duration = set.duration ? parseInt(set.duration) : 0;
              baseSet.distance = set.distance ? parseFloat(set.distance) : 0;
              baseSet.speed = set.speed ? parseFloat(set.speed) : 0;
              baseSet.resistance_or_incline = set.resistance_or_incline ? parseFloat(set.resistance_or_incline) : 0;
            } else if (exerciseType === 'STRETCHING') {
              baseSet.duration = set.duration ? parseInt(set.duration) : 0;
              baseSet.hold_time = set.distance ? parseInt(set.distance) : 0; // distance field reused for hold time
            } else {
              // RESISTANCE
              baseSet.weight = set.weight ? parseFloat(set.weight) : 0;
              baseSet.reps = set.reps ? parseInt(set.reps) : 0;
              baseSet.setType = set.setType || 'standard';
              
              // Add dropset fields if applicable
              if (set.setType === 'dropset' && set.dropsetGroupId) {
                baseSet.dropsetGroupId = set.dropsetGroupId;
              }

              // Add superset fields if applicable
              if (set.setType === 'superset') {
                if (set.supersetGroupId) {
                  baseSet.supersetGroupId = set.supersetGroupId;
                }
                if (set.supersetPair) {
                  baseSet.supersetPair = {
                    exerciseName: set.supersetPair.exerciseName,
                    weight: set.supersetPair.weight ? parseFloat(set.supersetPair.weight) : 0,
                    reps: set.supersetPair.reps ? parseInt(set.supersetPair.reps) : 0,
                  };
                }
              }
            }

            return baseSet;
          }),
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
      
      // Show success toast
      Toast.show({
        type: 'success',
        text1: 'Workout Saved!',
        position: 'top',
        visibilityTime: 2000,
      });
      
      // IMMEDIATE badge check trigger - no need to wait for screen navigation
      console.log('🎉 Triggering immediate badge check...');
      triggerBadgeCheck();
      
      // Navigate back to Journal
      navigation.navigate('App', { screen: 'Journal' });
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

    // Check template limit for free users
    if (!hasPremiumAccess) {
      try {
        const existingTemplates = await apiService.getTemplates();
        const templateCount = Array.isArray(existingTemplates) ? existingTemplates.length : 0;
        const templateLimit = limits?.workoutTemplatesLimit || 3;
        
        if (templateCount >= templateLimit) {
          console.log(`Template limit reached: ${templateCount}/${templateLimit}`);
          setUpgradeModalVisible(true);
          return;
        }
      } catch (error) {
        console.error('Error checking template limit:', error);
      }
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
                label={`Body Weight (${weightUnit})`}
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
          {/* Exercises */}
          {exercises.map((exercise, exerciseIndex) => {
            // Group consecutive sets by type for visual organization
            const renderSets = () => {
              const rendered: JSX.Element[] = [];
              let i = 0;

              while (i < exercise.sets.length) {
                const set = exercise.sets[i];

                if (set.setType === 'dropset' && set.dropsetGroupId) {
                  // Find all sets in this dropset group
                  const groupId = set.dropsetGroupId;
                  const groupSets: { set: Set; index: number }[] = [];
                  let j = i;
                  
                  while (j < exercise.sets.length && 
                         exercise.sets[j].setType === 'dropset' && 
                         exercise.sets[j].dropsetGroupId === groupId) {
                    groupSets.push({ set: exercise.sets[j], index: j });
                    j++;
                  }

                  // Render dropset group
                  rendered.push(
                    <View key={`dropset-${i}`} style={styles.dropsetContainer}>
                      <View style={styles.dropsetHeader}>
                        <Text style={styles.dropsetLabel}>DROPSET</Text>
                        <View style={styles.headerIcons}>
                          <IconButton
                            icon="plus"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => {
                              // Add one more dropset to this group
                              const updated = [...exercises];
                              const groupId = set.dropsetGroupId;
                              const lastDropsetIndex = groupSets[groupSets.length - 1].index;
                              const newDropset: Set = {
                                weight: '',
                                reps: '',
                                notes: '',
                                setType: 'dropset',
                                dropsetGroupId: groupId,
                              };
                              updated[exerciseIndex].sets.splice(lastDropsetIndex + 1, 0, newDropset);
                              setExercises(updated);
                            }}
                            style={styles.headerIconButton}
                          />
                          <IconButton
                            icon="minus"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => {
                              // Remove last dropset from this group (only if more than 2)
                              if (groupSets.length > 2) {
                                const updated = [...exercises];
                                const lastDropsetIndex = groupSets[groupSets.length - 1].index;
                                updated[exerciseIndex].sets.splice(lastDropsetIndex, 1);
                                setExercises(updated);
                              }
                            }}
                            style={styles.headerIconButton}
                            disabled={groupSets.length <= 2}
                          />
                          <IconButton
                            icon="note-text"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => {
                              setCurrentExerciseIndex(exerciseIndex);
                              // Use the first dropset's actual index
                              setCurrentSetIndex(groupSets[0].index);
                              setNotesModalVisible(true);
                            }}
                            style={styles.headerIconButton}
                          />
                          <IconButton
                            icon="close"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => removeSetModifier(exerciseIndex, groupSets[0].index)}
                            style={styles.headerIconButton}
                          />
                        </View>
                      </View>
                      {groupSets.map(({ set, index }) => (
                        <View key={index} style={styles.dropsetRow}>
                          <View style={styles.setRow}>
                            <View style={styles.setNumber}>
                              <Text style={styles.setNumberText}>{index + 1}</Text>
                            </View>
                            <View style={styles.setInputs}>
                              {renderSetInputs(exercise, exerciseIndex, set, index)}
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  );

                  i = j; // Skip to next group
                } else if (set.setType === 'superset' && set.supersetPair && set.supersetGroupId) {
                  // Find all sets in this superset group
                  const groupId = set.supersetGroupId;
                  const groupSets: { set: Set; index: number }[] = [];
                  let j = i;
                  
                  while (j < exercise.sets.length && 
                         exercise.sets[j].setType === 'superset' && 
                         exercise.sets[j].supersetGroupId === groupId) {
                    groupSets.push({ set: exercise.sets[j], index: j });
                    j++;
                  }

                  // Render superset group
                  const pair = set.supersetPair;
                  rendered.push(
                    <View key={`superset-${i}`} style={styles.supersetContainer}>
                      <View style={styles.supersetHeader}>
                        <Text style={styles.supersetHeaderLabel}>SUPERSET</Text>
                        <View style={styles.headerIcons}>
                          <IconButton
                            icon="plus"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => {
                              // Add another superset to this group
                              const updated = [...exercises];
                              const lastSupersetIndex = groupSets[groupSets.length - 1].index;
                              const newSuperset: Set = {
                                weight: '',
                                reps: '',
                                notes: '',
                                setType: 'superset',
                                supersetGroupId: groupId,
                                supersetPair: {
                                  exerciseName: set.supersetPair!.exerciseName,
                                  weight: '',
                                  reps: '',
                                },
                              };
                              updated[exerciseIndex].sets.splice(lastSupersetIndex + 1, 0, newSuperset);
                              setExercises(updated);
                            }}
                            style={styles.headerIconButton}
                          />
                          <IconButton
                            icon="minus"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => {
                              // Remove last superset from this group (only if more than 1)
                              if (groupSets.length > 1) {
                                const updated = [...exercises];
                                const lastSupersetIndex = groupSets[groupSets.length - 1].index;
                                updated[exerciseIndex].sets.splice(lastSupersetIndex, 1);
                                setExercises(updated);
                              }
                            }}
                            style={styles.headerIconButton}
                            disabled={groupSets.length <= 1}
                          />
                          <IconButton
                            icon="note-text"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => {
                              setCurrentExerciseIndex(exerciseIndex);
                              // Use the first superset's actual index
                              setCurrentSetIndex(groupSets[0].index);
                              setNotesModalVisible(true);
                            }}
                            style={styles.headerIconButton}
                          />
                          <IconButton
                            icon="close"
                            size={16}
                            iconColor={COLORS.white}
                            onPress={() => removeSetModifier(exerciseIndex, groupSets[0].index)}
                            style={styles.headerIconButton}
                          />
                        </View>
                      </View>
                      
                      {/* Render each superset in the group */}
                      {groupSets.map(({ set: supersetSet, index }) => {
                        const supersetPair = supersetSet.supersetPair!;
                        return (
                          <View key={index} style={styles.supersetMainRow}>
                            {/* Set Number */}
                            <View style={styles.supersetSetNumber}>
                              <Text style={styles.supersetSetNumberText}>{index + 1}</Text>
                            </View>
                            
                            {/* Two Exercise Columns */}
                            <View style={styles.supersetContentRow}>
                              {/* Left Column - Exercise 1 */}
                              <View style={styles.supersetExerciseColumn}>
                                <Text style={styles.supersetExerciseTitle} numberOfLines={1}>
                                  {abbreviateExerciseName(exercise.name)}
                                </Text>
                                <View style={styles.supersetInputRow}>
                                  <View style={styles.supersetInputWrapper}>
                                    <Text style={styles.supersetInputLabel}>{weightUnit}</Text>
                                    <RNTextInput
                                      value={supersetSet.weight}
                                      onChangeText={(text) => updateSet(exerciseIndex, index, 'weight', text)}
                                      style={styles.supersetInputBox}
                                      keyboardType="decimal-pad"
                                      placeholder="0"
                                      placeholderTextColor={COLORS.textLight}
                                    />
                                  </View>
                                  <View style={styles.supersetInputWrapper}>
                                    <Text style={styles.supersetInputLabel}>Reps</Text>
                                    <RNTextInput
                                      value={supersetSet.reps}
                                      onChangeText={(text) => updateSet(exerciseIndex, index, 'reps', text)}
                                      style={styles.supersetInputBox}
                                      keyboardType="number-pad"
                                      placeholder="0"
                                      placeholderTextColor={COLORS.textLight}
                                    />
                                  </View>
                                </View>
                              </View>
                              
                              {/* Right Column - Exercise 2 */}
                              <View style={styles.supersetExerciseColumn}>
                                <Text style={styles.supersetExerciseTitle} numberOfLines={1}>
                                  {abbreviateExerciseName(supersetPair.exerciseName)}
                                </Text>
                                <View style={styles.supersetInputRow}>
                                  <View style={styles.supersetInputWrapper}>
                                    <Text style={styles.supersetInputLabel}>{weightUnit}</Text>
                                    <RNTextInput
                                      value={supersetPair.weight}
                                      onChangeText={(text) => updateSupersetPair(exerciseIndex, index, 'weight', text)}
                                      style={styles.supersetInputBox}
                                      keyboardType="decimal-pad"
                                      placeholder="0"
                                      placeholderTextColor={COLORS.textLight}
                                    />
                                  </View>
                                  <View style={styles.supersetInputWrapper}>
                                    <Text style={styles.supersetInputLabel}>Reps</Text>
                                    <RNTextInput
                                      value={supersetPair.reps}
                                      onChangeText={(text) => updateSupersetPair(exerciseIndex, index, 'reps', text)}
                                      style={styles.supersetInputBox}
                                      keyboardType="number-pad"
                                      placeholder="0"
                                      placeholderTextColor={COLORS.textLight}
                                    />
                                  </View>
                                </View>
                              </View>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  );

                  i = j; // Skip to next group
                } else {
                  // Render standard set
                  // IMPORTANT: Capture the current value of i in a const to avoid closure issues
                  const currentIndex = i;
                  rendered.push(
                    <View key={`standard-${currentIndex}`} style={styles.setRowContainer}>
                      <View style={styles.setRow}>
                        <View style={styles.setNumber}>
                          <Text style={styles.setNumberText}>{currentIndex + 1}</Text>
                        </View>
                        <View style={styles.setInputs}>
                          {renderSetInputs(exercise, exerciseIndex, set, currentIndex)}
                        </View>
                        <View style={styles.setIcons}>
                          <IconButton
                            icon="note-text"
                            size={18}
                            iconColor={COLORS.primary}
                            onPress={() => {
                              console.log(`[NOTES CLICK] Clicked notes for exerciseIndex=${exerciseIndex}, setIndex=${currentIndex}`);
                              console.log(`[NOTES CLICK] Total sets in exercise:`, exercise.sets.length);
                              console.log(`[NOTES CLICK] Set exists at index ${currentIndex}:`, !!exercise.sets[currentIndex]);
                              console.log(`[NOTES CLICK] Set type:`, exercise.sets[currentIndex]?.setType);
                              
                              if (currentIndex >= 0 && currentIndex < exercise.sets.length) {
                                setCurrentExerciseIndex(exerciseIndex);
                                setCurrentSetIndex(currentIndex);
                                setNotesModalVisible(true);
                              } else {
                                console.error(`[NOTES CLICK] Invalid index ${currentIndex} for array length ${exercise.sets.length}`);
                                alert(`Error: Invalid set index. Please refresh the page.`);
                              }
                            }}
                            style={styles.setIconButton}
                          />
                          {exercise.sets.length > 1 && (
                            <IconButton
                              icon="close"
                              size={18}
                              iconColor={COLORS.textLight}
                              onPress={() => removeSet(exerciseIndex, currentIndex)}
                              style={styles.setIconButton}
                            />
                          )}
                        </View>
                      </View>
                    </View>
                  );

                  i++; // Move to next set
                }
              }

              return rendered;
            };

            return (
              <Card key={exerciseIndex} style={styles.exerciseCard}>
                {/* Exercise Header */}
                <View style={styles.exerciseHeader}>
                  <View style={styles.exerciseNameContainer}>
                    {/* Show play icon if exercise has video - LEFT of exercise name */}
                    {exerciseDataMap.get(exercise.name)?.video && (
                      <TouchableOpacity
                        onPress={() => {
                          const exData = exerciseDataMap.get(exercise.name);
                          if (exData?.video) {
                            setSelectedVideoUrl(exData.video.video_url);
                            setSelectedExerciseName(exercise.name);
                            setVideoModalVisible(true);
                          }
                        }}
                        style={{ paddingLeft: 8, paddingRight: 6 }}
                      >
                        <Icon
                          source="play-circle"
                          size={24}
                          color={COLORS.primary}
                        />
                      </TouchableOpacity>
                    )}
                    <View style={{ flex: 1 }}>
                      <ExercisePicker
                        value={exercise.name}
                        onChange={(name, type) => updateExerciseName(exerciseIndex, name, type)}
                        placeholder="Select exercise"
                      />
                    </View>
                  </View>
                  
                  <IconButton
                    icon="close"
                    size={20}
                    iconColor={COLORS.textLight}
                    onPress={() => removeExercise(exerciseIndex)}
                  />
                </View>

                {/* Render all sets */}
                {renderSets()}

                {/* Add Set, Special Set, and Rest Timer Row */}
                <View style={styles.addSetRow}>
                  <TouchableOpacity
                    style={styles.addSetButton}
                    onPress={() => addSet(exerciseIndex)}
                  >
                    <Text style={styles.addSetButtonText}>
                      {exercise.exerciseType === 'CARDIO' ? '+ Split' : '+ Set'}
                    </Text>
                  </TouchableOpacity>
                  
                  {/* ONLY show +Mod button for RESISTANCE exercises */}
                  {(exercise.exerciseType || 'RESISTANCE') === 'RESISTANCE' && (
                    <TouchableOpacity
                      style={styles.addModButton}
                      onPress={() => {
                        setCurrentExerciseIndex(exerciseIndex);
                        setCurrentSetIndex(null); // Not modifying existing set
                        setModifierModalVisible(true);
                      }}
                    >
                      <Text style={styles.addModButtonText}>+ Mod</Text>
                    </TouchableOpacity>
                  )}
                  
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

        {/* Save Button */}
        <View style={styles.footer}>
          <RedGradientButton
            onPress={handleSave}
            title={saving ? 'Completing...' : 'Complete Workout'}
            loading={saving}
            disabled={saving}
            style={styles.saveButton}
          />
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
          setCurrentSetIndex(null);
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
          currentExerciseIndex !== null && currentSetIndex !== null && 
          exercises[currentExerciseIndex]?.sets[currentSetIndex]?.notes
            ? exercises[currentExerciseIndex].sets[currentSetIndex].notes
            : ''
        }
        exerciseName={
          currentExerciseIndex !== null ? exercises[currentExerciseIndex]?.name || 'Exercise' : 'Exercise'
        }
      />

      <WorkoutAdviceModal
        visible={workoutAdviceVisible}
        onDismiss={() => setWorkoutAdviceVisible(false)}
        workoutName={workoutName}
      />

      <ExerciseVideoModal
        visible={videoModalVisible}
        videoUrl={selectedVideoUrl}
        exerciseName={selectedExerciseName}
        onClose={() => {
          setVideoModalVisible(false);
          setSelectedVideoUrl(null);
          setSelectedExerciseName('');
        }}
      />

      {/* Save as Template Confirmation Dialog */}
      <Portal>
        <Dialog
          visible={saveTemplateDialogVisible}
          onDismiss={() => setSaveTemplateDialogVisible(false)}
          style={{ backgroundColor: COLORS.white }}
        >
          <Dialog.Title>Save as Template</Dialog.Title>
          <Dialog.Content>
            <Text style={{ color: COLORS.textSecondary }}>
              Would you like to save this workout to your templates? You can use it to quickly start workouts in the future.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button 
              textColor={COLORS.textSecondary}
              onPress={() => setSaveTemplateDialogVisible(false)}
            >
              Cancel
            </Button>
            <Button
              textColor={COLORS.primary}
              onPress={() => {
                setSaveTemplateDialogVisible(false);
                handleSaveAsTemplate();
              }}
            >
              Save
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Upgrade Modal for Template Limit */}
      <UpgradeModal
        visible={upgradeModalVisible}
        onClose={() => setUpgradeModalVisible(false)}
        title="Workout Template Limit Reached"
        message="Free users can save up to 3 workout templates. Upgrade to Premium for unlimited templates!"
        features={[
          'Unlimited workout templates',
          'RepSetGo professional workouts',
          'Advanced training programs',
          'Exercise progression tracking',
          'AI smart goal suggestions',
          'Unlimited recipe storage',
        ]}
        source="workout_templates"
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
    flexDirection: 'row',
    alignItems: 'center',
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
  cardioInputsContainer: {
    flex: 1,
    flexDirection: 'column',
    width: '100%',
  },
  cardioInputRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 8,
  },
  cardioInputHalf: {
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
  addModButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  addModButtonText: {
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
  supersetMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    backgroundColor: COLORS.white,
  },
  supersetSetNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginTop: 20,
  },
  supersetSetNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  supersetContentRow: {
    flex: 1,
    flexDirection: 'row',
  },
  supersetExerciseColumn: {
    flex: 1,
    paddingHorizontal: 4,
  },
  supersetExerciseTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  supersetInputRow: {
    flexDirection: 'row',
    gap: 6,
  },
  supersetInputWrapper: {
    flex: 1,
  },
  supersetInputLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 4,
    textAlign: 'center',
  },
  supersetInputBox: {
    height: 40,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 8,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.white,
    textAlign: 'center',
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
    backgroundColor: `${COLORS.primary}10`,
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
