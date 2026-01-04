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
    } catch (error) {
      console.error('Failed to load achievement history:', error);
    } finally {
      setLoading(false);
    }
  };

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
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {timeline.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyCardContent}>
              <Icon source="trophy-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyTitle}>Start Your Journey</Text>
              <Text style={styles.emptyText}>
                Complete workouts, achieve goals, and earn badges to see your milestones appear here
              </Text>
              <Button 
                mode="contained" 
                onPress={() => navigation.navigate('Goals' as any)}
                style={styles.emptyButton}
              >
                Set Your First Goal
              </Button>
            </Card.Content>
          </Card>
        ) : (
          <View style={styles.timeline}>
            {timeline.map((event, index) => (
              <View key={event.id} style={styles.timelineItem}>
                {/* Timeline Line */}
                {index < timeline.length - 1 && (
                  <View style={[styles.timelineLine, { backgroundColor: getEventColor(event.type) }]} />
                )}

                {/* Timeline Dot */}
                <View style={[styles.timelineDot, { backgroundColor: getEventColor(event.type) }]}>
                  {event.badgeIcon ? (
                    <BadgeIcon 
                      iconType={event.badgeIcon.iconType} 
                      tier={event.badgeIcon.tier} 
                      size={18} 
                    />
                  ) : (
                    <Icon source={getEventIcon(event.type)} size={16} color="white" />
                  )}
                </View>

                {/* Event Card */}
                <Card style={styles.eventCard}>
                  <Card.Content style={styles.eventCardContent}>
                    <View style={styles.eventHeader}>
                      <View style={styles.eventTitleRow}>
                        <Text style={styles.eventTitle}>{event.title}</Text>
                      </View>
                      <Text style={styles.eventFullDate}>{formatFullDate(event.date)}</Text>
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
    textAlign: 'center',
    fontWeight: '400',
    lineHeight: 20,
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
    width: 2,
    height: '100%',
    zIndex: 0,
  },
  timelineDot: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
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
    borderLeftColor: COLORS.primary,
    marginBottom: 2,
  },
  eventCardContent: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  eventHeader: {
    marginBottom: 4,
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
    marginRight: 8,
  },
  typeChip: {
    height: 20,
  },
  typeChipText: {
    fontSize: 9,
    color: 'white',
    fontWeight: '600',
  },
  eventDate: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 1,
  },
  eventFullDate: {
    fontSize: 11,
    color: COLORS.textLight,
  },
  eventDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
});
