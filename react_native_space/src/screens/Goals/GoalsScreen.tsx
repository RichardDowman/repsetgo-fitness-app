import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, TextInput, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';

export const GoalsScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [weeklyGoal, setWeeklyGoal] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadUser();
    }, [])
  );

  const loadUser = async () => {
    try {
      const userData = await apiService.getUserProfile();
      setUser(userData);
      setWeeklyGoal(String(userData.weekly_workout_goal || 3));
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUser();
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const goal = parseInt(weeklyGoal) || 3;
      await apiService.updateProfile({ weekly_workout_goal: goal });
      loadUser();
      alert('Goal updated successfully!');
    } catch (error) {
      console.error('Error saving goal:', error);
      alert('Failed to save goal');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const currentStreak = user?.current_streak || 0;
  const longestStreak = user?.longest_streak || 0;
  const weeklyWorkoutGoal = user?.weekly_workout_goal || 3;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Goals & Streaks</Text>
        <Text style={styles.subtitle}>Set weekly goals and track your consistency</Text>

        <Card style={styles.streakCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Your Streaks</Text>
            <View style={styles.streakRow}>
              <View style={styles.streakItem}>
                <Text style={styles.streakValue}>{currentStreak}</Text>
                <Text style={styles.streakLabel}>Current Streak</Text>
              </View>
              <View style={styles.streakItem}>
                <Text style={styles.streakValue}>{longestStreak}</Text>
                <Text style={styles.streakLabel}>Longest Streak</Text>
              </View>
            </View>
            <Text style={styles.streakInfo}>
              Complete a workout each day to build your streak!
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.goalCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Weekly Workout Goal</Text>
            <Text style={styles.goalDescription}>
              How many workouts do you want to complete per week?
            </Text>

            <TextInput
              label="Workouts per week"
              value={weeklyGoal}
              onChangeText={setWeeklyGoal}
              keyboardType="number-pad"
              style={styles.input}
            />

            <Button
              mode="contained" textColor="white"
              onPress={handleSave}
              loading={saving}
              disabled={saving}
              style={styles.saveButton}
              buttonColor={COLORS.primary}
              textColor="white"
            >
              Save Goal
            </Button>

            <Text style={styles.currentGoal}>
              Current goal: {weeklyWorkoutGoal} workouts/week
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.cardTitle}>Tips for Success</Text>
            <Text style={styles.tipText}>- Schedule your workouts like appointments</Text>
            <Text style={styles.tipText}>- Start with achievable goals</Text>
            <Text style={styles.tipText}>- Track your progress regularly</Text>
            <Text style={styles.tipText}>- Celebrate small wins</Text>
            <Text style={styles.tipText}>- Stay consistent over time</Text>
          </Card.Content>
        </Card>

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
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  streakCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  streakRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  streakItem: {
    alignItems: 'center',
  },
  streakValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  streakLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  streakInfo: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  goalCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  goalDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  saveButton: {
    marginBottom: 12,
  },
  currentGoal: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  tipsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  tipText: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
});
