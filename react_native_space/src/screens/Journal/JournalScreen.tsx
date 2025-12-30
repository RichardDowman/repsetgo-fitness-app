import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Text, FAB, Card, ActivityIndicator, Chip } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { Workout } from '../../types';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';
import { PlusIcon } from '../../components/TabIcons';
import { WorkoutSourceModal } from './WorkoutSourceModal';

type JournalScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const JournalScreen: React.FC = () => {
  const navigation = useNavigation<JournalScreenNavigationProp>();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sourceModalVisible, setSourceModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadWorkouts();
    }, [])
  );

  const handleWorkoutStart = (workout: any) => {
    setSourceModalVisible(false);
    if (!workout) {
      // Blank workout
      navigation.navigate('NewWorkout', {});
    } else if (workout.exercises && workout.difficulty) {
      // RepSetGo workout
      navigation.navigate('NewWorkout', { repsetgoWorkout: workout });
    } else {
      // Template workout
      navigation.navigate('NewWorkout', { template: workout });
    }
  };

  const loadWorkouts = async () => {
    try {
      const response = await apiService.getWorkouts();
      // Backend returns {workouts: [], total: number, page: number, limit: number}
      const workoutsArray = response?.workouts || response;
      setWorkouts(Array.isArray(workoutsArray) ? workoutsArray : []);
    } catch (error) {
      console.error('Error loading workouts:', error);
      setWorkouts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadWorkouts();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    
    return {
      dayName: `${day}/${month}`,  // dd/mm format
      dateNumber: year,             // yy format
    };
  };

  const groupWorkoutsByMonth = () => {
    if (!Array.isArray(workouts)) return [];
    
    const sorted = [...workouts].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    const grouped: { month: string; count: number; data: Workout[] }[] = [];
    
    sorted.forEach((workout) => {
      const date = new Date(workout.date);
      const monthYear = `${date.toLocaleString('default', { month: 'long' })} ${date.getFullYear()}`;
      
      const existingGroup = grouped.find(g => g.month === monthYear);
      if (existingGroup) {
        existingGroup.data.push(workout);
        existingGroup.count++;
      } else {
        grouped.push({ month: monthYear, count: 1, data: [workout] });
      }
    });

    return grouped;
  };

  const renderWorkoutCard = ({ item }: { item: Workout }) => {
    const dateInfo = formatDate(item.date);
    
    // Handle both camelCase and snake_case from backend
    const workoutName = (item as any).workoutName || item.workout_name || 'Workout';
    const exercises = item.exercises || [];

    return (
      <TouchableOpacity
        style={styles.workoutCard}
        onPress={() => {
          navigation.navigate('WorkoutDetail', { workoutId: item.id });
        }}
      >
        <View style={styles.workoutHeader}>
          <View style={styles.dateBox}>
            <Text style={styles.dateDay}>{dateInfo.dayName}</Text>
            <Text style={styles.dateNumber}>{dateInfo.dateNumber}</Text>
          </View>
          
          <View style={styles.workoutInfo}>
            <Text style={styles.workoutName}>{workoutName}</Text>
            <Text style={styles.workoutDuration}>{item.duration} min</Text>
          </View>
        </View>

        {exercises.length > 0 && (
          <View style={styles.exerciseList}>
            {exercises.slice(0, 5).map((exercise, index) => {
              const exerciseName = (exercise as any).exerciseName || exercise.exercise_name || 'Exercise';
              const setsCount = exercise.sets?.length || 0;
              return (
                <Text key={index} style={styles.exerciseName}>
                  {setsCount}x {exerciseName}
                </Text>
              );
            })}
            {exercises.length > 5 && (
              <Text style={styles.exerciseName}>
                +{exercises.length - 5} more exercises
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const groupedWorkouts = groupWorkoutsByMonth();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {groupedWorkouts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No Workouts Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start logging your workouts to track your progress
            </Text>
          </View>
        ) : (
          groupedWorkouts.map((group, groupIndex) => (
            <View key={groupIndex} style={styles.monthGroup}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthText}>{group.month}</Text>
                <Chip style={styles.countChip} textStyle={styles.countChipText}>
                  {group.count} Workout{group.count !== 1 ? 's' : ''}
                </Chip>
              </View>
              
              {group.data.map((workout) => (
                <View key={workout.id}>
                  {renderWorkoutCard({ item: workout })}
                </View>
              ))}
            </View>
          ))
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB
        icon={() => <PlusIcon color={COLORS.white} size={24} />}
        style={styles.fab}
        color={COLORS.white}
        onPress={() => setSourceModalVisible(true)}
      />

      <WorkoutSourceModal
        visible={sourceModalVisible}
        onClose={() => setSourceModalVisible(false)}
        onSelectWorkout={handleWorkoutStart}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthGroup: {
    marginBottom: 24,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  countChip: {
    backgroundColor: COLORS.background,
    height: 28,
  },
  countChipText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  workoutCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateBox: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dateDay: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dateNumber: {
    fontSize: 18,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 2,
  },
  workoutDuration: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  exerciseList: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  exerciseName: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.accent,
  },
});