import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  Dimensions,
} from 'react-native';
import { Text, Button, Card, Surface, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';
import Confetti from 'react-native-confetti';
import { Ionicons } from '@expo/vector-icons';
import { ShareButton } from '../../components/ShareButton';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'WorkoutCompletion'>;

const { width } = Dimensions.get('window');

const WorkoutCompletionScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp>();
  const { workout, workoutData, badges, goals, completedGoals, prs } = route.params as {
    workout?: any;
    workoutData?: any;
    badges?: any[];
    goals?: any[];
    completedGoals?: any[];
    prs?: boolean | any[];
  };
  
  // Support both old and new param formats
  const data = workout || workoutData;
  const achievedGoals = goals || completedGoals || [];
  const newBadges = badges || [];

  const [scaleAnim] = useState(new Animated.Value(0));
  const confettiRef = React.useRef<any>(null);

  useEffect(() => {
    // Start confetti
    if (confettiRef.current && Platform.OS !== 'web') {
      confettiRef.current.startConfetti();
      setTimeout(() => {
        confettiRef.current?.stopConfetti();
      }, 3000);
    }

    // Animate celebration
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 10,
      friction: 3,
      useNativeDriver: true,
    }).start();
  }, []);

  const totalVolume = data.exercises?.reduce((sum: number, ex: any) => {
    return sum + ex.sets.reduce((setSum: number, set: any) => {
      return setSum + (set.weight || 0) * (set.reps || 0);
    }, 0);
  }, 0) || 0;

  const totalSets = data.exercises?.reduce((sum: number, ex: any) => {
    return sum + ex.sets.length;
  }, 0) || 0;

  const getShareData = () => {
    const title = `${data.workoutName || data.name || 'Workout'} - Completed!`;
    const stats = [
      `${data.exercises?.length || 0} exercises`,
      `${totalSets} sets`,
      `${totalVolume.toFixed(0)}kg total volume`,
      `${data.duration || 60} minutes`,
    ];
    const message = `Just crushed a workout on RepSetGo!\n\n${title}\n\n${stats.join('\n')}\n\n#RepSetGo #FitnessGoals`;
    return { title, message };
  };

  return (
    <SafeAreaView style={styles.container}>
      {Platform.OS !== 'web' && (
        <Confetti ref={confettiRef} confettiCount={50} timeout={3} />
      )}

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Animated.View style={[styles.celebrationContainer, { transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.iconContainer}>
            <Ionicons name="trophy" size={80} color="#FFD700" />
          </View>
          <Text style={styles.celebrationTitle}>Workout Complete!</Text>
          <Text style={styles.celebrationSubtitle}>Great job crushing it today! 💪</Text>
        </Animated.View>

        {/* Workout Stats */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text style={styles.workoutName}>{workoutData.name}</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Ionicons name="barbell" size={32} color={COLORS.primary} />
                <Text style={styles.statValue}>{workoutData.exercises.length}</Text>
                <Text style={styles.statLabel}>Exercises</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="repeat" size={32} color={COLORS.primary} />
                <Text style={styles.statValue}>{totalSets}</Text>
                <Text style={styles.statLabel}>Sets</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="flash" size={32} color={COLORS.primary} />
                <Text style={styles.statValue}>{totalVolume.toFixed(0)}kg</Text>
                <Text style={styles.statLabel}>Volume</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="time" size={32} color={COLORS.primary} />
                <Text style={styles.statValue}>{workoutData.duration || 60}</Text>
                <Text style={styles.statLabel}>Minutes</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* New Badges */}
        {newBadges.length > 0 && (
          <Card style={styles.badgesCard}>
            <Card.Content>
              <View style={styles.celebrationHeader}>
                <Ionicons name="medal" size={28} color="#FFD700" />
                <Text style={styles.celebrationTitle}>New Badges Earned!</Text>
              </View>
              {newBadges.map((badge: any, index: number) => (
                <Surface key={index} style={styles.badgeItem}>
                  <View style={styles.badgeContent}>
                    <View style={styles.badgeIcon}>
                      <Text style={styles.badgeEmoji}>{badge.icon || '🏆'}</Text>
                    </View>
                    <View style={styles.badgeInfo}>
                      <Text style={styles.badgeName}>{badge.name}</Text>
                      <Text style={styles.badgeDescription}>{badge.description}</Text>
                    </View>
                  </View>
                </Surface>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* PRs Detected */}
        {prs && (Array.isArray(prs) ? prs.length > 0 : prs === true) && (
          <Card style={styles.prsCard}>
            <Card.Content>
              <View style={styles.celebrationHeader}>
                <Ionicons name="trophy" size={28} color="#FF6B35" />
                <Text style={styles.celebrationTitle}>Personal Records!</Text>
              </View>
              <Surface style={styles.prItem}>
                <Text style={styles.prText}>You set new personal records!</Text>
                <Text style={styles.prSubtext}>Check your Progress tab for details</Text>
              </Surface>
            </Card.Content>
          </Card>
        )}

        {/* Completed Goals */}
        {achievedGoals.length > 0 && (
          <Card style={styles.goalsCard}>
            <Card.Content>
              <View style={styles.celebrationHeader}>
                <Ionicons name="ribbon" size={28} color="#4CAF50" />
                <Text style={styles.celebrationTitle}>Goals Completed!</Text>
              </View>
              {achievedGoals.map((goal: any, index: number) => (
                <Surface key={index} style={styles.goalItem}>
                  <View style={styles.goalContent}>
                    <Text style={styles.goalText}>{goal.name || goal.type}</Text>
                    <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                  </View>
                </Surface>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Exercise Breakdown */}
        {data.exercises && data.exercises.length > 0 && (
          <Card style={styles.exercisesCard}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Exercise Breakdown</Text>
              {data.exercises.map((exercise: any, index: number) => (
                <Surface key={index} style={styles.exerciseItem}>
                  <Text style={styles.exerciseName}>{exercise.exerciseName || exercise.name}</Text>
                  <Text style={styles.exerciseDetails}>
                    {exercise.sets.length} sets × {exercise.sets[0]?.reps || 0} reps @ {exercise.sets[0]?.weight || 0}kg
                  </Text>
                </Surface>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <ShareButton
            title={getShareData().title}
            message={getShareData().message}
            style={styles.shareButton}
          />

          <Button
            mode="contained"
            onPress={() => navigation.navigate('App', { screen: 'Journal' })}
            style={styles.doneButton}
            labelStyle={styles.doneButtonLabel}
            icon="check"
          >
            Done
          </Button>

          <Button
            mode="outlined"
            onPress={() => navigation.navigate('App', { screen: 'Progress' })}
            style={styles.viewProgressButton}
            labelStyle={styles.viewProgressButtonLabel}
          >
            View Progress
          </Button>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  celebrationContainer: {
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  celebrationTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  celebrationSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  workoutName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  statItem: {
    alignItems: 'center',
    width: width / 5,
    marginBottom: 12,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  goalsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  goalsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginLeft: 8,
  },
  goalItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#FFF',
  },
  goalContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  exercisesCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  exerciseItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#F5F5F5',
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  exerciseDetails: {
    fontSize: 13,
    color: '#666',
  },
  actionsContainer: {
    paddingHorizontal: 16,
  },
  shareButton: {
    marginBottom: 12,
  },
  doneButton: {
    backgroundColor: COLORS.primary,
    marginBottom: 12,
    borderRadius: 8,
  },
  doneButtonLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewProgressButton: {
    borderColor: COLORS.primary,
    borderWidth: 2,
    borderRadius: 8,
  },
  viewProgressButtonLabel: {
    color: COLORS.primary,
    fontSize: 14,
  },
  // Celebration styles
  celebrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  celebrationTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
    color: COLORS.text,
  },
  // Badge styles
  badgesCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#FFF9E6',
    ...Platform.select({
      ios: {
        shadowColor: '#FFD700',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  badgeItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#FFF',
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  badgeEmoji: {
    fontSize: 28,
  },
  badgeInfo: {
    flex: 1,
  },
  badgeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  badgeDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    lineHeight: 18,
  },
  // PR styles
  prsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: '#FFE8E1',
    ...Platform.select({
      ios: {
        shadowColor: '#FF6B35',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  prItem: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#FFF',
  },
  prText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B35',
    marginBottom: 4,
  },
  prSubtext: {
    fontSize: 13,
    color: '#666',
  },
});

export default WorkoutCompletionScreen;
