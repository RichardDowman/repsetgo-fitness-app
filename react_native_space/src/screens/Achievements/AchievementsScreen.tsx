import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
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
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    return { short: `${day} ${month}`, year };
  };

  const getIconForAchievement = (name: string) => {
    if (name.includes('Workout') || name.includes('workout')) return 'barbell';
    if (name.includes('PR') || name.includes('Record')) return 'trophy';
    if (name.includes('Streak')) return 'flame';
    if (name.includes('Join')) return 'person-add';
    return 'star';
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
        <Text style={styles.title}>Your Journey</Text>
        <Text style={styles.subtitle}>Major milestones and achievements</Text>

        {stats && (
          <Card style={styles.statsCard}>
            <Card.Content>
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

        {/* Vertical Timeline */}
        <View style={styles.timelineContainer}>
          {allAchievements.map((achievement, index) => {
            const unlocked = isUnlocked(achievement.id);
            const dateInfo = unlocked ? getUnlockedDate(achievement.id) : null;
            const icon = getIconForAchievement(achievement.name);
            const isLast = index === allAchievements.length - 1;

            return (
              <View key={achievement.id} style={styles.timelineItem}>
                {/* Date Box - Left Side */}
                <View style={styles.dateBoxContainer}>
                  <View style={[styles.dateBox, unlocked && styles.dateBoxUnlocked]}>
                    {dateInfo ? (
                      <>
                        <Text style={[styles.dateMonth, unlocked && styles.dateTextUnlocked]}>{dateInfo.short}</Text>
                        <Text style={[styles.dateYear, unlocked && styles.dateTextUnlocked]}>{dateInfo.year}</Text>
                      </>
                    ) : (
                      <Text style={styles.lockedDateText}>Locked</Text>
                    )}
                  </View>
                  <View style={styles.horizontalLineLeft} />
                </View>

                {/* Center Line with Circle */}
                <View style={styles.centerLineContainer}>
                  <View style={[styles.circle, unlocked ? styles.circleUnlocked : styles.circleLocked]}>
                    <Ionicons name={icon as any} size={18} color={unlocked ? COLORS.white : COLORS.textLight} />
                  </View>
                  {!isLast && <View style={styles.verticalLine} />}
                </View>

                {/* Achievement Box - Right Side */}
                <View style={styles.achievementBoxContainer}>
                  <View style={styles.horizontalLineRight} />
                  <View style={[styles.achievementBox, unlocked && styles.achievementBoxUnlocked, !unlocked && styles.achievementBoxLocked]}>
                    <Text style={[styles.achievementName, !unlocked && styles.lockedAchievementName]}>
                      {achievement.name}
                    </Text>
                    <Text style={[styles.achievementDescription, !unlocked && styles.lockedAchievementDescription]}>
                      {achievement.description}
                    </Text>
                  </View>
                </View>
              </View>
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
    fontSize: 14,
    color: COLORS.textLight,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    backgroundColor: COLORS.white,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 4,
  },
  // Timeline styles
  timelineContainer: {
    paddingHorizontal: 8,
    paddingTop: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 100,
    marginBottom: 24,
  },
  // Left side: Date box
  dateBoxContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  dateBox: {
    backgroundColor: '#E8EAF6',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  dateBoxUnlocked: {
    backgroundColor: COLORS.primary,
  },
  dateMonth: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  dateYear: {
    fontSize: 11,
    color: COLORS.primary,
    marginTop: 2,
  },
  dateTextUnlocked: {
    color: COLORS.white,
  },
  lockedDateText: {
    fontSize: 11,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
  horizontalLineLeft: {
    width: 16,
    height: 2,
    backgroundColor: COLORS.primary,
  },
  // Center: Vertical line with circles
  centerLineContainer: {
    width: 50,
    alignItems: 'center',
    position: 'relative',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    zIndex: 2,
  },
  circleUnlocked: {
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  circleLocked: {
    backgroundColor: COLORS.white,
    borderWidth: 3,
    borderColor: '#E0E0E0',
  },
  verticalLine: {
    position: 'absolute',
    top: 40,
    width: 3,
    height: 84,
    backgroundColor: COLORS.primary,
    zIndex: 1,
  },
  // Right side: Achievement box
  achievementBoxContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  horizontalLineRight: {
    width: 16,
    height: 2,
    backgroundColor: COLORS.primary,
  },
  achievementBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 12,
    marginLeft: 0,
  },
  achievementBoxUnlocked: {
    backgroundColor: COLORS.primary,
  },
  achievementBoxLocked: {
    backgroundColor: '#F5F5F5',
  },
  achievementName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 4,
  },
  lockedAchievementName: {
    color: COLORS.textLight,
  },
  achievementDescription: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.9,
  },
  lockedAchievementDescription: {
    color: COLORS.textLight,
  },
});
