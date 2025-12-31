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
                {/* Date Box */}
                <View style={styles.dateBox}>
                  {dateInfo ? (
                    <>
                      <Text style={styles.dateText}>{dateInfo.short}</Text>
                      <Text style={styles.yearText}>{dateInfo.year}</Text>
                    </>
                  ) : (
                    <Text style={styles.lockedDateText}>Locked</Text>
                  )}
                </View>

                {/* Circle and Line */}
                <View style={styles.timelineLineContainer}>
                  <View style={[styles.circle, unlocked ? styles.circleUnlocked : styles.circleLocked]}>
                    <Ionicons name={icon as any} size={16} color={unlocked ? COLORS.white : COLORS.textLight} />
                  </View>
                  {!isLast && <View style={[styles.line, unlocked ? styles.lineUnlocked : styles.lineLocked]} />}
                </View>

                {/* Achievement Box */}
                <View style={styles.achievementBox}>
                  <Text style={[styles.achievementName, !unlocked && styles.lockedAchievementName]}>
                    {achievement.name}
                  </Text>
                  <Text style={[styles.achievementDescription, !unlocked && styles.lockedAchievementDescription]}>
                    {achievement.description}
                  </Text>
                  <Text style={[styles.points, !unlocked && styles.lockedPoints]}>
                    +{achievement.points} points
                  </Text>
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
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dateBox: {
    width: 60,
    alignItems: 'flex-end',
    paddingRight: 12,
    paddingTop: 4,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  yearText: {
    fontSize: 10,
    color: COLORS.textLight,
    marginTop: 2,
  },
  lockedDateText: {
    fontSize: 11,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
  timelineLineContainer: {
    width: 40,
    alignItems: 'center',
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  circleUnlocked: {
    backgroundColor: COLORS.primary,
  },
  circleLocked: {
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.textLight,
  },
  line: {
    position: 'absolute',
    top: 36,
    width: 2,
    height: 50,
  },
  lineUnlocked: {
    backgroundColor: COLORS.primary,
  },
  lineLocked: {
    backgroundColor: COLORS.textLight,
  },
  achievementBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 8,
    padding: 12,
    marginLeft: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  achievementName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  lockedAchievementName: {
    color: COLORS.textLight,
  },
  achievementDescription: {
    fontSize: 13,
    color: COLORS.text,
    marginBottom: 6,
  },
  lockedAchievementDescription: {
    color: COLORS.textLight,
  },
  points: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  lockedPoints: {
    color: COLORS.textLight,
  },
});
