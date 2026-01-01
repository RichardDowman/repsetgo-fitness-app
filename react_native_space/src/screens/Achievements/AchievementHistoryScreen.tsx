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
  type: 'signup' | 'badge' | 'goal' | 'program' | 'subscription';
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
      const [userProfile, myBadges, completedGoals, completedPrograms] = await Promise.all([
        apiService.getUserProfile(),
        apiService.getMyBadges(),
        apiService.getGoals('completed'),
        apiService.getUserPrograms(),
      ]);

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

      // Add badge events (only major badges)
      const majorBadges = myBadges.filter((mb: any) => 
        mb.badge.tier === 'gold' || mb.badge.tier === 'platinum'
      );
      majorBadges.forEach((mb: any) => {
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
      });

      // Add completed goal events (major goals only)
      const majorGoals = completedGoals.filter((goal: any) => 
        ['strength_pr', 'weight_target', 'streak'].includes(goal.type) &&
        goal.completed_at
      );
      majorGoals.forEach((goal: any) => {
        events.push({
          id: `goal-${goal.id}`,
          type: 'goal',
          title: goal.title,
          description: `Achieved: ${goal.target_value} ${goal.unit}`,
          date: goal.completed_at,
        });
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
        <Icon source="timeline-text" size={48} color={COLORS.primary} />
        <Text style={styles.title}>Your Journey</Text>
        <Text style={styles.subtitle}>Track your fitness milestones and achievements</Text>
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
                      size={24} 
                    />
                  ) : (
                    <Icon source={getEventIcon(event.type)} size={20} color="white" />
                  )}
                </View>

                {/* Event Card */}
                <Card style={styles.eventCard}>
                  <Card.Content>
                    <View style={styles.eventHeader}>
                      <View style={styles.eventTitleRow}>
                        <Text style={styles.eventTitle}>{event.title}</Text>
                        <Chip 
                          style={[styles.typeChip, { backgroundColor: getEventColor(event.type) }]}
                          textStyle={styles.typeChipText}
                        >
                          {event.type.toUpperCase()}
                        </Chip>
                      </View>
                      <Text style={styles.eventDate}>{formatDate(event.date)}</Text>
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
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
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
    fontSize: 15,
    color: COLORS.textLight,
    textAlign: 'center',
    fontWeight: '500',
  },
  scrollContent: {
    padding: 16,
  },
  emptyCard: {
    marginTop: 32,
    marginHorizontal: 16,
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
    marginBottom: 32,
    paddingLeft: 50,
  },
  timelineLine: {
    position: 'absolute',
    left: 19,
    top: 40,
    width: 2,
    height: '100%',
    zIndex: 0,
  },
  timelineDot: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  eventCard: {
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  eventHeader: {
    marginBottom: 8,
  },
  eventTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  typeChip: {
    height: 24,
  },
  typeChipText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  eventDate: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 2,
  },
  eventFullDate: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  eventDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
});
