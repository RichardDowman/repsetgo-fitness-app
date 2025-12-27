import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  TextInput,
  ProgressBar,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';

export const GoalsScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [weeklyGoal, setWeeklyGoal] = useState('3');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [workoutsThisWeek, setWorkoutsThisWeek] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
      setWeeklyGoal(String(profile.weekly_workout_goal || 3));
      
      // Calculate workouts this week
      const workouts = await apiService.getWorkouts();
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      
      const thisWeek = workouts.filter((w: any) => {
        const workoutDate = new Date(w.date);
        return workoutDate >= startOfWeek;
      });
      
      setWorkoutsThisWeek(thisWeek.length);
    } catch (error) {
      console.error('Failed to load goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGoal = async () => {
    const goalNum = parseInt(weeklyGoal);
    if (isNaN(goalNum) || goalNum < 1 || goalNum > 7) {
      Alert.alert('Error', 'Please enter a valid number between 1 and 7');
      return;
    }

    try {
      setLoading(true);
      await apiService.updateUserProfile({
        weekly_workout_goal: goalNum,
      });
      Alert.alert('Success', 'Weekly goal updated!');
      loadData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update goal');
    } finally {
      setLoading(false);
    }
  };

  const goal = parseInt(weeklyGoal) || 3;
  const progress = Math.min(workoutsThisWeek / goal, 1);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Weekly Goals</Text>

        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.progressHeader}>
              <Ionicons name="target" size={32} color={COLORS.primary} />
              <View style={styles.progressText}>
                <Text style={styles.progressTitle}>This Week</Text>
                <Text style={styles.progressSubtitle}>
                  {workoutsThisWeek} of {goal} workouts completed
                </Text>
              </View>
            </View>
            
            <ProgressBar
              progress={progress}
              color={progress >= 1 ? COLORS.success : COLORS.primary}
              style={styles.progressBar}
            />
            
            {progress >= 1 && (
              <View style={styles.successBanner}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                <Text style={styles.successText}>Goal achieved!</Text>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Set Weekly Goal</Text>
            <Text style={styles.cardSubtitle}>
              How many workouts do you want to complete each week?
            </Text>
            
            <TextInput
              value={weeklyGoal}
              onChangeText={setWeeklyGoal}
              keyboardType="number-pad"
              mode="outlined"
              label="Workouts per week"
              style={styles.input}
            />
            
            <Button
              mode="contained"
              onPress={handleSaveGoal}
              loading={loading}
              disabled={loading}
              style={styles.button}
              buttonColor={COLORS.primary}
              textColor="white"
            >
              Save Goal
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Streak Stats</Text>
            <View style={styles.statRow}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{userProfile?.current_streak || 0}</Text>
                <Text style={styles.statLabel}>Current Streak</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{userProfile?.longest_streak || 0}</Text>
                <Text style={styles.statLabel}>Best Streak</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  progressText: {
    flex: 1,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  progressSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  progressBar: {
    height: 12,
    borderRadius: 6,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.success,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'white',
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
});
