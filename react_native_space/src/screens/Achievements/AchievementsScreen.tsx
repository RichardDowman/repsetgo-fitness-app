import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, Card, ActivityIndicator, Menu, Button } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { AnimatedProgressBar } from '../../components/AnimatedProgressBar';

type SortOption = 'default' | 'closest';

export const AchievementsScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [badgesWithProgress, setBadgesWithProgress] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [menuVisible, setMenuVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const [badges, userStats] = await Promise.all([
        apiService.getBadgesWithProgress(),
        apiService.getAchievementStats(),
      ]);
      setBadgesWithProgress(badges || []);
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

  const getSortedBadges = () => {
    if (sortBy === 'closest') {
      // Sort by progress: unlocked first (100%), then by progress descending
      return [...badgesWithProgress].sort((a, b) => {
        if (a.isEarned && !b.isEarned) return -1;
        if (!a.isEarned && b.isEarned) return 1;
        if (!a.isEarned && !b.isEarned) {
          return b.progress - a.progress;
        }
        return 0;
      });
    }
    return badgesWithProgress;
  };

  const getUnlockedDate = (badge: any) => {
    if (!badge.isEarned) return null;
    // For now, use a placeholder date. In a real app, you'd store the earned_at date
    const date = new Date();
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
    if (name.includes('Cardio') || name.includes('Runner')) return 'walk';
    if (name.includes('Flex') || name.includes('Stretch')) return 'body';
    return 'star';
  };

  const getProgressText = (badge: any) => {
    if (badge.isEarned) return null;
    const { currentValue, targetValue, criteria_type } = badge;
    
    if (criteria_type === 'workout_count') {
      return `${currentValue} / ${targetValue} workouts`;
    }
    if (criteria_type === 'streak_days') {
      return `${currentValue} / ${targetValue} days`;
    }
    if (criteria_type === 'weekly_consistency') {
      return `${currentValue} / ${targetValue} weeks`;
    }
    if (criteria_type === 'pr_count') {
      return `${currentValue} / ${targetValue} PRs`;
    }
    if (criteria_type === 'weight_milestone') {
      return `${currentValue} / ${targetValue} kg`;
    }
    if (criteria_type === 'cardio_distance') {
      return `${currentValue.toFixed(1)} / ${targetValue} km`;
    }
    if (criteria_type === 'cardio_time') {
      return `${currentValue} / ${targetValue} min`;
    }
    if (criteria_type === 'flexibility_time') {
      return `${currentValue} / ${targetValue} min`;
    }
    return null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const sortedBadges = getSortedBadges();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Your Journey</Text>
            <Text style={styles.subtitle}>Major milestones and achievements</Text>
          </View>
          
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <TouchableOpacity 
                style={styles.sortButton}
                onPress={() => setMenuVisible(true)}
              >
                <Ionicons name="filter" size={20} color={COLORS.primary} />
                <Text style={styles.sortButtonText}>
                  {sortBy === 'default' ? 'Sort' : 'Closest'}
                </Text>
              </TouchableOpacity>
            }
          >
            <Menu.Item 
              onPress={() => {
                setSortBy('default');
                setMenuVisible(false);
              }} 
              title="Default Order"
              leadingIcon={sortBy === 'default' ? 'check' : undefined}
            />
            <Menu.Item 
              onPress={() => {
                setSortBy('closest');
                setMenuVisible(false);
              }} 
              title="Closest to Unlock"
              leadingIcon={sortBy === 'closest' ? 'check' : undefined}
            />
          </Menu>
        </View>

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
          {sortedBadges.map((badge, index) => {
            const unlocked = badge.isEarned;
            const dateInfo = unlocked ? getUnlockedDate(badge) : null;
            const icon = getIconForAchievement(badge.name);
            const isLast = index === sortedBadges.length - 1;
            const progressText = getProgressText(badge);

            return (
              <View key={badge.id} style={styles.timelineItem}>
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
                      {badge.name}
                    </Text>
                    <Text style={[styles.achievementDescription, !unlocked && styles.lockedAchievementDescription]}>
                      {badge.description}
                    </Text>
                    
                    {/* Progress Bar for Locked Badges */}
                    {!unlocked && badge.progress > 0 && (
                      <View style={styles.progressContainer}>
                        <AnimatedProgressBar
                          progress={badge.progress / 100}
                          height={6}
                          color={COLORS.primary}
                          backgroundColor="#E0E0E0"
                          borderRadius={3}
                          duration={1200}
                        />
                        <Text style={styles.progressText}>
                          {badge.progress}% {progressText ? `• ${progressText}` : ''}
                        </Text>
                      </View>
                    )}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 6,
  },
  sortButtonText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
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
    paddingTop: 24,
    paddingBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 32,
    alignItems: 'flex-start',
  },
  // Left side: Date box
  dateBoxContainer: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 8,
  },
  dateBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    minWidth: 85,
    borderWidth: 2,
    borderColor: '#90CAF9',
  },
  dateBoxUnlocked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dateMonth: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  dateYear: {
    fontSize: 10,
    color: COLORS.primary,
    marginTop: 2,
    fontWeight: '600',
  },
  dateTextUnlocked: {
    color: COLORS.white,
  },
  lockedDateText: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  horizontalLineLeft: {
    width: 12,
    height: 2,
    backgroundColor: COLORS.primary,
  },
  // Center: Vertical line with circles
  centerLineContainer: {
    width: 44,
    alignItems: 'center',
    position: 'relative',
  },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 4,
    borderColor: '#E0E0E0',
    zIndex: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  circleUnlocked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  circleLocked: {
    backgroundColor: '#FAFAFA',
    borderColor: '#BDBDBD',
  },
  verticalLine: {
    position: 'absolute',
    top: 44,
    width: 4,
    height: 60,
    backgroundColor: COLORS.primary,
    zIndex: 1,
  },
  // Right side: Achievement box
  achievementBoxContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 8,
  },
  horizontalLineRight: {
    width: 12,
    height: 2,
    backgroundColor: COLORS.primary,
  },
  achievementBox: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  achievementBoxUnlocked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  achievementBoxLocked: {
    backgroundColor: '#FAFAFA',
    borderColor: '#E0E0E0',
  },
  achievementName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  lockedAchievementName: {
    color: '#666',
  },
  achievementDescription: {
    fontSize: 11,
    color: COLORS.white,
    opacity: 0.95,
    lineHeight: 16,
  },
  lockedAchievementDescription: {
    color: '#999',
  },
  // Progress bar styles
  progressContainer: {
    marginTop: 10,
    gap: 6,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  progressText: {
    fontSize: 10,
    color: '#777',
    fontWeight: '600',
  },
});
