import React, { useEffect, useState, useLayoutEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Text, Card, ActivityIndicator, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { Workout } from '../../types';
import { ShareButton } from '../../components/ShareButton';

type Props = NativeStackScreenProps<RootStackParamList, 'WorkoutDetail'>;

export const WorkoutDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { workoutId } = route.params;
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkout();
  }, [workoutId]);

  useLayoutEffect(() => {
    if (workout) {
      navigation.setOptions({
        headerRight: () => (
          <ShareButton
            type="workout"
            data={{
              id: workout.id,
              workout_name: (workout as any).workoutName || workout.workout_name || 'Workout',
              exercises: workout.exercises,
              duration: 60,
            }}
            iconName="share-variant"
            iconColor="white"
          />
        ),
      });
    }
  }, [navigation, workout]);

  const loadWorkout = async () => {
    try {
      const data = await apiService.getWorkout(workoutId);
      setWorkout(data);
    } catch (error) {
      console.error('Error loading workout:', error);
      Alert.alert('Error', 'Failed to load workout details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      'Delete Workout',
      'Are you sure you want to delete this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteWorkout(workoutId);
              Alert.alert('Success', 'Workout deleted');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete workout');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!workout) {
    return null;
  }

  // Handle both camelCase and snake_case
  const workoutName = (workout as any).workoutName || workout.workout_name || 'Workout';
  const bodyWeight = (workout as any).bodyWeight || workout.body_weight || 0;
  const exercises = workout.exercises || [];

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Workout Header */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.title}>{workoutName}</Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>Date</Text>
                <Text style={styles.statValue}>
                  {(() => {
                    const date = new Date(workout.date);
                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = String(date.getFullYear()).slice(-2);
                    return `${day}/${month}/${year}`;
                  })()}
                </Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>Duration</Text>
                <Text style={styles.statValue}>{workout.duration} min</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>Body Weight</Text>
                <Text style={styles.statValue}>{bodyWeight} kg</Text>
              </View>
            </View>
            {workout.notes && (
              <View style={styles.notesSection}>
                <Text style={styles.notesLabel}>Notes:</Text>
                <Text style={styles.notesText}>{workout.notes}</Text>
              </View>
            )}
          </Card.Content>
        </Card>

        {/* Exercises */}
        <Text style={styles.sectionTitle}>Exercises</Text>
        {exercises.map((exercise, exerciseIndex) => {
          const exerciseName = (exercise as any).exerciseName || exercise.exercise_name || 'Exercise';
          const sets = exercise.sets || [];
          
          return (
            <Card key={exerciseIndex} style={styles.exerciseCard}>
              <Card.Content>
                <Text style={styles.exerciseName}>{exerciseName}</Text>
                
                {/* Sets Table Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, { width: 40 }]}>Set</Text>
                  <Text style={[styles.tableHeaderText, { flex: 1 }]}>Weight</Text>
                  <Text style={[styles.tableHeaderText, { flex: 1 }]}>Reps</Text>
                </View>

                {/* Sets Rows */}
                {sets.map((set, setIndex) => (
                  <View key={setIndex} style={styles.tableRowContainer}>
                    <View style={styles.tableRow}>
                      <Text style={[styles.tableCell, { width: 40 }]}>{setIndex + 1}</Text>
                      <Text style={[styles.tableCell, { flex: 1 }]}>{set.weight} kg</Text>
                      <Text style={[styles.tableCell, { flex: 1 }]}>{set.reps}</Text>
                    </View>
                    {set.setType && set.setType !== 'standard' && (
                      <View style={styles.setTypeBadgeContainer}>
                        <Text style={styles.setTypeBadge}>
                          {set.setType === 'warmup' ? 'Warm-up' :
                           set.setType === 'dropset' ? 'Drop Set' :
                           set.setType === 'superset' ? 'Superset' :
                           set.setType === 'restpause' ? 'Rest-Pause' :
                           set.setType === 'cluster' ? 'Cluster' :
                           set.setType === 'amrap' ? 'AMRAP' :
                           set.setType}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </Card.Content>
            </Card>
          );
        })}

        {/* Delete Button */}
        <Button
          mode="outlined"
          onPress={handleDelete}
          textColor={COLORS.error}
          style={styles.deleteButton}
        >
          Delete Workout
        </Button>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  notesSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
    marginTop: 8,
  },
  exerciseCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tableHeaderText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  tableRowContainer: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  tableCell: {
    fontSize: 14,
    color: COLORS.text,
  },
  setTypeBadgeContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: COLORS.background,
  },
  setTypeBadge: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '500',
  },
  deleteButton: {
    marginTop: 24,
    borderColor: COLORS.error,
  },
});
