import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  TextInput,
  Button,
  Text,
  Card,
  Checkbox,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

type NewWorkoutScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'NewWorkout'
>;

export const NewWorkoutScreen: React.FC = () => {
  const navigation = useNavigation<NewWorkoutScreenNavigationProp>();
  const [workoutName, setWorkoutName] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bodyWeight, setBodyWeight] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState([
    { name: '', sets: [{ reps: '', weight: '', isPB: false }] },
  ]);
  const [loading, setLoading] = useState(false);

  const addExercise = () => {
    setExercises([
      ...exercises,
      { name: '', sets: [{ reps: '', weight: '', isPB: false }] },
    ]);
  };

  const addSet = (exerciseIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets.push({ reps: '', weight: '', isPB: false });
    setExercises(newExercises);
  };

  const updateExerciseName = (index: number, name: string) => {
    const newExercises = [...exercises];
    newExercises[index].name = name;
    setExercises(newExercises);
  };

  const updateSet = (
    exerciseIndex: number,
    setIndex: number,
    field: 'reps' | 'weight',
    value: string
  ) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets[setIndex][field] = value;
    setExercises(newExercises);
  };

  const togglePB = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets[setIndex].isPB =
      !newExercises[exerciseIndex].sets[setIndex].isPB;
    setExercises(newExercises);
  };

  const handleSubmit = async () => {
    if (!workoutName.trim()) {
      Alert.alert('Error', 'Please enter a workout name');
      return;
    }

    if (exercises.length === 0 || !exercises[0].name.trim()) {
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    setLoading(true);
    try {
      const workoutData = {
        workout_name: workoutName,
        date: date.toISOString(),
        body_weight: parseFloat(bodyWeight) || 0,
        duration: parseInt(duration) || 0,
        notes: notes || undefined,
        exercises: exercises
          .filter((ex) => ex.name.trim())
          .map((ex) => ({
            exercise_name: ex.name,
            is_pb: ex.sets.some((s) => s.isPB),
            sets: ex.sets
              .filter((s) => s.reps && s.weight)
              .map((s) => ({
                reps: parseInt(s.reps),
                weight: parseFloat(s.weight),
                is_pb: s.isPB,
              })),
          })),
      };

      await apiService.createWorkout(workoutData);
      Alert.alert('Success', 'Workout logged successfully!');
      navigation.goBack();
    } catch (error) {
      console.error('Error creating workout:', error);
      Alert.alert('Error', 'Failed to log workout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Log New Workout</Text>

          <Card style={styles.card}>
            <Card.Content>
              <TextInput
                label="Workout Name *"
                value={workoutName}
                onChangeText={setWorkoutName}
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <Button
                mode="outlined"
                onPress={() => setShowDatePicker(true)}
                style={styles.dateButton}
              >
                Date: {date.toLocaleDateString()}
              </Button>

              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setDate(selectedDate);
                  }}
                />
              )}

              <TextInput
                label="Body Weight (kg)"
                value={bodyWeight}
                onChangeText={setBodyWeight}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <TextInput
                label="Duration (minutes)"
                value={duration}
                onChangeText={setDuration}
                keyboardType="numeric"
                mode="outlined"
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <TextInput
                label="Notes"
                value={notes}
                onChangeText={setNotes}
                mode="outlined"
                multiline
                numberOfLines={3}
                style={styles.input}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />
            </Card.Content>
          </Card>

          <Text style={styles.sectionTitle}>Exercises</Text>

          {exercises.map((exercise, exerciseIndex) => (
            <Card key={exerciseIndex} style={styles.card}>
              <Card.Content>
                <Text style={styles.exerciseLabel}>Exercise {exerciseIndex + 1}</Text>

                <TextInput
                  label="Exercise Name *"
                  value={exercise.name}
                  onChangeText={(text) => updateExerciseName(exerciseIndex, text)}
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />

                {exercise.sets.map((set, setIndex) => (
                  <View key={setIndex} style={styles.setRow}>
                    <Text style={styles.setText}>Set {setIndex + 1}:</Text>
                    <TextInput
                      label="Reps"
                      value={set.reps}
                      onChangeText={(text) =>
                        updateSet(exerciseIndex, setIndex, 'reps', text)
                      }
                      keyboardType="numeric"
                      mode="outlined"
                      style={styles.setInput}
                      dense
                    />
                    <TextInput
                      label="Weight"
                      value={set.weight}
                      onChangeText={(text) =>
                        updateSet(exerciseIndex, setIndex, 'weight', text)
                      }
                      keyboardType="numeric"
                      mode="outlined"
                      style={styles.setInput}
                      dense
                    />
                    <Checkbox
                      status={set.isPB ? 'checked' : 'unchecked'}
                      onPress={() => togglePB(exerciseIndex, setIndex)}
                    />
                    <Text>PB</Text>
                  </View>
                ))}

                <Button
                  mode="text"
                  onPress={() => addSet(exerciseIndex)}
                  style={styles.addButton}
                >
                  + Add Set
                </Button>
              </Card.Content>
            </Card>
          ))}

          <Button
            mode="outlined"
            onPress={addExercise}
            style={styles.addExerciseButton}
            textColor={COLORS.primary}
          >
            + Add Exercise
          </Button>

          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
            buttonColor={COLORS.accent}
          >
            Log Workout
          </Button>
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
    marginBottom: 16,
  },
  card: {
    borderRadius: 12,
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  dateButton: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 12,
  },
  exerciseLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  setText: {
    fontSize: 14,
    color: COLORS.text,
    width: 50,
  },
  setInput: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  addButton: {
    marginTop: 8,
  },
  addExerciseButton: {
    marginBottom: 16,
    borderColor: COLORS.primary,
  },
  submitButton: {
    paddingVertical: 8,
    marginBottom: 32,
  },
});
