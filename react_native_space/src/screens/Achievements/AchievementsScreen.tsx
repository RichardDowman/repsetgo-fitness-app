import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, ActivityIndicator, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';

export const AchievementsScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [allAchievements, setAllAchievements] = useState<any[]>([]);
  const [userAchievements, setUserAchievements] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const [achievements, userUnlocked, userStats] = await Promise.all([
        apiService.getAchievements(),
        apiService.getUserAchievements(),
        apiService.getAchievementStats(),
      ]);
      setAllAchievements(achievements || []);
      setUserAchievements(userUnlocked || []);
      setStats(userStats || {});
    } catch (error) {
      console.error('Error loading achievements:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const isUnlocked = (achievementId: string) => {
    return userAchievements.some((ua) => ua.achievement_id === achievementId);
  };

  const getUnlockedDate = (achievementId: string) => {
    const userAchievement = userAchievements.find((ua) => ua.achievement_id === achievementId);
    if (!userAchievement) return null;
    const date = new Date(userAchievement.unlocked_at);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Achievements</Text>
        <Text style={styles.subtitle}>Unlock achievements by completing workouts and hitting PRs</Text>

        {stats && (
          <Card style={styles.statsCard}>
            <Card.Content>
              <Text style={styles.statsTitle}>Your Stats</Text>
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats.totalWorkouts || 0}</Text>
                  <Text style={styles.statLabel}>Workouts</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats.totalPRs || 0}</Text>
                  <Text style={styles.statLabel}>PRs</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats.currentStreak || 0}</Text>
                  <Text style={styles.statLabel}>Day Streak</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats.totalPoints || 0}</Text>
                  <Text style={styles.statLabel}>Points</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        <View style={styles.achievementsContainer}>
          {allAchievements.map((achievement) => {
            const unlocked = isUnlocked(achievement.id);
            const unlockedDate = getUnlockedDate(achievement.id);

            return (
              <Card key={achievement.id} style={[styles.achievementCard, !unlocked && styles.lockedCard]}>
                <Card.Content>
                  <View style={styles.achievementHeader}>
                    <Text style={[styles.achievementName, !unlocked && styles.lockedText]}>
                      {achievement.name}
                    </Text>
                    {unlocked && (
                      <Chip style={styles.unlockedChip} textStyle={{ ...styles.chipText, color: COLORS.white }}>
                        Unlocked
                      </Chip>
                    )}
                  </View>
                  <Text style={[styles.achievementDescription, !unlocked && styles.lockedText]}>
                    {achievement.description}
                  </Text>
                  <View style={styles.achievementFooter}>
                    <Text style={[styles.points, !unlocked && styles.lockedText]}>
                      +{achievement.points} points
                    </Text>
                    {unlockedDate && <Text style={styles.unlockedDate}>{unlockedDate}</Text>}
                  </View>
                </Card.Content>
              </Card>
            );
          })}
        </View>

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
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  achievementsContainer: {
    paddingHorizontal: 16,
  },
  achievementCard: {
    backgroundColor: COLORS.white,
    marginBottom: 12,
  },
  lockedCard: {
    opacity: 0.6,
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  achievementName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  lockedText: {
    color: COLORS.textLight,
  },
  achievementDescription: {
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 8,
  },
  achievementFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  points: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  unlockedDate: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  unlockedChip: {
    height: 24,
    backgroundColor: COLORS.primary,
  },
  chipText: {
    fontSize: 11,
    marginVertical: 0,
    color: COLORS.white,
    fontWeight: '600',
  },
});
