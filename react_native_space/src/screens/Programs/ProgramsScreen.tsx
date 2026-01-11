import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert, Platform } from 'react-native';
import { Text, Card, ActivityIndicator, Chip, Button } from 'react-native-paper';
import { GradientButton } from '../../components/common/GradientButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { formatTag } from '../../utils/formatters';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { UPGRADE_MESSAGES } from '../../constants/upgradeMessages';

type ProgramsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProgramsScreen: React.FC = () => {
  const navigation = useNavigation<ProgramsScreenNavigationProp>();
  const { canAccessPrograms, refreshStatus, refreshLimits } = useSubscription();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [programs, setPrograms] = useState<any[]>([]);
  const [userPrograms, setUserPrograms] = useState<any[]>([]);
  const [todaysWorkout, setTodaysWorkout] = useState<any>(null);
  const [todayWorkoutLoading, setTodayWorkoutLoading] = useState(true);
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      console.log('[ProgramsScreen] Screen focused - refreshing subscription...');
      refreshStatus();
      refreshLimits();
      loadData();
    }, [refreshStatus, refreshLimits])
  );

  const loadData = async () => {
    try {
      const [allPrograms, enrolled] = await Promise.all([
        apiService.getWorkoutPrograms(),
        apiService.getUserPrograms(),
      ]);
      setPrograms(allPrograms || []);
      setUserPrograms(enrolled || []);

      // If user is enrolled in a program, fetch today's workout
      if (enrolled && enrolled.length > 0) {
        try {
          console.log('📋 Fetching today\'s workout...');
          const todayData = await apiService.getTodaysWorkout();
          console.log('📋 Today\'s workout data:', todayData);
          setTodaysWorkout(todayData);
        } catch (err) {
          console.log('No workout for today or error fetching:', err);
          setTodaysWorkout(null);
        }
      }
    } catch (error) {
      console.error('Error loading programs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setTodayWorkoutLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const isEnrolled = (programId: string) => {
    return userPrograms.some((up) => up.program_id === programId);
  };

  const handleStartWorkout = () => {
    if (!todaysWorkout) return;

    console.log('🏋️ Starting workout with data:', todaysWorkout);

    // Calculate estimated duration
    const estimatedDuration = estimateWorkoutTime(todaysWorkout.exercises || []);

    // Navigate to NewWorkout screen with pre-filled exercises
    // IMPORTANT: NewWorkoutScreen expects weight/reps as strings, not numbers
    // Handle different exercise types: RESISTANCE, CARDIO, STRETCHING
    const workoutData = {
      name: todaysWorkout.name,
      duration_min: estimatedDuration,
      user_preferences: todaysWorkout.user_preferences || {
        weight_unit: 'kg',
        distance_unit: 'km',
      },
      exercises: (todaysWorkout.exercises || []).map((ex: any) => {
        const exerciseType = ex.type || 'RESISTANCE';
        
        return {
          name: ex.name,
          type: exerciseType,
          category: ex.category || 'strength',
          sets: Array.isArray(ex.sets) 
            ? ex.sets.map((set: any) => {
                if (exerciseType === 'CARDIO') {
                  return {
                    duration: String(set.duration || 0),
                    distance: String(set.distance || 0),
                    speed: String(set.speed || 0),
                    resistance_or_incline: String(set.resistance_or_incline || 0),
                    notes: '',
                  };
                } else if (exerciseType === 'STRETCHING') {
                  return {
                    duration: String(set.duration || 0),
                    distance: String(set.duration || 0), // Set hold time same as duration initially
                    notes: '',
                  };
                } else {
                  // RESISTANCE
                  return {
                    weight: String(set.target_weight || 0),
                    reps: String(set.target_reps || 0),
                    notes: '',
                    setType: set.set_type || 'standard',
                  };
                }
              })
            : [],
        };
      }),
    };

    console.log('🏋️ Navigating with workout data (duration:', estimatedDuration, 'min):', workoutData);
    console.log('🏋️ User preferences:', workoutData.user_preferences);
    console.log('🏋️ DETAILED EXERCISE BREAKDOWN:');
    workoutData.exercises.forEach((ex: any, idx: number) => {
      console.log(`  Exercise ${idx}: ${ex.name} (${ex.type})`);
      console.log(`    Sets (${ex.sets.length}):`, JSON.stringify(ex.sets, null, 2));
    });
    navigation.navigate('NewWorkout', { template: workoutData });
  };

  const handleExitProgram = async () => {
    console.log('🚪 Exit Program button pressed');
    console.log('User programs:', userPrograms);
    
    // Use window.confirm for web, Alert.alert for mobile
    const confirmExit = Platform.OS === 'web' 
      ? window.confirm('Are you sure you want to exit this program? Your progress will be lost.')
      : await new Promise((resolve) => {
          Alert.alert(
            'Exit Program',
            'Are you sure you want to exit this program? Your progress will be lost.',
            [
              { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
              { text: 'Exit Program', style: 'destructive', onPress: () => resolve(true) },
            ]
          );
        });

    if (!confirmExit) {
      console.log('❌ User cancelled exit');
      return;
    }

    try {
      console.log('💥 Exiting program:', userPrograms[0]?.id);
      if (userPrograms[0]) {
        await apiService.exitProgram(userPrograms[0].id);
        console.log('✅ Program exited successfully');
        await loadData(); // Reload data to show all programs again
      }
    } catch (error) {
      console.error('❌ Error exiting program:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to exit program. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to exit program. Please try again.');
      }
    }
  };

  const estimateWorkoutTime = (exercises: any[]) => {
    if (!exercises) return 0;
    // Rough estimate: 3 min per set + 1 min per exercise
    const totalSets = exercises.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0);
    return Math.round(totalSets * 3 + exercises.length * 1);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // Gate check for premium access
  if (!canAccessPrograms) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.gateContainer}>
          <View style={styles.gateContent}>
            <Ionicons name="lock-closed" size={64} color={COLORS.primary} style={styles.gateIcon} />
            <Text style={styles.gateTitle}>Professional Programs</Text>
            <Text style={styles.gateMessage}>
              Access multi-week periodised programs with auto-calculated weights and progressive overload.
            </Text>
            <GradientButton
              onPress={() => setUpgradeModalVisible(true)}
              title="Upgrade to Premium"
              style={styles.gateButton}
            />
          </View>
          
          {/* Upgrade Modal */}
          <UpgradeModal
            visible={upgradeModalVisible}
            onClose={() => setUpgradeModalVisible(false)}
            title={UPGRADE_MESSAGES.programs.title}
            message={UPGRADE_MESSAGES.programs.message}
            features={UPGRADE_MESSAGES.programs.features}
            source="programs"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Your Training</Text>

        {/* TODAY'S WORKOUT CARD */}
        {todaysWorkout && userPrograms.length > 0 && (
          <View style={styles.todaySection}>
            <Card style={styles.todayCard}>
              <Card.Content>
                {/* Program Header */}
                <View style={styles.programBadge}>
                  <Ionicons name="fitness" size={16} color={COLORS.primary} />
                  <Text style={styles.programBadgeText}>
                    {userPrograms[0]?.program?.name || 'Your Program'}
                  </Text>
                </View>
                <Text style={styles.weekInfo}>
                  Week {todaysWorkout.week_number} • Day {todaysWorkout.day_number}
                </Text>

                {/* Workout Title */}
                <Text style={styles.todayTitle}>NEXT WORKOUT</Text>
                <Text style={styles.workoutName}>{todaysWorkout.name}</Text>

                {/* Exercise Preview */}
                <View style={styles.exerciseList}>
                  {todaysWorkout.exercises?.slice(0, 5).map((ex: any, idx: number) => {
                    const weightUnit = todaysWorkout.user_preferences?.weight_unit || 'kg';
                    const distanceUnit = todaysWorkout.user_preferences?.distance_unit || 'km';
                    const firstSet = ex.sets?.[0];
                    const exerciseType = ex.type || 'RESISTANCE';
                    
                    // Determine display text based on exercise type
                    let displayText = '';
                    let iconName: any = 'barbell';
                    
                    if (exerciseType === 'CARDIO') {
                      iconName = 'walk';
                      const duration = firstSet?.duration || 0;
                      const distance = firstSet?.distance || 0;
                      const minutes = Math.floor(duration / 60);
                      displayText = `${ex.name}: ${minutes} min @ ${distance} ${distanceUnit}`;
                    } else if (exerciseType === 'STRETCHING') {
                      iconName = 'body';
                      const duration = firstSet?.duration || 0;
                      displayText = `${ex.name}: ${duration}s hold`;
                    } else {
                      // RESISTANCE - only show if it has actual weight data
                      const weight = firstSet?.target_weight || 0;
                      if (weight > 0) {
                        displayText = `${ex.name}: ${ex.sets?.length || 0} sets @ ${weight} ${weightUnit}`;
                      } else {
                        // If no weight data, just show exercise name (e.g., bodyweight exercises in warm-up)
                        displayText = `${ex.name}: ${ex.sets?.length || 0} sets`;
                      }
                    }
                    
                    return (
                      <View key={idx} style={styles.exerciseItem}>
                        <Ionicons name={iconName} size={14} color={COLORS.textLight} />
                        <Text style={styles.exerciseText}>{displayText}</Text>
                      </View>
                    );
                  })}
                  {todaysWorkout.exercises?.length > 5 && (
                    <Text style={styles.moreExercises}>
                      + {todaysWorkout.exercises.length - 5} more exercises
                    </Text>
                  )}
                </View>

                {/* Estimated Time */}
                <View style={styles.timeEstimate}>
                  <Ionicons name="time-outline" size={18} color={COLORS.textLight} />
                  <Text style={styles.timeText}>
                    Est. {estimateWorkoutTime(todaysWorkout.exercises)} min
                  </Text>
                </View>

                {/* START WORKOUT Button */}
                <Button
                  mode="contained"
                  onPress={handleStartWorkout}
                  style={styles.startButton}
                  labelStyle={styles.startButtonText}
                  icon={() => <Ionicons name="play" size={20} color={COLORS.white} />}
                >
                  START WORKOUT
                </Button>
              </Card.Content>
            </Card>

            {/* Week Progress */}
            {userPrograms[0] && (
              <View style={styles.progressSection}>
                <Text style={styles.progressText}>
                  Progress: Week {userPrograms[0].current_week || 1} of{' '}
                  {userPrograms[0].program?.duration_weeks || 6}
                </Text>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${
                          ((userPrograms[0].current_week || 1) /
                            (userPrograms[0].program?.duration_weeks || 6)) *
                          100
                        }%`,
                      },
                    ]}
                  />
                </View>
              </View>
            )}
          </View>
        )}

        {/* Show "All Programs" ONLY if user is NOT enrolled */}
        {userPrograms.length === 0 && (
          <>
            <Text style={styles.sectionTitle}>All Programs</Text>
            {programs.map((program) => {
          const enrolled = isEnrolled(program.id);

          return (
            <TouchableOpacity
              key={program.id}
              onPress={() => {
                if (enrolled) {
                  // Already enrolled - go to program detail
                  navigation.navigate('ProgramDetail', { programId: program.id });
                } else {
                  // Not enrolled - go to assessment first
                  navigation.navigate('Assessment', { 
                    programId: program.id, 
                    programName: program.name 
                  });
                }
              }}
            >
              <Card style={styles.programCard}>
                <Card.Content>
                  <View style={styles.programHeader}>
                    <Text style={styles.programName}>{program.name}</Text>
                    <Chip style={styles.difficultyChip} textStyle={{ ...styles.chipText, color: COLORS.white }}>
                      {formatTag(program.difficulty)}
                    </Chip>
                  </View>
                  <Text style={styles.programDescription}>{program.description}</Text>
                  <View style={styles.programFooter}>
                    <Text style={styles.programMeta}>
                      {program.duration_weeks} weeks • {program.workouts_per_week}x/week
                    </Text>
                    {enrolled && <Text style={styles.enrolledLabel}>Enrolled</Text>}
                  </View>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          );
        })}
          </>
        )}

        {/* Exit Program Button - only show if enrolled */}
        {userPrograms.length > 0 && (
          <View style={styles.exitButtonContainer}>
            <Button
              mode="outlined"
              onPress={handleExitProgram}
              style={styles.exitButton}
              labelStyle={styles.exitButtonText}
              textColor="#ef4444"
            >
              Exit Program
            </Button>
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  todaySection: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  todayCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  programBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  programBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  weekInfo: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  todayTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
    letterSpacing: 1,
    marginBottom: 4,
  },
  workoutName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  exerciseList: {
    marginBottom: 16,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  exerciseText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
  },
  moreExercises: {
    fontSize: 13,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginTop: 4,
    marginLeft: 22,
  },
  timeEstimate: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginLeft: 6,
  },
  startButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressSection: {
    marginTop: 16,
  },
  progressText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  programCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  programHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  programName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  programDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  programFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  programMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  progress: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  enrolledLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  difficultyChip: {
    height: 24,
    backgroundColor: COLORS.primary,
  },
  enrolledChip: {
    height: 24,
    backgroundColor: '#34d399',
  },
  chipText: {
    fontSize: 11,
    marginVertical: 0,
    color: COLORS.white,
    fontWeight: '600',
  },
  exitButtonContainer: {
    marginHorizontal: 16,
    marginTop: 32,
    marginBottom: 16,
  },
  exitButton: {
    borderWidth: 0,
  },
  exitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  // Gate screen styles
  gateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  gateContent: {
    alignItems: 'center',
    maxWidth: 400,
  },
  gateIcon: {
    marginBottom: 24,
  },
  gateTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  gateMessage: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  gateButton: {
    minWidth: 200,
    borderRadius: 12,
  },
  gateButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
