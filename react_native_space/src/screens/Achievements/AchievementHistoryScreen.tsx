import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import {
  Text,
  Card,
  ActivityIndicator,
  Divider,
  Chip,
  Icon,
  Button,
  Surface,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { BadgeIcon } from '../../components/badges/BadgeIcon';

interface TimelineEvent {
  id: string;
  type: 'signup' | 'badge' | 'goal' | 'program' | 'subscription' | 'workout';
  title: string;
  description?: string;
  date: string;
  icon?: string;
  badgeIcon?: { iconType: string; tier: string };
}

export const AchievementHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [filteredTimeline, setFilteredTimeline] = useState<TimelineEvent[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    badges: true,
    workouts: true,
    goals: true,
    programs: true,
    bronze: true,
    silver: true,
    gold: true,
    platinum: true,
  });

  useFocusEffect(
    useCallback(() => {
      loadTimeline();
    }, [])
  );

  const loadTimeline = async () => {
    try {
      setLoading(true);
      const [userProfile, myBadgesRaw, completedGoalsRaw, completedProgramsRaw, workoutsRaw] = await Promise.all([
        apiService.getUserProfile(),
        apiService.getMyBadges(),
        apiService.getGoals('completed'),
        apiService.getUserPrograms(),
        apiService.getWorkouts(),
      ]);

      // Ensure all are arrays
      const myBadges = Array.isArray(myBadgesRaw) ? myBadgesRaw : [];
      const completedGoals = Array.isArray(completedGoalsRaw) ? completedGoalsRaw : [];
      const completedPrograms = Array.isArray(completedProgramsRaw) ? completedProgramsRaw : [];
      const workouts = Array.isArray(workoutsRaw) ? workoutsRaw : [];

      const events: TimelineEvent[] = [];

      // Add signup event
      if (userProfile.created_at) {
        events.push({
          id: 'signup',
          type: 'signup',
          title: 'Joined RepSetGo',
          description: 'Your fitness journey begins',
          date: userProfile.created_at,
        });
      }

      // Add ALL badge events (not just gold/platinum)
      myBadges.forEach((mb: any) => {
        if (mb.earned_at) {
          const iconString = mb.badge?.icon || 'trophy-bronze';
          events.push({
            id: `badge-${mb.id}`,
            type: 'badge',
            title: mb.badge.name,
            description: mb.badge.description,
            date: mb.earned_at,
            badgeIcon: {
              iconType: iconString.split('-')[0] || 'trophy',
              tier: mb.badge.tier || 'bronze',
            },
          });
        }
      });

      // Add ALL completed goal events
      completedGoals.forEach((goal: any) => {
        if (goal.completed_at) {
          events.push({
            id: `goal-${goal.id}`,
            type: 'goal',
            title: goal.title,
            description: `Achieved: ${goal.target_value} ${goal.unit}`,
            date: goal.completed_at,
          });
        }
      });

      // Add completed program events
      const completed = completedPrograms.filter((p: any) => p.status === 'completed');
      completed.forEach((program: any) => {
        events.push({
          id: `program-${program.id}`,
          type: 'program',
          title: `Completed ${program.program?.name}`,
          description: `${program.program?.duration_weeks} weeks`,
          date: program.completed_at,
        });
      });

      // Add workout completion events (only completed workouts with date)
      const completedWorkouts = workouts.filter((w: any) => 
        w.completed_at || (w.status === 'completed' && w.date)
      );
      completedWorkouts.forEach((workout: any) => {
        const workoutDate = workout.completed_at || workout.date;
        const workoutName = workout.name || 'Workout';
        const exerciseCount = workout.exercises?.length || 0;
        
        events.push({
          id: `workout-${workout.id}`,
          type: 'workout' as any,
          title: `Completed ${workoutName}`,
          description: `${exerciseCount} exercises`,
          date: workoutDate,
        });
      });

      // Sort by date (newest first)
      events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setTimeline(events);
      applyFilters(events);
    } catch (error) {
      console.error('Failed to load achievement history:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (events: TimelineEvent[]) => {
    const filtered = events.filter((event) => {
      // Always show signup
      if (event.type === 'signup') return true;

      // Check type filters
      if (event.type === 'badge' && !filters.badges) return false;
      if (event.type === 'workout' && !filters.workouts) return false;
      if (event.type === 'goal' && !filters.goals) return false;
      if (event.type === 'program' && !filters.programs) return false;

      // Check tier filters for badges
      if (event.type === 'badge' && event.badgeIcon) {
        const tier = event.badgeIcon.tier;
        if (tier === 'bronze' && !filters.bronze) return false;
        if (tier === 'silver' && !filters.silver) return false;
        if (tier === 'gold' && !filters.gold) return false;
        if (tier === 'platinum' && !filters.platinum) return false;
      }

      return true;
    });

    setFilteredTimeline(filtered);
  };

  const toggleFilter = (key: keyof typeof filters) => {
    const newFilters = { ...filters, [key]: !filters[key] };
    setFilters(newFilters);
    applyFilters(timeline);
  };

  // Apply filters whenever filters change
  React.useEffect(() => {
    applyFilters(timeline);
  }, [filters]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  const formatFullDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'signup':
        return 'account-plus';
      case 'badge':
        return 'trophy';
      case 'goal':
        return 'target';
      case 'program':
        return 'dumbbell';
      case 'subscription':
        return 'star';
      case 'workout':
        return 'weight-lifter';
      default:
        return 'check';
    }
  };

  const getEventColor = (type: string) => {
    switch (type) {
      case 'signup':
        return COLORS.primary;
      case 'badge':
        return '#FFD700';
      case 'goal':
        return '#4CAF50';
      case 'program':
        return '#2196F3';
      case 'subscription':
        return '#9C27B0';
      case 'workout':
        return '#FF6B35';
      default:
        return COLORS.primary;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerContainer}>
        <Text style={styles.subtitle}>See your fitness progress since joining RepSetGo</Text>
        <Button
          mode="outlined"
          icon="filter-variant"
          onPress={() => setShowFilters(!showFilters)}
          style={styles.filterButton}
          compact
        >
          Filters
        </Button>
      </View>

      {/* Filter Panel */}
      {showFilters && (
        <Surface style={styles.filterPanel}>
          <Text style={styles.filterTitle}>Show:</Text>
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionLabel}>Types</Text>
            <View style={styles.filterRow}>
              <Chip
                selected={filters.badges}
                onPress={() => toggleFilter('badges')}
                style={styles.filterChip}
                mode={filters.badges ? 'flat' : 'outlined'}
              >
                Badges
              </Chip>
              <Chip
                selected={filters.workouts}
                onPress={() => toggleFilter('workouts')}
                style={styles.filterChip}
                mode={filters.workouts ? 'flat' : 'outlined'}
              >
                Workouts
              </Chip>
              <Chip
                selected={filters.goals}
                onPress={() => toggleFilter('goals')}
                style={styles.filterChip}
                mode={filters.goals ? 'flat' : 'outlined'}
              >
                Goals
              </Chip>
              <Chip
                selected={filters.programs}
                onPress={() => toggleFilter('programs')}
                style={styles.filterChip}
                mode={filters.programs ? 'flat' : 'outlined'}
              >
                Programs
              </Chip>
            </View>
          </View>
          
          {filters.badges && (
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionLabel}>Badge Tiers</Text>
              <View style={styles.filterRow}>
                <Chip
                  selected={filters.bronze}
                  onPress={() => toggleFilter('bronze')}
                  style={[styles.filterChip, { backgroundColor: filters.bronze ? '#CD7F32' : undefined }]}
                  mode={filters.bronze ? 'flat' : 'outlined'}
                  textStyle={{ color: filters.bronze ? 'white' : undefined }}
                >
                  Bronze
                </Chip>
                <Chip
                  selected={filters.silver}
                  onPress={() => toggleFilter('silver')}
                  style={[styles.filterChip, { backgroundColor: filters.silver ? '#C0C0C0' : undefined }]}
                  mode={filters.silver ? 'flat' : 'outlined'}
                  textStyle={{ color: filters.silver ? '#333' : undefined }}
                >
                  Silver
                </Chip>
                <Chip
                  selected={filters.gold}
                  onPress={() => toggleFilter('gold')}
                  style={[styles.filterChip, { backgroundColor: filters.gold ? '#FFD700' : undefined }]}
                  mode={filters.gold ? 'flat' : 'outlined'}
                  textStyle={{ color: filters.gold ? '#333' : undefined }}
                >
                  Gold
                </Chip>
                <Chip
                  selected={filters.platinum}
                  onPress={() => toggleFilter('platinum')}
                  style={[styles.filterChip, { backgroundColor: filters.platinum ? '#E5E4E2' : undefined }]}
                  mode={filters.platinum ? 'flat' : 'outlined'}
                  textStyle={{ color: filters.platinum ? '#333' : undefined }}
                >
                  Platinum
                </Chip>
              </View>
            </View>
          )}
        </Surface>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {filteredTimeline.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyCardContent}>
              <Icon source="trophy-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyTitle}>
                {timeline.length === 0 ? 'Start Your Journey' : 'No Results'}
              </Text>
              <Text style={styles.emptyText}>
                {timeline.length === 0
                  ? 'Complete workouts, achieve goals, and earn badges to see your milestones appear here'
                  : 'Try adjusting your filters to see more timeline events'}
              </Text>
              {timeline.length === 0 && (
                <Button 
                  mode="contained" 
                  onPress={() => navigation.navigate('Goals' as any)}
                  style={styles.emptyButton}
                >
                  Set Your First Goal
                </Button>
              )}
            </Card.Content>
          </Card>
        ) : (
          <View style={styles.timeline}>
            {filteredTimeline.map((event, index) => (
              <View key={event.id} style={styles.timelineItem}>
                {/* Timeline Line - Red */}
                {index < filteredTimeline.length - 1 && (
                  <View style={styles.timelineLine} />
                )}

                {/* Timeline Dot - White with Red Outline */}
                <View style={styles.timelineDot}>
                  {event.badgeIcon ? (
                    <BadgeIcon 
                      iconType={event.badgeIcon.iconType} 
                      tier={event.badgeIcon.tier} 
                      size={20} 
                    />
                  ) : (
                    <Icon source={getEventIcon(event.type)} size={18} color="#C62828" />
                  )}
                </View>

                {/* Event Card */}
                <Card style={styles.eventCard}>
                  <Card.Content style={styles.eventCardContent}>
                    <View style={styles.eventTitleRow}>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <Text style={styles.eventDate}>{formatFullDate(event.date)}</Text>
                    </View>
                    {event.description && (
                      <Text style={styles.eventDescription}>{event.description}</Text>
                    )}
                  </Card.Content>
                </Card>
              </View>
            ))}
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
  headerContainer: {
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterButton: {
    marginLeft: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    flex: 1,
    fontWeight: '400',
    lineHeight: 20,
  },
  filterPanel: {
    padding: 16,
    elevation: 2,
    backgroundColor: COLORS.white,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  filterSection: {
    marginBottom: 12,
  },
  filterSectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 8,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    marginRight: 4,
    marginBottom: 4,
  },
  scrollContent: {
    padding: 12,
    paddingTop: 16,
  },
  emptyCard: {
    marginTop: 16,
    marginHorizontal: 12,
  },
  emptyCardContent: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  emptyButton: {
    marginTop: 8,
  },
  timeline: {
    position: 'relative',
  },
  timelineItem: {
    position: 'relative',
    marginBottom: 16,
    paddingLeft: 40,
  },
  timelineLine: {
    position: 'absolute',
    left: 15,
    top: 32,
    width: 3,
    height: '100%',
    backgroundColor: '#C62828',
    zIndex: 0,
  },
  timelineDot: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: '#C62828',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  eventCard: {
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: '#C62828',
    marginBottom: 2,
  },
  eventCardContent: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  eventTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  eventTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 12,
  },
  eventDate: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  eventDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
});
