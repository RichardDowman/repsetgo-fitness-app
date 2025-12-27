import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/colors';
import { RootStackParamList } from '../navigation/types';
import { WorkoutSourceModal } from './Journal/WorkoutSourceModal';
import { apiService } from '../services/api';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

export const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showProfileBanner, setShowProfileBanner] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadUserProfile();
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

  const handleWorkoutStart = (workout: any) => {
    setSourceModalVisible(false);
    if (!workout) {
      // Blank workout
      navigation.navigate('NewWorkout', {});
    } else if (workout.exercises && workout.difficulty) {
      // RepSetGo workout
      navigation.navigate('NewWorkout', { repsetgoWorkout: workout });
    } else {
      // Template workout
      navigation.navigate('NewWorkout', { template: workout });
    }
  };

  const getLastWorkoutDate = () => {
    if (!userProfile?.last_workout_date) return 'No workouts yet';
    const date = new Date(userProfile.last_workout_date);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const quickActions = [
    {
      title: 'Log Workout',
      icon: 'barbell',
      color: COLORS.accent,
      onPress: () => setSourceModalVisible(true),
    },
    {
      title: 'Calculators',
      icon: 'calculator',
      color: COLORS.primary,
      onPress: () => navigation.navigate('Calculators'),
    },
    {
      title: 'Progress',
      icon: 'trending-up',
      color: '#10b981',
      onPress: () => navigation.navigate('Progress'),
    },
    {
      title: 'Programs',
      icon: 'calendar',
      color: '#8b5cf6',
      onPress: () => navigation.navigate('Programs'),
    },
    {
      title: 'Achievements',
      icon: 'trophy',
      color: '#f59e0b',
      onPress: () => navigation.navigate('Achievements'),
    },
    {
      title: 'PT Videos',
      icon: 'play-circle',
      color: '#06b6d4',
      onPress: () => navigation.navigate('Videos'),
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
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
          <Ionicons name="information-circle" size={18} color={COLORS.primary} />
          <Text style={styles.profileBannerText}>
            Complete your profile to personalize your experience
          </Text>
          <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      )}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {isNewUser ? 'Welcome to RepSetGo,' : 'Welcome back,'}
          </Text>
          <Text style={styles.userName}>{user?.name || 'Athlete'}</Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Ionicons name="flame" size={32} color={COLORS.accent} />
              <Text style={styles.statNumber}>{userProfile?.current_streak || 0}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Ionicons name="trophy" size={32} color={COLORS.warning} />
              <Text style={styles.statNumber}>{userProfile?.longest_streak || 0}</Text>
              <Text style={styles.statLabel}>Best Streak</Text>
            </Card.Content>
          </Card>
        </View>

        <Card style={styles.lastWorkoutCard}>
          <Card.Content style={styles.lastWorkoutContent}>
            <View style={styles.lastWorkoutHeader}>
              <Ionicons name="time" size={20} color={COLORS.primary} />
              <Text style={styles.lastWorkoutLabel}>Last Workout</Text>
            </View>
            <Text style={styles.lastWorkoutValue}>{getLastWorkoutDate()}</Text>
          </Card.Content>
        </Card>

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.actionCard, { backgroundColor: action.color }]}
              onPress={action.onPress}
              activeOpacity={0.85}
            >
              <View style={styles.actionCardContent}>
                <Ionicons name={action.icon as any} size={36} color="white" />
                <Text style={styles.actionCardText}>{action.title}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <WorkoutSourceModal
        visible={sourceModalVisible}
        onClose={() => setSourceModalVisible(false)}
        onSelectWorkout={handleWorkoutStart}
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
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    elevation: 2,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  lastWorkoutCard: {
    marginBottom: 24,
    elevation: 2,
  },
  lastWorkoutContent: {
    paddingVertical: 12,
  },
  lastWorkoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  lastWorkoutLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    fontWeight: '500',
  },
  lastWorkoutValue: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  actionCard: {
    width: CARD_WIDTH,
    height: 130,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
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
    fontWeight: '600',
    textAlign: 'center',
  },
});
