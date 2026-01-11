import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, Platform } from 'react-native';
import { Text, Button, Card, ActivityIndicator, Chip, SegmentedButtons, IconButton } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { WorkoutAdviceModal } from '../../components/WorkoutAdviceModal';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { UPGRADE_MESSAGES } from '../../constants/upgradeMessages';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface WorkoutSourceModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectWorkout: (workout: any) => void;
}

export const WorkoutSourceModal: React.FC<WorkoutSourceModalProps> = ({
  visible,
  onClose,
  onSelectWorkout,
}) => {
  const navigation = useNavigation<NavigationProp>();
  const { canAccessRepSetGo, refreshStatus, refreshLimits } = useSubscription();
  const [tab, setTab] = useState<'blank' | 'templates' | 'repsetgo'>('blank');
  const [templates, setTemplates] = useState<any[]>([]);
  const [repsetgoWorkouts, setRepsetgoWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'for-me'>('all');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [workoutAdviceVisible, setWorkoutAdviceVisible] = useState(false);
  const [selectedWorkoutForAdvice, setSelectedWorkoutForAdvice] = useState<string>('');
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);

  useEffect(() => {
    if (visible) {
      console.log('[WorkoutSourceModal] Modal opened - refreshing subscription status...');
      // CRITICAL: Refresh subscription status when modal opens
      refreshStatus();
      refreshLimits();
      setTab('blank');
      setFilterMode('all');
      loadUserProfile();
    }
  }, [visible, refreshStatus, refreshLimits]);

  useEffect(() => {
    if (visible && tab !== 'blank') {
      loadData();
    }
  }, [tab, filterMode, visible]);

  // Log subscription status when it changes
  useEffect(() => {
    if (visible) {
      console.log('[WorkoutSourceModal] canAccessRepSetGo:', canAccessRepSetGo);
    }
  }, [canAccessRepSetGo, visible]);

  const loadUserProfile = async () => {
    try {
      const profile = await apiService.getUserProfile();
      console.log('WorkoutSourceModal - Loaded profile:', profile);
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadData = async () => {
    if (tab === 'templates') {
      setLoading(true);
      try {
        // Load user's saved workout templates
        // Note: Backend already filters by user_id, so these are YOUR templates
        const data = await apiService.getTemplates();
        setTemplates(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setLoading(false);
      }
    } else if (tab === 'repsetgo') {
      setLoading(true);
      try {
        let data;
        if (filterMode === 'for-me') {
          data = await apiService.getRepSetGoWorkoutsForMe();
        } else {
          data = await apiService.getRepSetGoWorkouts();
        }
        setRepsetgoWorkouts(data);
      } catch (error) {
        console.error('Error loading RepSetGo workouts:', error);
        Alert.alert('Error', 'Failed to load workouts');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFilterChange = (value: string) => {
    if (value === 'for-me') {
      // Check if profile is complete - FIXED: Better validation
      const hasSkillLevel = !!userProfile?.skill_level;
      const hasGender = !!userProfile?.gender;
      const hasGoals = Array.isArray(userProfile?.goals) && userProfile.goals.length > 0;
      
      const isProfileComplete = hasSkillLevel && hasGender && hasGoals;
      
      console.log('Profile check:', {
        hasSkillLevel,
        hasGender,
        hasGoals,
        goals: userProfile?.goals,
        isProfileComplete
      });
      
      if (!isProfileComplete) {
        const message = 'Please complete your profile to get personalised workout recommendations';
        if (Platform.OS === 'web') {
          const shouldNavigate = window.confirm(message + '\n\nGo to profile now?');
          if (shouldNavigate) {
            onClose();
            navigation.navigate('Profile');
          }
        } else {
          Alert.alert(
            'Complete Profile',
            message,
            [
              { text: 'Later', style: 'cancel' },
              {
                text: 'Go to Profile',
                onPress: () => {
                  onClose();
                  navigation.navigate('Profile');
                },
              },
            ]
          );
        }
        return;
      }
    }
    setFilterMode(value as 'all' | 'for-me');
  };

  const handleSelectBlank = () => {
    onClose();
    onSelectWorkout(null);
  };

  const handleSelectTemplate = (template: any) => {
    console.log('[WorkoutSourceModal] Template selected:', JSON.stringify(template, null, 2));
    onClose();
    const payload = { type: 'template', data: template };
    console.log('[WorkoutSourceModal] Calling onSelectWorkout with:', JSON.stringify(payload, null, 2));
    onSelectWorkout(payload);
  };

  const handleDeleteTemplate = async (templateId: string) => {
    Alert.alert(
      'Delete Template',
      'Are you sure you want to delete this template?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteTemplate(templateId);
              // Reload templates
              loadData();
              Alert.alert('Success', 'Template deleted successfully');
            } catch (error) {
              console.error('Error deleting template:', error);
              Alert.alert('Error', 'Failed to delete template');
            }
          },
        },
      ]
    );
  };

  const handleSelectRepSetGo = (workout: any) => {
    console.log('[WorkoutSourceModal] RepSetGo selected:', JSON.stringify(workout, null, 2));
    onClose();
    const payload = { type: 'repsetgo', data: workout };
    console.log('[WorkoutSourceModal] Calling onSelectWorkout with:', JSON.stringify(payload, null, 2));
    onSelectWorkout(payload);
  };

  const handleShowWorkoutAdvice = (workoutName: string) => {
    setSelectedWorkoutForAdvice(workoutName);
    setWorkoutAdviceVisible(true);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Start Workout</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        <SegmentedButtons
          value={tab}
          onValueChange={(value) => {
            // Gate check for RepSetGo tab
            if (value === 'repsetgo' && !canAccessRepSetGo) {
              setUpgradeModalVisible(true);
              return;
            }
            setTab(value as 'blank' | 'templates' | 'repsetgo');
          }}
          buttons={[
            { value: 'blank', label: 'Blank' },
            { value: 'templates', label: 'Templates' },
            { 
              value: 'repsetgo', 
              label: 'RepSetGo',
              icon: !canAccessRepSetGo ? 'lock' : undefined,
            },
          ]}
          style={styles.tabs}
        />

        <ScrollView style={styles.content}>
          {tab === 'blank' && (
            <Card style={styles.card}>
              <Card.Content>
                <Text variant="titleLarge" style={styles.cardTitle}>
                  Start Blank Workout
                </Text>
                <Text variant="bodyMedium" style={styles.cardDescription}>
                  Create a custom workout from scratch.
                </Text>
                <Button
                  mode="contained"
                  onPress={handleSelectBlank}
                  style={styles.startButton}
                >
                  Start Blank Workout
                </Button>
              </Card.Content>
            </Card>
          )}

          {tab === 'templates' && (
            <>
              {loading ? (
                <ActivityIndicator size="large" style={styles.loader} />
              ) : templates.length === 0 ? (
                <Card style={styles.card}>
                  <Card.Content>
                    <Text style={styles.emptyText}>No templates found</Text>
                    <Text style={styles.emptySubtext}>
                      Save a workout from your history to create a reusable template.
                    </Text>
                  </Card.Content>
                </Card>
              ) : (
                templates.map((template) => (
                  <Card key={template.id} style={styles.card}>
                    <Card.Content>
                      <View style={styles.templateHeader}>
                        <Text variant="titleMedium" style={styles.workoutName}>
                          {template.name}
                        </Text>
                        <IconButton
                          icon="delete"
                          size={20}
                          iconColor={COLORS.error}
                          onPress={() => handleDeleteTemplate(template.id)}
                          style={styles.deleteButton}
                        />
                      </View>
                      {template.description && (
                        <Text variant="bodySmall" style={styles.description}>
                          {template.description}
                        </Text>
                      )}
                      {template.exercises && template.exercises.length > 0 && (
                        <Text variant="bodySmall" style={styles.exerciseCount}>
                          {template.exercises.length} exercises
                        </Text>
                      )}
                      <Button
                        mode="outlined"
                        onPress={() => handleSelectTemplate(template)}
                        style={styles.selectButton}
                      >
                        Use Template
                      </Button>
                    </Card.Content>
                  </Card>
                ))
              )}
            </>
          )}

          {tab === 'repsetgo' && (
            <>
              <SegmentedButtons
                value={filterMode}
                onValueChange={handleFilterChange}
                buttons={[
                  { value: 'all', label: 'All Workouts' },
                  { value: 'for-me', label: 'For Me' },
                ]}
                style={styles.filterButtons}
              />

              {loading ? (
                <ActivityIndicator size="large" style={styles.loader} />
              ) : repsetgoWorkouts.length === 0 ? (
                <Card style={styles.card}>
                  <Card.Content>
                    <Text style={styles.emptyText}>No workouts found</Text>
                  </Card.Content>
                </Card>
              ) : (
                repsetgoWorkouts.map((workout) => (
                  <Card key={workout.id} style={styles.card}>
                    <Card.Content style={styles.cardContentWithIcon}>
                      {/* Info Icon in Top Right */}
                      <TouchableOpacity
                        style={styles.infoIconButton}
                        onPress={() => handleShowWorkoutAdvice(workout.name)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Ionicons name="information-circle" size={24} color={COLORS.primary} />
                      </TouchableOpacity>

                      <Text variant="titleMedium" style={styles.workoutName}>
                        {workout.name}
                      </Text>
                      {workout.description && (
                        <Text variant="bodySmall" style={styles.description}>
                          {workout.description}
                        </Text>
                      )}
                      {/* FIXED: Better tag styling with proper sizing and spacing */}
                      <View style={styles.tagContainer}>
                        {workout.difficulty && (
                          <Chip 
                            mode="outlined"
                            compact
                            style={styles.tag} 
                            textStyle={styles.tagText}
                          >
                            {workout.difficulty.toUpperCase()}
                          </Chip>
                        )}
                        {workout.estimated_duration && (
                          <Chip 
                            mode="outlined"
                            compact
                            style={styles.tag} 
                            textStyle={styles.tagText}
                          >
                            {workout.estimated_duration} min
                          </Chip>
                        )}
                      </View>
                      <Button
                        mode="outlined"
                        onPress={() => handleSelectRepSetGo(workout)}
                        style={styles.selectButton}
                      >
                        Start Workout
                      </Button>
                    </Card.Content>
                  </Card>
                ))
              )}
            </>
          )}
        </ScrollView>

        {/* Workout Advice Modal */}
        <WorkoutAdviceModal
          visible={workoutAdviceVisible}
          onDismiss={() => setWorkoutAdviceVisible(false)}
          workoutName={selectedWorkoutForAdvice}
        />

        {/* Upgrade Modal for RepSetGo */}
        <UpgradeModal
          visible={upgradeModalVisible}
          onClose={() => setUpgradeModalVisible(false)}
          onUpgrade={() => {
            console.log('[WorkoutSourceModal] UpgradeModal navigating - closing parent modal');
            onClose(); // Close WorkoutSourceModal so Paywall is visible on top
          }}
          title={UPGRADE_MESSAGES.repsetgo_workouts.title}
          message={UPGRADE_MESSAGES.repsetgo_workouts.message}
          features={UPGRADE_MESSAGES.repsetgo_workouts.features}
          source="repsetgo_workouts"
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 48,
    backgroundColor: COLORS.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  closeButton: {
    fontSize: 28,
    color: 'white',
    fontWeight: '300',
  },
  tabs: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  filterButtons: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  cardContentWithIcon: {
    position: 'relative',
  },
  infoIconButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 10,
    padding: 4,
  },
  cardTitle: {
    marginBottom: 8,
    color: COLORS.primary,
  },
  cardDescription: {
    marginBottom: 16,
    color: COLORS.textLight,
  },
  workoutName: {
    marginBottom: 4,
    color: COLORS.text,
  },
  description: {
    marginBottom: 4,
    color: COLORS.textLight,
  },
  exerciseCount: {
    marginBottom: 8,
    color: COLORS.textLight,
    fontStyle: 'italic',
  },
  tagContainer: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 8,
    flexWrap: 'wrap',
  },
  tag: {
    height: 28,
    backgroundColor: 'transparent',
    borderColor: COLORS.primary,
    borderRadius: 20, // Rounded bubble effect
  },
  tagText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 16,
  },
  startButton: {
    marginTop: 8,
  },
  selectButton: {
    marginTop: 8,
  },
  loader: {
    marginTop: 32,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  emptySubtext: {
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.textLight,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  deleteButton: {
    margin: 0,
  },
});
