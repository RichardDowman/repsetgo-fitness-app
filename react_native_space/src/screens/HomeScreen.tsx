import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Text, Card, Button, ActivityIndicator } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { COLORS } from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Workout } from '../types';
import { useNavigation, useFocusEffect, CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RootStackParamList, AppTabsParamList } from '../navigation/types';
import { WorkoutSourceModal } from './Journal/WorkoutSourceModal';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabsParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomeScreen: React.FC = () => {
  const { user, isFirstTimeUser } = useAuth();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sourceModalVisible, setSourceModalVisible] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  useFocusEffect(
    React.useCallback(() => {
      loadWorkouts();
      loadProfile();
    }, [])
  );

  const loadWorkouts = async () => {
    try {
      const response = await apiService.getWorkouts();
      console.log('HomeScreen: Received workouts response:', response);
      
      // Backend returns {workouts: [], total: number, page: number, limit: number}
      const workoutsArray = response?.workouts || response;
      
      // Ensure data is always an array
      const validWorkouts = Array.isArray(workoutsArray) ? workoutsArray : [];
      console.log('HomeScreen: Setting workouts:', validWorkouts.length);
      setWorkouts(validWorkouts);
    } catch (error) {
      console.error('HomeScreen: Error loading workouts:', error);
      setWorkouts([]); // Set empty array on error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadProfile = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadWorkouts();
  };

  const getWeekWorkouts = () => {
    try {
      if (!Array.isArray(workouts)) return 0;
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return workouts.filter((w) => new Date(w.date) >= oneWeekAgo).length;
    } catch (error) {
      console.error('Error getting week workouts:', error);
      return 0;
    }
  };

  const getLastWorkoutDate = () => {
    try {
      if (!Array.isArray(workouts) || workouts.length === 0) return 'No workouts yet';
      const sorted = [...workouts].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      return new Date(sorted[0].date).toLocaleDateString();
    } catch (error) {
      console.error('Error getting last workout date:', error);
      return 'No workouts yet';
    }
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
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.welcomeText}>
            {isFirstTimeUser ? 'Welcome to RepSetGo,' : 'Welcome back,'}
          </Text>
          <Text style={styles.nameText}>{user?.name || 'Champion'}!</Text>
        </View>

        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text style={styles.statNumber}>{workouts.length}</Text>
              <Text style={styles.statLabel}>Total Workouts</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <Text style={styles.statNumber}>{getWeekWorkouts()}</Text>
              <Text style={styles.statLabel}>This Week</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <Text style={styles.statNumber}>{userProfile?.current_streak || 0}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </Card.Content>
          </Card>
        </View>

        <Card style={styles.infoCard}>
          <Card.Content>
            <Text style={styles.infoLabel}>Last Workout</Text>
            <Text style={styles.infoValue}>{getLastWorkoutDate()}</Text>
          </Card.Content>
        </Card>

        <Text style={styles.sectionTitle}>Quick Actions</Text>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.accent }]}
          onPress={() => setSourceModalVisible(true)}
        >
          <Text style={styles.actionButtonText}>Log Workout</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
          onPress={() => navigation.navigate('Calculators')}
        >
          <Text style={styles.actionButtonText}>Calculators</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#f59e0b' }]}
          onPress={() => navigation.navigate('Achievements')}
        >
          <Text style={styles.actionButtonText}>Achievements</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#10b981' }]}
          onPress={() => navigation.navigate('Programs')}
        >
          <Text style={styles.actionButtonText}>Training Programs</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.success }]}
          onPress={() => navigation.navigate('Progress')}
        >
          <Text style={styles.actionButtonText}>View Progress</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: COLORS.warning }]}
          onPress={() => navigation.navigate('Videos')}
        >
          <Text style={styles.actionButtonText}>PT Videos</Text>
        </TouchableOpacity>
      </ScrollView>

      <WorkoutSourceModal
        visible={sourceModalVisible}
        onDismiss={() => setSourceModalVisible(false)}
        onSelectBlank={() => {
          navigation.navigate('NewWorkout', {});
        }}
        onSelectTemplate={(template) => {
          navigation.navigate('NewWorkout', { template });
        }}
        onSelectRepSetGo={(workout) => {
          navigation.navigate('NewWorkout', { repsetgoWorkout: workout });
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
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 18,
    color: COLORS.textLight,
  },
  nameText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 4,
  },
  infoCard: {
    marginBottom: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '600',
  },
});
