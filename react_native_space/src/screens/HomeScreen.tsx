import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Image,
} from 'react-native';
import { Text, Card, ActivityIndicator, Chip, Icon } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/colors';
import { RootStackParamList } from '../navigation/types';
import { WorkoutSourceModal } from './Journal/WorkoutSourceModal';
import { apiService } from '../services/api';
import { BadgeCelebrationModal } from '../components/BadgeCelebrationModal';
import { BadgeIcon } from '../components/badges/BadgeIcon';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { AnimatedButton } from '../components/AnimatedButton';
import { ShimmerPlaceholder } from '../components/ShimmerPlaceholder';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [badgeModalVisible, setBadgeModalVisible] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileBanner, setShowProfileBanner] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [topStreaks, setTopStreaks] = useState<any[]>([]);
  const [recentBadges, setRecentBadges] = useState<any[]>([]);
  const [currentStreakIndex, setCurrentStreakIndex] = useState(0);
  const fadeAnim = useState(new Animated.Value(1))[0];

  // Rotate streaks every 4 seconds
  useEffect(() => {
    if (topStreaks.length <= 1) return;

    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      setCurrentStreakIndex((prev) => (prev + 1) % topStreaks.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [topStreaks.length]);

  useFocusEffect(
    useCallback(() => {
      loadUserProfile();
      loadStreaksAndBadges();
      checkForNewBadges();
    }, [])
  );

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
      
      // Check if profile is incomplete
      const isIncomplete = !profile.skill_level || !profile.gender || !profile.goals?.length;
      setShowProfileBanner(isIncomplete);
      
      // Check if new user (no workouts yet)
      const workouts = await apiService.getWorkouts();
      setIsNewUser(workouts.length === 0);
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStreaksAndBadges = async () => {
    try {
      const [streaks, badges] = await Promise.all([
        apiService.getTopStreaks(3),
        apiService.getMyBadges(),
      ]);
      setTopStreaks(streaks.filter(s => s.current_count > 0));
      setRecentBadges(badges.slice(0, 3));
    } catch (error) {
      console.error('Failed to load streaks and badges:', error);
    }
  };

  const checkForNewBadges = async () => {
    try {
      const unseenBadges = await apiService.getUnseenBadges();
      if (unseenBadges.length > 0) {
        setBadgeModalVisible(true);
      }
    } catch (error) {
      console.error('Failed to check for new badges:', error);
    }
  };

  const handleWorkoutStart = (workoutSelection: any) => {
    setSourceModalVisible(false);
    
    console.log('[HomeScreen] handleWorkoutStart received:', JSON.stringify(workoutSelection, null, 2));
    
    // Handle null/undefined (blank workout)
    if (!workoutSelection) {
      console.log('[HomeScreen] Navigating to blank workout');
      navigation.navigate('NewWorkout', {});
      return;
    }
    
    // Handle structured format from WorkoutSourceModal
    if (workoutSelection.type && workoutSelection.data) {
      console.log(`[HomeScreen] Structured format detected: type=${workoutSelection.type}`);
      console.log('[HomeScreen] Data keys:', Object.keys(workoutSelection.data));
      
      if (workoutSelection.type === 'repsetgo') {
        console.log('[HomeScreen] Navigating with RepSetGo workout');
        console.log('[HomeScreen] Navigation params:', JSON.stringify({ repsetgoWorkout: workoutSelection.data }, null, 2));
        navigation.navigate('NewWorkout', { repsetgoWorkout: workoutSelection.data });
      } else if (workoutSelection.type === 'template') {
        console.log('[HomeScreen] Navigating with template');
        console.log('[HomeScreen] Navigation params:', JSON.stringify({ template: workoutSelection.data }, null, 2));
        navigation.navigate('NewWorkout', { template: workoutSelection.data });
      } else {
        console.log('[HomeScreen] Unknown type, navigating to blank workout');
        navigation.navigate('NewWorkout', {});
      }
      return;
    }
    
    // Handle direct workout object (backwards compatibility)
    console.log('[HomeScreen] Checking for direct workout object');
    if (workoutSelection.exercises && workoutSelection.difficulty) {
      console.log('[HomeScreen] RepSetGo workout detected (direct)');
      navigation.navigate('NewWorkout', { repsetgoWorkout: workoutSelection });
    } else if (workoutSelection.exercises) {
      console.log('[HomeScreen] Template detected (direct)');
      navigation.navigate('NewWorkout', { template: workoutSelection });
    } else {
      console.log('[HomeScreen] No valid workout data, navigating to blank workout (fallback)');
      navigation.navigate('NewWorkout', {});
    }
  };

  const getLastWorkoutDate = () => {
    if (!userProfile?.last_workout_date) return 'No workouts yet';
    const date = new Date(userProfile.last_workout_date);
    const today = new Date();
    
    // Reset both dates to start of day for accurate day comparison
    const lastWorkoutDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const diffTime = todayDay.getTime() - lastWorkoutDay.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const quickActions = [
    {
      title: 'Log Workout',
      icon: 'dumbbell',
      color: '#09428A', // Medium Blue
      onPress: () => setSourceModalVisible(true),
    },
    {
      title: 'Calculators',
      icon: 'calculator',
      color: '#09428A', // Medium Blue
      onPress: () => navigation.navigate('Calculators'),
    },
    {
      title: 'Progress',
      icon: 'chart-line-variant',
      color: '#09428A', // Medium Blue
      onPress: () => navigation.navigate('Progress'),
    },
    {
      title: 'Programs',
      icon: 'calendar',
      color: '#09428A', // Medium Blue
      onPress: () => navigation.navigate('Programs'),
    },
    {
      title: 'Achievements',
      icon: 'trophy',
      color: '#09428A', // Medium Blue
      onPress: () => navigation.navigate('Achievements'),
    },
    {
      title: 'PT Videos',
      icon: 'play-circle',
      color: '#09428A', // Medium Blue
      onPress: () => navigation.navigate('Videos'),
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Logo Skeleton */}
          <View style={styles.logoContainer}>
            <ShimmerPlaceholder width={180} height={50} borderRadius={8} />
          </View>

          {/* Welcome Text Skeleton */}
          <View style={styles.welcomeContainer}>
            <ShimmerPlaceholder width={140} height={20} borderRadius={4} style={{ marginBottom: 8 }} />
            <ShimmerPlaceholder width={100} height={28} borderRadius={4} />
          </View>

          {/* Stats Cards Skeleton */}
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <ShimmerPlaceholder width={32} height={32} borderRadius={16} style={{ marginBottom: 8 }} />
                <ShimmerPlaceholder width={40} height={32} borderRadius={4} style={{ marginBottom: 4 }} />
                <ShimmerPlaceholder width={70} height={14} borderRadius={4} />
              </Card.Content>
            </Card>
            <Card style={styles.statCard}>
              <Card.Content style={styles.statContent}>
                <ShimmerPlaceholder width={32} height={32} borderRadius={16} style={{ marginBottom: 8 }} />
                <ShimmerPlaceholder width={40} height={32} borderRadius={4} style={{ marginBottom: 4 }} />
                <ShimmerPlaceholder width={70} height={14} borderRadius={4} />
              </Card.Content>
            </Card>
          </View>

          {/* Last Workout Card Skeleton */}
          <Card style={styles.lastWorkoutCard}>
            <Card.Content>
              <ShimmerPlaceholder width={120} height={16} borderRadius={4} style={{ marginBottom: 12 }} />
              <ShimmerPlaceholder width="100%" height={24} borderRadius={4} />
            </Card.Content>
          </Card>

          {/* Quick Actions Skeleton */}
          <ShimmerPlaceholder width={120} height={20} borderRadius={4} style={{ marginBottom: 12 }} />
          <View style={styles.actionsGrid}>
            {[1, 2, 3, 4].map((i) => (
              <ShimmerPlaceholder key={i} width={(width - 48) / 2} height={100} borderRadius={12} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {showProfileBanner && (
        <TouchableOpacity
          style={styles.profileBanner}
          onPress={() => navigation.navigate('Profile')}
          activeOpacity={0.8}
        >
          <Icon source="information" size={18} color={COLORS.primary} />
          <Text style={styles.profileBannerText}>
            Complete your profile to personalise your experience
          </Text>
          <Icon source="chevron-right" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoHeader}>
          <Image
            source={require('../../assets/logo-full.png')}
            style={styles.headerLogo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.header}>
          <Text style={styles.greeting}>
            {isNewUser ? 'Welcome to RepSetGo,' : 'Welcome back,'}
          </Text>
          <Text style={styles.userName}>{user?.name || 'Athlete'}</Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon source="fire" size={32} color={COLORS.accent} />
              <AnimatedNumber 
                value={userProfile?.current_streak || 0} 
                style={styles.statNumber}
                duration={1200}
              />
              <Text style={styles.statLabel}>Day Streak</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Icon source="trophy" size={32} color={COLORS.warning} />
              <AnimatedNumber 
                value={userProfile?.longest_streak || 0} 
                style={styles.statNumber}
                duration={1200}
              />
              <Text style={styles.statLabel}>Best Streak</Text>
            </Card.Content>
          </Card>
        </View>

        <Card style={styles.lastWorkoutCard}>
          <Card.Content style={styles.lastWorkoutContent}>
            <Text style={styles.lastWorkoutLabel}>Last Workout</Text>
            <Text style={styles.lastWorkoutValue}>{getLastWorkoutDate()}</Text>
          </Card.Content>
        </Card>

        {topStreaks.length > 0 && (
          <TouchableOpacity
            style={styles.streaksCard}
            onPress={() => navigation.navigate('Goals')}
            activeOpacity={0.8}
          >
            <Animated.View style={[styles.streakContent, { opacity: fadeAnim }]}>
              <View style={styles.streakHeader}>
                <Icon source="chart-line" size={24} color={COLORS.primary} />
                <Text style={styles.streakTitle}>Active Streaks</Text>
              </View>
              {topStreaks[currentStreakIndex] && topStreaks[currentStreakIndex].type && (
                <View style={styles.streakInfo}>
                  <Text style={styles.streakName}>
                    {(topStreaks[currentStreakIndex].type || 'workout').replace(/_/g, ' ').toUpperCase()}
                  </Text>
                  <View style={styles.streakNumbers}>
                    <View style={styles.streakStat}>
                      <Text style={styles.streakValue}>{topStreaks[currentStreakIndex].current_count || 0}</Text>
                      <Text style={styles.streakLabel}>Current</Text>
                    </View>
                    <View style={styles.streakDivider} />
                    <View style={styles.streakStat}>
                      <Text style={styles.streakValue}>{topStreaks[currentStreakIndex].best_count || 0}</Text>
                      <Text style={styles.streakLabel}>Best</Text>
                    </View>
                  </View>
                </View>
              )}
            </Animated.View>
            {topStreaks.length > 1 && (
              <View style={styles.streakDots}>
                {topStreaks.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.streakDot,
                      index === currentStreakIndex && styles.streakDotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </TouchableOpacity>
        )}

        {recentBadges.length > 0 && (
          <View style={styles.recentBadgesSection}>
            <View style={styles.badgesHeader}>
              <Text style={styles.badgesTitle}>Recent Badges</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Goals', { initialTab: 'badges' })}>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.badgesRow}>
              {recentBadges.map((userBadge, index) => {
                // Safety check: Ensure badge object exists
                if (!userBadge?.badge) {
                  console.warn('Invalid badge data:', userBadge);
                  return null;
                }
                
                // Parse icon string like "barbell-bronze" into iconType and tier
                // CRITICAL: Add safety checks for undefined/null icon
                const iconString = userBadge.badge.icon;
                if (!iconString || typeof iconString !== 'string') {
                  console.warn('Invalid badge icon:', iconString, 'for badge:', userBadge.badge.name);
                  return null; // Skip rendering this badge
                }
                
                const iconParts = iconString.split('-');
                const iconType = iconParts[0] || 'trophy';
                const iconTier = userBadge.badge.tier || 'bronze';
                
                return (
                  <View key={index} style={styles.badgeItem}>
                    <View style={styles.badgeIconContainer}>
                      <BadgeIcon
                        iconType={iconType}
                        tier={iconTier}
                        size={48}
                      />
                    </View>
                    <Text style={styles.badgeName} numberOfLines={2}>
                      {userBadge.badge.name || 'Badge'}
                    </Text>
                    <Chip style={styles.badgeTierChip} textStyle={styles.badgeTierText}>
                      {iconTier.charAt(0).toUpperCase() + iconTier.slice(1)}
                    </Chip>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <AnimatedButton
              key={index}
              onPress={action.onPress}
              style={[styles.actionCard, { backgroundColor: action.color }]}
            >
              <View style={styles.actionCardContent}>
                <Icon source={action.icon} size={36} color="white" />
                <Text style={styles.actionCardText}>{action.title}</Text>
              </View>
            </AnimatedButton>
          ))}
        </View>
      </ScrollView>

      <WorkoutSourceModal
        visible={sourceModalVisible}
        onClose={() => setSourceModalVisible(false)}
        onSelectWorkout={handleWorkoutStart}
      />

      <BadgeCelebrationModal
        visible={badgeModalVisible}
        onDismiss={() => {
          setBadgeModalVisible(false);
          loadStreaksAndBadges();
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  profileBannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  scrollContent: {
    padding: 16,
  },
  logoHeader: {
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerLogo: {
    width: 250,
    height: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 6,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  userName: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: -0.5,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 6,
    fontWeight: '600',
  },
  lastWorkoutCard: {
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  lastWorkoutContent: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  lastWorkoutLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  lastWorkoutValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 20,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: -6,
  },
  actionCard: {
    width: CARD_WIDTH,
    height: 130,
    borderRadius: 16,
    elevation: 6,
    margin: 6,
    shadowColor: '#09428A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    borderWidth: 2,
    borderColor: '#0B4FA1',
  },
  actionCardContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 12,
  },
  actionCardText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  streaksCard: {
    backgroundColor: 'white',
    borderRadius: 18,
    padding: 24,
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  streakContent: {
    minHeight: 100,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  streakTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  streakInfo: {
    alignItems: 'center',
  },
  streakName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 12,
    textAlign: 'center',
  },
  streakNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  streakStat: {
    alignItems: 'center',
  },
  streakValue: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.primary,
  },
  streakLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  streakDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.textLight,
    opacity: 0.3,
  },
  streakDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  streakDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.textLight,
    opacity: 0.3,
  },
  streakDotActive: {
    backgroundColor: COLORS.primary,
    opacity: 1,
  },
  recentBadgesSection: {
    marginBottom: 20,
  },
  badgesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badgesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  viewAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  badgeItem: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  badgeIconContainer: {
    marginBottom: 12,
  },
  badgeName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
    minHeight: 32,
    letterSpacing: 0.2,
  },
  badgeTierChip: {
    height: 24,
    backgroundColor: COLORS.background,
  },
  badgeTierText: {
    fontSize: 10,
    marginVertical: 0,
    textTransform: 'capitalize',
  },
});
