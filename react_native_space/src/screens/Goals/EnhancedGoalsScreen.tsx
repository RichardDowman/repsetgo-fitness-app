import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ProgressBar,
  FAB,
  Portal,
  Modal,
  TextInput,
  Chip,
  IconButton,
  SegmentedButtons,
  Menu,
  Divider,
  Icon
} from 'react-native-paper';
import { GradientButton } from '../../components/common/GradientButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { formatTag } from '../../utils/formatters';
import { BadgeIcon } from '../../components/badges/BadgeIcon';
import { RootStackParamList } from '../../navigation/types';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { UPGRADE_MESSAGES } from '../../constants/upgradeMessages';

type GoalsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Goals'>;

const GOAL_TEMPLATES = [
  // Strength Goals
  {
    title: 'Bench Press 100kg',
    type: 'strength_pr',
    target_value: 100,
    unit: 'kg',
    description: 'Bench press 100kg for 1 rep',
  },
  {
    title: 'Squat 140kg',
    type: 'strength_pr',
    target_value: 140,
    unit: 'kg',
    description: 'Squat 140kg for 1 rep',
  },
  {
    title: 'Deadlift 180kg',
    type: 'strength_pr',
    target_value: 180,
    unit: 'kg',
    description: 'Deadlift 180kg for 1 rep',
  },
  {
    title: 'Overhead Press 60kg',
    type: 'strength_pr',
    target_value: 60,
    unit: 'kg',
    description: 'Overhead press 60kg for 1 rep',
  },
  // Frequency Goals
  {
    title: 'Workout 3x per Week',
    type: 'workout_frequency',
    target_value: 3,
    unit: 'workouts',
    description: 'Complete 3 workouts every week',
  },
  {
    title: 'Workout 5x per Week',
    type: 'workout_frequency',
    target_value: 5,
    unit: 'workouts',
    description: 'Complete 5 workouts every week',
  },
  // Weight Goals
  {
    title: 'Lose 5kg',
    type: 'weight_target',
    target_value: 5,
    unit: 'kg',
    description: 'Lose 5 kilograms',
  },
  {
    title: 'Lose 10kg',
    type: 'weight_target',
    target_value: 10,
    unit: 'kg',
    description: 'Lose 10 kilograms',
  },
  {
    title: 'Gain 5kg Muscle',
    type: 'weight_target',
    target_value: 5,
    unit: 'kg',
    description: 'Gain 5 kilograms of muscle',
  },
  // Cardio Goals
  {
    title: 'Run 5K in 30min',
    type: 'distance_time',
    target_value: 30,
    unit: 'minutes',
    description: 'Complete a 5K run in 30 minutes or less',
  },
  // Streak Goals
  {
    title: '7 Day Workout Streak',
    type: 'streak',
    target_value: 7,
    unit: 'days',
    description: 'Workout for 7 consecutive days',
  },
  {
    title: '30 Day Workout Streak',
    type: 'streak',
    target_value: 30,
    unit: 'days',
    description: 'Workout for 30 consecutive days',
  },
];

// Smart goal type detection based on title
const detectGoalType = (title: string): { type: string; unit?: string } => {
  const lower = title.toLowerCase();
  
  // Workout frequency detection
  if (lower.match(/workout|train|exercise|gym/i) && lower.match(/\d+\s*(x|times?|per|\/)/i)) {
    return { type: 'workout_frequency', unit: 'workouts' };
  }
  
  // Weight/body composition detection
  if (lower.match(/lose|gain|weight|kg|lbs|body\s*fat/i)) {
    return { type: 'weight_target', unit: lower.includes('lbs') ? 'lbs' : 'kg' };
  }
  
  // Strength/PR detection (bench, squat, deadlift, etc.)
  if (lower.match(/bench|squat|deadlift|press|curl|row|pull/i) && lower.match(/\d+\s*(kg|lbs)/i)) {
    return { type: 'strength_pr', unit: lower.includes('lbs') ? 'lbs' : 'kg' };
  }
  
  // Distance/endurance detection
  if (lower.match(/run|jog|walk|cycle|swim/i) && lower.match(/\d+\s*(km|k|miles?|mi)/i)) {
    return { type: 'distance_target', unit: lower.includes('mi') ? 'miles' : 'km' };
  }
  
  // Streak detection
  if (lower.match(/streak|consecutive|days?\s*in\s*a\s*row/i)) {
    return { type: 'streak', unit: 'days' };
  }
  
  // Default to custom
  return { type: 'custom', unit: '' };
};

export const EnhancedGoalsScreen: React.FC = () => {
  const navigation = useNavigation<GoalsScreenNavigationProp>();
  const { canAccessGoalSuggestions, refreshStatus, refreshLimits } = useSubscription();
  const route = useRoute<RouteProp<RootStackParamList, 'Goals'>>();
  const initialTab = route.params?.initialTab || 'goals';
  
  const [goals, setGoals] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [myBadges, setMyBadges] = useState<any[]>([]);
  const [badgesWithProgress, setBadgesWithProgress] = useState<any[]>([]);
  const [streaks, setStreaks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [templatesMenuVisible, setTemplatesMenuVisible] = useState(false);
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'goals' | 'badges' | 'streaks'>(initialTab);
  const [templates, setTemplates] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [approachingGoals, setApproachingGoals] = useState<any[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedGoalForProgress, setSelectedGoalForProgress] = useState<any>(null);
  const [progressModalVisible, setProgressModalVisible] = useState(false);
  const [progressValue, setProgressValue] = useState('');
  
  const [formData, setFormData] = useState({
    type: 'workout_frequency',
    title: '',
    description: '',
    target_value: '',
    unit: 'workouts',
  });

  const getPlaceholderForType = (type: string) => {
    switch (type) {
      case 'workout_frequency':
        return 'e.g., Complete 3 workouts per week';
      case 'weight_target':
        return 'e.g., Lose 10kg or Gain 5kg muscle';
      case 'custom':
        return 'e.g., Run 5K in under 30 minutes';
      default:
        return 'Enter your goal title';
    }
  };

  const getDefaultUnitForType = (type: string) => {
    switch (type) {
      case 'workout_frequency':
        return 'workouts';
      case 'weight_target':
        return 'kg';
      case 'custom':
        return 'units';
      default:
        return 'units';
    }
  };

  useFocusEffect(
    useCallback(() => {
      console.log('[EnhancedGoalsScreen] Screen focused - refreshing subscription...');
      refreshStatus();
      refreshLimits();
      loadData();
    }, [refreshStatus, refreshLimits])
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [
        goalsData,
        badgesData,
        myBadgesData,
        badgesProgressData,
        streaksData,
        templatesData,
        suggestionsData,
        approachingData,
      ] = await Promise.all([
        apiService.getGoals('active'),
        apiService.getAllBadges(),
        apiService.getMyBadges(),
        apiService.getBadgesWithProgress(),
        apiService.getStreaks(),
        apiService.getGoalTemplates(),
        apiService.getSmartGoalSuggestions(),
        apiService.getGoalsApproachingDeadline(),
      ]);
      setGoals(goalsData);
      setBadges(badgesData);
      setMyBadges(myBadgesData);
      setBadgesWithProgress(badgesProgressData);
      setStreaks(streaksData);
      setTemplates(templatesData);
      setSuggestions(suggestionsData);
      setApproachingGoals(approachingData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async () => {
    try {
      await apiService.createGoal({
        type: formData.type,
        title: formData.title,
        description: formData.description,
        target_value: parseFloat(formData.target_value),
        unit: formData.unit,
      });
      
      setModalVisible(false);
      resetForm();
      loadData();
      
      if (Platform.OS === 'web') {
        window.alert('Goal created successfully!');
      } else {
        Alert.alert('Success', 'Goal created successfully!');
      }
    } catch (error) {
      console.error('Failed to create goal:', error);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    console.log('[EnhancedGoals] Delete goal:', goalId);
    
    // Web-compatible confirmation
    const confirmed = Platform.OS === 'web'
      ? window.confirm('Are you sure you want to delete this goal? This action cannot be undone.')
      : await new Promise<boolean>((resolve) => {
          Alert.alert(
            'Delete Goal',
            'Are you sure you want to delete this goal? This action cannot be undone.',
            [
              { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
              { text: 'Delete', onPress: () => resolve(true), style: 'destructive' },
            ]
          );
        });
    
    if (!confirmed) {
      console.log('[EnhancedGoals] Delete cancelled');
      return;
    }
    
    try {
      await apiService.deleteGoal(goalId);
      console.log('[EnhancedGoals] Goal deleted successfully');
      loadData();
      
      if (Platform.OS === 'web') {
        window.alert('Goal deleted successfully!');
      } else {
        Alert.alert('Success', 'Goal deleted successfully!');
      }
    } catch (error) {
      console.error('[EnhancedGoals] Delete error:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to delete goal');
      } else {
        Alert.alert('Error', 'Failed to delete goal');
      }
    }
  };

  const handleLogProgress = async () => {
    if (!selectedGoalForProgress || !progressValue) {
      Alert.alert('Error', 'Please enter a progress value');
      return;
    }

    try {
      const progress = parseFloat(progressValue);
      await apiService.logGoalProgress(selectedGoalForProgress.id, progress);
      setProgressModalVisible(false);
      setProgressValue('');
      setSelectedGoalForProgress(null);
      loadData();
      Alert.alert('Success', `Progress logged: +${progress} ${selectedGoalForProgress.unit}`);
    } catch (error) {
      console.error('Failed to log progress:', error);
      Alert.alert('Error', 'Failed to log progress');
    }
  };

  const handleCreateFromTemplate = async (template: any) => {
    try {
      await apiService.createGoal({
        type: template.type,
        title: template.title,
        description: template.description,
        target_value: template.target_value,
        unit: template.unit,
      });
      setShowTemplates(false);
      loadData();
      Alert.alert('Success', `Goal "${template.title}" created!`);
    } catch (error) {
      console.error('Failed to create goal from template:', error);
      Alert.alert('Error', 'Failed to create goal');
    }
  };

  const handleCreateFromSuggestion = async (suggestion: any) => {
    try {
      console.log('[EnhancedGoals] Creating goal from suggestion:', suggestion);
      
      // Build goal data with starting value from suggestion
      const goalData: any = {
        type: suggestion.type,
        title: suggestion.title,
        description: suggestion.reason,
        target_value: suggestion.target_value,
        unit: suggestion.unit,
        metadata: {},
      };
      
      // Store starting value in metadata if suggestion has current_value
      if (suggestion.current_value !== undefined && suggestion.current_value > 0) {
        goalData.metadata.starting_value = suggestion.current_value;
        console.log('[EnhancedGoals] Setting starting_value in metadata:', suggestion.current_value);
      }
      
      await apiService.createGoal(goalData);
      setShowSuggestions(false);
      loadData();
      
      if (Platform.OS === 'web') {
        window.alert(`Goal "${suggestion.title}" created!`);
      } else {
        Alert.alert('Success', `Goal "${suggestion.title}" created!`);
      }
    } catch (error: any) {
      console.error('Failed to create goal from suggestion:', error);
      console.error('Error details:', error?.response?.data);
      
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to create goal';
      
      if (Platform.OS === 'web') {
        window.alert('Error: ' + errorMsg);
      } else {
        Alert.alert('Error', errorMsg);
      }
    }
  };

  const handleSelectTemplate = async (template: typeof GOAL_TEMPLATES[0]) => {
    console.log('[EnhancedGoals] Template selected:', template);
    setTemplatesMenuVisible(false);
    try {
      console.log('[EnhancedGoals] Creating goal with data:', {
        type: template.type,
        title: template.title,
        description: template.description,
        target_value: template.target_value,
        unit: template.unit,
      });
      
      const result = await apiService.createGoal({
        type: template.type,
        title: template.title,
        description: template.description,
        target_value: template.target_value,
        unit: template.unit,
      });
      
      console.log('[EnhancedGoals] Goal created successfully:', result);
      
      await loadData();
      
      if (Platform.OS === 'web') {
        window.alert('Goal added from template!');
      } else {
        Alert.alert('Success', 'Goal added from template!');
      }
    } catch (error: any) {
      console.error('[EnhancedGoals] Failed to create goal from template:', {
        error: error,
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
      });
      
      const errorMsg = error?.response?.data?.message || error?.message || 'Failed to add goal';
      
      if (Platform.OS === 'web') {
        window.alert('Error: ' + errorMsg);
      } else {
        Alert.alert('Error', errorMsg);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'workout_frequency',
      title: '',
      description: '',
      target_value: '',
      unit: 'workouts',
    });
  };

  const getGoalTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      workout_frequency: 'Workout Frequency',
      distance_time: 'Distance/Time',
      weight_target: 'Weight Target',
      streak: 'Streak Goal',
      custom: 'Custom Goal',
      strength_pr: 'Strength PR',
    };
    return labels[type] || formatTag(type);
  };

  const renderGoals = () => (
    <View style={styles.tabContent}>
      {/* Approaching Deadlines Banner */}
      {approachingGoals.length > 0 && (
        <Card style={[styles.notificationCard, styles.urgentCard]}>
          <Card.Content>
            <View style={styles.notificationHeader}>
              <Icon source="clock-alert" size={24} color="#FF9800" />
              <Text style={styles.notificationTitle}>
                {approachingGoals.length} Goal{approachingGoals.length > 1 ? 's' : ''} Approaching Deadline
              </Text>
            </View>
            {approachingGoals.slice(0, 2).map((goal) => (
              <View key={goal.id} style={styles.notificationItem}>
                <Text style={styles.notificationGoalTitle}>{goal.title}</Text>
                <Text style={styles.notificationDetails}>
                  {goal.daysLeft} days left • {goal.progressPercent}% complete
                </Text>
              </View>
            ))}
            {approachingGoals.length > 2 && (
              <Text style={styles.notificationMore}>
                +{approachingGoals.length - 2} more
              </Text>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Smart Suggestions Banner (Premium Feature) */}
      {canAccessGoalSuggestions && suggestions.length > 0 && (
        <Card style={[styles.notificationCard, styles.suggestionCard]}>
          <Card.Content>
            <View style={styles.notificationHeader}>
              <Icon source="lightbulb" size={24} color={COLORS.primary} />
              <Text style={styles.notificationTitle}>Smart Suggestions</Text>
              <Button
                mode="text"
                onPress={() => setShowSuggestions(!showSuggestions)}
                compact
              >
                {showSuggestions ? 'Hide' : 'View'}
              </Button>
            </View>
            {showSuggestions && (
              <View style={styles.suggestionsContainer}>
                {suggestions.slice(0, 3).map((suggestion, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.suggestionItem}
                    onPress={() => handleCreateFromSuggestion(suggestion)}
                  >
                    <View style={styles.suggestionContent}>
                      <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                      <Text style={styles.suggestionReason}>{suggestion.reason}</Text>
                    </View>
                    <Icon source="plus-circle" size={24} color={COLORS.primary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Upgrade Prompt for AI Goal Suggestions (Free users) */}
      {!canAccessGoalSuggestions && (
        <Card style={[styles.notificationCard, styles.upgradeCard]}>
          <Card.Content>
            <TouchableOpacity
              onPress={() => setUpgradeModalVisible(true)}
              style={styles.upgradePrompt}
              activeOpacity={0.7}
            >
              <View style={styles.upgradeHeader}>
                <Icon source="lightbulb-outline" size={32} color={COLORS.primary} />
                <Text style={styles.upgradeTitle}>Unlock AI Smart Suggestions</Text>
                <IconButton
                  icon="lock-outline"
                  size={20}
                  iconColor={COLORS.primary}
                  style={styles.lockIcon}
                />
              </View>
              <Text style={styles.upgradeDescription}>
                Get personalised goal recommendations based on your workout history and progress. Tap to learn more.
              </Text>
            </TouchableOpacity>
          </Card.Content>
        </Card>
      )}

      {/* Templates Grid */}
      {showTemplates && (
        <Card style={styles.templatesCard}>
          <Card.Content>
            <View style={styles.templatesHeader}>
              <Text style={styles.templatesTitle}>Goal Templates</Text>
              <IconButton
                icon="close"
                size={20}
                onPress={() => setShowTemplates(false)}
              />
            </View>
            <View style={styles.templatesGrid}>
              {templates.map((template) => (
                <TouchableOpacity
                  key={template.id}
                  style={styles.templateItem}
                  onPress={() => handleCreateFromTemplate(template)}
                >
                  <Icon source="trophy" size={32} color={COLORS.primary} />
                  <Text style={styles.templateTitle}>{template.title}</Text>
                  <Text style={styles.templateDescription}>{template.description}</Text>
                  <Chip style={styles.templateChip}>{formatTag(template.category)}</Chip>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}

      {goals.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content>
            <Text style={styles.emptyText}>
              No active goals yet. Create your first goal to start tracking progress!
            </Text>
          </Card.Content>
        </Card>
      ) : (
        goals.map((goal) => {
          const progress = Math.min((goal.current_value / goal.target_value) * 100, 100);
          return (
            <Card key={goal.id} style={styles.goalCard}>
              <Card.Content>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalTitleWide}>{goal.title}</Text>
                  <IconButton
                    icon="delete"
                    size={20}
                    iconColor="#F44336"
                    onPress={() => handleDeleteGoal(goal.id)}
                  />
                </View>
                
                <Chip style={styles.goalTypeChipBelow} mode="outlined">
                  {getGoalTypeLabel(goal.type)}
                </Chip>
                
                {goal.description && (
                  <Text style={styles.goalDescription}>{goal.description}</Text>
                )}
                
                <View style={styles.progressSection}>
                  <View style={styles.progressLabels}>
                    <Text style={styles.progressCurrent}>
                      {goal.current_value} {goal.unit}
                    </Text>
                    <Text style={styles.progressTarget}>
                      Target: {goal.target_value} {goal.unit}
                    </Text>
                  </View>
                  <ProgressBar
                    progress={progress / 100}
                    color={progress >= 100 ? '#4CAF50' : COLORS.primary}
                    style={styles.progressBar}
                  />
                  <Text style={styles.progressPercent}>{Math.round(progress)}% Complete</Text>
                </View>

                {goal.badge && (
                  <View style={styles.badgeSection}>
                    <BadgeIcon icon={goal.badge.icon} size={32} />
                    <Text style={styles.badgeRewardText}>
                      Reward: {goal.badge.name}
                    </Text>
                  </View>
                )}
              </Card.Content>
            </Card>
          );
        })
      )}
    </View>
  );

  const getProgressText = (badge: any) => {
    if (badge.isEarned) return null;
    const { currentValue, targetValue, criteria_type } = badge;
    
    if (criteria_type === 'workout_count') {
      return `${currentValue}/${targetValue} workouts`;
    }
    if (criteria_type === 'streak_days') {
      return `${currentValue}/${targetValue} days`;
    }
    if (criteria_type === 'weekly_consistency') {
      return `${currentValue}/${targetValue} weeks`;
    }
    if (criteria_type === 'pr_count') {
      return `${currentValue}/${targetValue} PRs`;
    }
    if (criteria_type === 'weight_milestone') {
      return `${currentValue}/${targetValue}kg`;
    }
    if (criteria_type === 'cardio_distance') {
      return `${currentValue.toFixed(1)}/${targetValue}km`;
    }
    if (criteria_type === 'cardio_time') {
      return `${currentValue}/${targetValue}min`;
    }
    if (criteria_type === 'flexibility_time') {
      return `${currentValue}/${targetValue}min`;
    }
    return null;
  };

  const renderBadges = () => {
    // Use badgesWithProgress if available, otherwise fall back to badges
    const displayBadges = badgesWithProgress.length > 0 ? badgesWithProgress : badges.map(badge => ({
      ...badge,
      isEarned: myBadges.some(mb => mb.badge_id === badge.id),
      progress: 0,
      currentValue: 0,
      targetValue: badge.criteria_value || 0,
    }));
    
    const unlockedCount = displayBadges.filter(b => b.isEarned).length;
    
    return (
      <View style={styles.tabContent}>
        <Text style={styles.sectionTitle}>
          Achievements ({unlockedCount}/{displayBadges.length} Unlocked)
        </Text>
        
        <View style={styles.badgesGrid}>
          {displayBadges.map((badge) => {
            const progressText = getProgressText(badge);
            
            return (
              <Card 
                key={badge.id} 
                style={[
                  styles.badgeCard, 
                  !badge.isEarned && styles.lockedBadge
                ]}
              >
                <Card.Content style={styles.badgeCardContent}>
                  <View style={!badge.isEarned && styles.lockedIconContainer}>
                    <BadgeIcon icon={badge.icon} size={56} />
                    {!badge.isEarned && (
                      <View style={styles.lockOverlay}>
                        <Icon source="lock" size={24} color="rgba(0,0,0,0.6)" />
                      </View>
                    )}
                  </View>
                  <Text 
                    style={[
                      styles.badgeName,
                      !badge.isEarned && styles.lockedText
                    ]}
                    numberOfLines={2}
                  >
                    {badge.name}
                  </Text>
                  <Text 
                    style={[
                      styles.badgeDescription,
                      !badge.isEarned && styles.lockedText
                    ]}
                    numberOfLines={2}
                  >
                    {badge.description}
                  </Text>
                  
                  {/* Progress Bar for Locked Badges */}
                  {!badge.isEarned && badge.progress > 0 && (
                    <View style={styles.badgeProgressContainer}>
                      <View style={styles.badgeProgressBarBackground}>
                        <View style={[styles.badgeProgressBarFill, { width: `${badge.progress}%` }]} />
                      </View>
                      <Text style={styles.badgeProgressText}>
                        {badge.progress}% {progressText && `• ${progressText}`}
                      </Text>
                    </View>
                  )}
                  
                  {badge.isEarned && (
                    <Chip 
                      style={[
                        styles.tierChip, 
                        { backgroundColor: getTierColor(badge.tier) }
                      ]}
                      textStyle={{ color: '#fff', fontSize: 10 }}
                    >
                      {badge.tier.toUpperCase()}
                    </Chip>
                  )}
                </Card.Content>
              </Card>
            );
          })}
        </View>
      </View>
    );
  };

  const renderStreaks = () => (
    <View style={styles.tabContent}>
      {streaks.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content>
            <Text style={styles.emptyText}>
              No streaks yet. Complete workouts to start building streaks!
            </Text>
          </Card.Content>
        </Card>
      ) : (
        streaks.map((streak) => {
          const isActive = streak.last_activity_date && 
            (new Date().getTime() - new Date(streak.last_activity_date).getTime()) < 48 * 60 * 60 * 1000;
          
          return (
            <Card key={streak.id} style={styles.streakCard}>
              <Card.Content>
                <View style={styles.streakHeader}>
                  <Text style={styles.streakType}>
                    {(streak.streak_type || 'workout').replace('_', ' ').toUpperCase()}
                    {streak.exercise_name && `: ${streak.exercise_name}`}
                  </Text>
                  {isActive && (
                    <Chip style={styles.activeChip} textStyle={{ color: 'white' }}>
                      Active
                    </Chip>
                  )}
                </View>
                
                <View style={styles.streakStats}>
                  <View style={styles.streakStat}>
                    <Text style={styles.streakStatValue}>{streak.current_count}</Text>
                    <Text style={styles.streakStatLabel}>Current</Text>
                  </View>
                  <View style={styles.streakStat}>
                    <Text style={styles.streakStatValue}>{streak.best_count}</Text>
                    <Text style={styles.streakStatLabel}>Best</Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          );
        })
      )}
    </View>
  );

  const getTierColor = (tier: string) => {
    const colors: Record<string, string> = {
      bronze: '#CD7F32',
      silver: '#C0C0C0',
      gold: '#FFD700',
      platinum: '#E5E4E2',
    };
    return colors[tier] || colors.bronze;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Goals & Achievements</Text>
      </View>
      
      <SegmentedButtons
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as any)}
        buttons={[
          { value: 'goals', label: 'Goals' },
          { value: 'badges', label: 'Badges' },
          { value: 'streaks', label: 'Streaks' },
        ]}
        style={styles.tabs}
      />

      <ScrollView style={styles.scrollView}>
        {activeTab === 'goals' && renderGoals()}
        {activeTab === 'badges' && renderBadges()}
        {activeTab === 'streaks' && renderStreaks()}
        <View style={{ height: 80 }} />
      </ScrollView>

      {activeTab === 'goals' && (
        <View style={styles.fabContainer}>
          <FAB
            icon="text-box-multiple"
            style={styles.templatesFabHorizontal}
            color="white"
            onPress={() => {
              console.log('[EnhancedGoals] Templates button pressed');
              setTemplatesMenuVisible(!templatesMenuVisible);
            }}
            label="Templates"
            size="small"
          />
          <FAB
            icon="plus"
            style={styles.fab}
            color="white"
            onPress={() => setModalVisible(true)}
          />
        </View>
      )}
      
      {activeTab === 'goals' && (
        <Portal>
          <Menu
            visible={templatesMenuVisible}
            onDismiss={() => {
              console.log('[EnhancedGoals] Templates menu dismissed');
              setTemplatesMenuVisible(false);
            }}
            anchor={{ x: 300, y: 700 }}
            contentStyle={styles.templatesMenu}
          >
            <ScrollView style={{ maxHeight: 400 }}>
              <Text style={styles.templatesMenuTitle}>Quick Add Goal</Text>
              <Divider />
              {GOAL_TEMPLATES.map((template, index) => (
                <Menu.Item
                  key={index}
                  onPress={() => handleSelectTemplate(template)}
                  title={template.title}
                  titleStyle={styles.templateItemTitle}
                  leadingIcon={() => (
                    <Icon
                      source={
                        template.type === 'strength_pr' ? 'weight-lifter' :
                        template.type === 'workout_frequency' ? 'dumbbell' :
                        template.type === 'weight_target' ? 'scale' :
                        template.type === 'streak' ? 'fire' :
                        template.type === 'distance_time' ? 'speedometer' :
                        'star'
                      }
                      size={20}
                      color={COLORS.primary}
                    />
                  )}
                />
              ))}
            </ScrollView>
          </Menu>
        </Portal>
      )}

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modalContent}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>Create New Goal</Text>
            <Text style={styles.modalSubtitle}>What would you like to achieve?</Text>

            <TextInput
              label="Goal Title *"
              value={formData.title}
              onChangeText={(text) => {
                setFormData({ ...formData, title: text });
                // Smart detection of goal type
                const detected = detectGoalType(text);
                if (detected.type !== formData.type) {
                  setFormData(prev => ({ 
                    ...prev, 
                    title: text,
                    type: detected.type,
                    unit: detected.unit || prev.unit 
                  }));
                }
              }}
              mode="outlined"
              style={styles.input}
              placeholder="e.g., Workout 4x per week, Lose 5kg, Bench press 100kg"
            />

            <TextInput
              label="Description (optional)"
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              mode="outlined"
              multiline
              numberOfLines={2}
              style={styles.input}
            />

            <TextInput
              label="Target Value"
              value={formData.target_value}
              onChangeText={(text) => setFormData({ ...formData, target_value: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Unit"
              value={formData.unit}
              onChangeText={(text) => setFormData({ ...formData, unit: text })}
              mode="outlined"
              style={styles.input}
              placeholder="e.g., workouts, kg, km"
            />

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
                style={styles.modalButton}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleCreateGoal}
                style={styles.modalButton}
                buttonColor={COLORS.primary}
                disabled={!formData.title || !formData.target_value}
              >
                Create Goal
              </Button>
            </View>
          </ScrollView>
        </Modal>

        {/* Progress Log Modal */}
        <Modal
          visible={progressModalVisible}
          onDismiss={() => {
            setProgressModalVisible(false);
            setProgressValue('');
            setSelectedGoalForProgress(null);
          }}
          contentContainerStyle={styles.modalContent}
        >
          <Text style={styles.modalTitle}>Log Progress</Text>
          {selectedGoalForProgress && (
            <>
              <Text style={styles.modalSubtitle}>{selectedGoalForProgress.title}</Text>
              <Text style={styles.progressModalInfo}>
                Current: {selectedGoalForProgress.current_value} {selectedGoalForProgress.unit}
                {' → '}
                Target: {selectedGoalForProgress.target_value} {selectedGoalForProgress.unit}
              </Text>
              <TextInput
                label={`Progress to add (${selectedGoalForProgress.unit})`}
                value={progressValue}
                onChangeText={setProgressValue}
                keyboardType="decimal-pad"
                mode="outlined"
                style={styles.input}
                placeholder="e.g., 5"
              />
              <View style={styles.modalButtons}>
                <Button
                  mode="outlined"
                  onPress={() => {
                    setProgressModalVisible(false);
                    setProgressValue('');
                    setSelectedGoalForProgress(null);
                  }}
                  style={styles.modalButton}
                >
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={handleLogProgress}
                  style={styles.modalButton}
                  buttonColor={COLORS.primary}
                >
                  Log Progress
                </Button>
              </View>
            </>
          )}
        </Modal>
      </Portal>

      {/* Upgrade Modal for Goal Suggestions */}
      <UpgradeModal
        visible={upgradeModalVisible}
        onClose={() => setUpgradeModalVisible(false)}
        title={UPGRADE_MESSAGES.goal_suggestions.title}
        message={UPGRADE_MESSAGES.goal_suggestions.message}
        features={UPGRADE_MESSAGES.goal_suggestions.features}
        source="goal_suggestions"
      />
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
    marginTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 4,
  },
  historyButton: {
    marginBottom: 8,
  },
  historyButtonLabel: {
    fontSize: 13,
    color: COLORS.primary,
  },
  tabs: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
  },
  emptyCard: {
    marginTop: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 14,
  },
  goalCard: {
    marginBottom: 16,
    elevation: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  goalTitleWide: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  goalTypeChipBelow: {
    alignSelf: 'flex-start',
    marginBottom: 8,
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  goalDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  progressSection: {
    marginTop: 12,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressCurrent: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  progressTarget: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'right',
    marginTop: 4,
  },
  badgeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  badgeRewardText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  badgeCard: {
    width: '47%',
    elevation: 2,
    marginBottom: 8,
  },
  badgeCardContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  lockedBadge: {
    opacity: 0.5,
    backgroundColor: '#f5f5f5',
  },
  lockedIconContainer: {
    position: 'relative',
    opacity: 0.4,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedText: {
    color: '#999',
  },
  badgeName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
    color: COLORS.text,
  },
  badgeDescription: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
  tierChip: {
    marginTop: 8,
    alignSelf: 'center',
  },
  badgeProgressContainer: {
    marginTop: 8,
    width: '100%',
    gap: 4,
  },
  badgeProgressBarBackground: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  badgeProgressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  badgeProgressText: {
    fontSize: 9,
    color: '#777',
    fontWeight: '600',
    textAlign: 'center',
  },
  streakCard: {
    marginBottom: 16,
    elevation: 2,
  },
  streakHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  streakType: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  activeChip: {
    backgroundColor: '#4CAF50',
  },
  streakStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  streakStat: {
    alignItems: 'center',
  },
  streakStatValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  streakStatLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  fabContainer: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fab: {
    backgroundColor: '#C62828',
  },
  templatesFabHorizontal: {
    backgroundColor: COLORS.primary,
  },
  templatesMenu: {
    maxWidth: 300,
    backgroundColor: 'white',
  },
  templatesMenuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    padding: 12,
  },
  templateItemTitle: {
    fontSize: 14,
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  typeSelector: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: 'white',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
  },
  notificationCard: {
    marginBottom: 16,
    elevation: 3,
  },
  urgentCard: {
    backgroundColor: '#FFF3E0',
  },
  suggestionCard: {
    backgroundColor: '#E3F2FD',
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  notificationItem: {
    paddingVertical: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
    paddingLeft: 12,
    marginVertical: 4,
  },
  notificationGoalTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  notificationDetails: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  notificationMore: {
    fontSize: 12,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginTop: 8,
  },
  suggestionsContainer: {
    marginTop: 12,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  suggestionContent: {
    flex: 1,
    marginRight: 8,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  suggestionReason: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  templatesButton: {
    marginBottom: 16,
  },
  templatesCard: {
    marginBottom: 16,
  },
  templatesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  templatesTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  templatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginHorizontal: -6,
  },
  templateItem: {
    width: '47%',
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    marginHorizontal: 6,
    marginBottom: 12,
  },
  templateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 8,
    textAlign: 'center',
  },
  templateDescription: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
  templateChip: {
    marginTop: 8,
  },
  progressModalInfo: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  // Upgrade card styles
  upgradeCard: {
    backgroundColor: `${COLORS.primary}05`,
    borderWidth: 2,
    borderColor: `${COLORS.primary}30`,
  },
  upgradePrompt: {
    width: '100%',
  },
  upgradeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  upgradeDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
  },
  lockIcon: {
    margin: 0,
  },
});
