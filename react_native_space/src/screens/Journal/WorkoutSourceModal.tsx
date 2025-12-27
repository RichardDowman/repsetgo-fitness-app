import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, Platform } from 'react-native';
import { Text, Button, Card, ActivityIndicator, Chip, SegmentedButtons } from 'react-native-paper';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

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
  const [tab, setTab] = useState<'blank' | 'templates' | 'repsetgo'>('blank');
  const [templates, setTemplates] = useState<any[]>([]);
  const [repsetgoWorkouts, setRepsetgoWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'for-me'>('all');
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (visible) {
      setTab('blank');
      setFilterMode('all');
      loadUserProfile();
    }
  }, [visible]);

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible, tab, filterMode]);

  const loadUserProfile = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setUserProfile(profile);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const loadData = async () => {
    if (tab === 'templates') {
      setLoading(true);
      try {
        const data = await apiService.getTemplates();
        setTemplates(data);
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setLoading(false);
      }
    } else if (tab === 'repsetgo') {
      setLoading(true);
      try {
        const data = filterMode === 'for-me'
          ? await apiService.getRepSetGoWorkoutsForMe()
          : await apiService.getRepSetGoWorkouts(false);
        setRepsetgoWorkouts(data);
      } catch (error) {
        console.error('Error loading RepSetGo workouts:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFilterChange = (value: string) => {
    if (value === 'for-me') {
      // Check if profile is complete
      const isProfileComplete = userProfile?.skill_level && userProfile?.gender && userProfile?.goals?.length > 0;
      
      if (!isProfileComplete) {
        const message = 'Please complete your profile to get personalized workout recommendations';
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
    onClose();
    onSelectWorkout(template);
  };

  const handleSelectRepSetGo = (workout: any) => {
    onClose();
    onSelectWorkout(workout);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Start Workout</Text>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, tab === 'blank' && styles.activeTab]}
              onPress={() => setTab('blank')}
            >
              <Text style={[styles.tabText, tab === 'blank' && styles.activeTabText]}>
                Blank
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'templates' && styles.activeTab]}
              onPress={() => setTab('templates')}
            >
              <Text style={[styles.tabText, tab === 'templates' && styles.activeTabText]}>
                My Templates
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'repsetgo' && styles.activeTab]}
              onPress={() => setTab('repsetgo')}
            >
              <Text style={[styles.tabText, tab === 'repsetgo' && styles.activeTabText]}>
                RepSetGo
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {tab === 'blank' && (
              <View>
                <Text style={styles.description}>
                  Start with a blank workout and add exercises as you go.
                </Text>
                <Button
                  mode="contained"
                  onPress={handleSelectBlank}
                  style={styles.startButton}
                  buttonColor={COLORS.primary}
                  textColor="white"
                >
                  Start Blank Workout
                </Button>
              </View>
            )}

            {tab === 'templates' && (
              <View>
                {loading ? (
                  <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
                ) : templates.length === 0 ? (
                  <Text style={styles.emptyText}>
                    No templates saved yet. Complete a workout and save it as a template!
                  </Text>
                ) : (
                  templates.map((template) => (
                    <TouchableOpacity
                      key={template.id}
                      onPress={() => handleSelectTemplate(template)}
                    >
                      <Card style={styles.workoutCard}>
                        <Card.Content>
                          <Text style={styles.workoutName}>{template.name}</Text>
                          <Text style={styles.workoutMeta}>
                            {template.exercises?.length || 0} exercises
                          </Text>
                        </Card.Content>
                      </Card>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}

            {tab === 'repsetgo' && (
              <View>
                <View style={styles.filterContainer}>
                  <SegmentedButtons
                    value={filterMode}
                    onValueChange={handleFilterChange}
                    buttons={[
                      {
                        value: 'all',
                        label: 'All Workouts',
                        style: {
                          backgroundColor: filterMode === 'all' ? COLORS.primary : 'transparent',
                        },
                        labelStyle: {
                          color: filterMode === 'all' ? 'white' : COLORS.primary,
                        },
                      },
                      {
                        value: 'for-me',
                        label: 'For Me',
                        style: {
                          backgroundColor: filterMode === 'for-me' ? COLORS.primary : 'transparent',
                        },
                        labelStyle: {
                          color: filterMode === 'for-me' ? 'white' : COLORS.primary,
                        },
                      },
                    ]}
                    style={styles.segmentedButtons}
                  />
                </View>

                {loading ? (
                  <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
                ) : repsetgoWorkouts.length === 0 ? (
                  <Text style={styles.emptyText}>
                    {filterMode === 'for-me'
                      ? 'No workouts match your profile. Try "All Workouts" or complete your profile.'
                      : 'No RepSetGo workouts available'}
                  </Text>
                ) : (
                  repsetgoWorkouts.map((workout) => (
                    <TouchableOpacity
                      key={workout.id}
                      onPress={() => handleSelectRepSetGo(workout)}
                    >
                      <Card style={styles.workoutCard}>
                        <Card.Content>
                          <View style={styles.workoutHeader}>
                            <Text style={styles.workoutName}>{workout.name}</Text>
                            <Chip
                              style={[
                                styles.difficultyChip,
                                { backgroundColor: getDifficultyColor(workout.difficulty) },
                              ]}
                              textStyle={{ color: 'white', fontSize: 11 }}
                            >
                              {workout.difficulty}
                            </Chip>
                          </View>
                          <Text style={styles.workoutDescription}>{workout.description}</Text>
                          <View style={styles.workoutTags}>
                            {workout.target_goals?.map((goal: string, idx: number) => (
                              <Chip key={idx} style={styles.tagChip} textStyle={{ fontSize: 11 }}>
                                {goal}
                              </Chip>
                            ))}
                          </View>
                          <Text style={styles.workoutMeta}>
                            {workout.exercises?.length || 0} exercises{workout.estimated_duration ? ` • ${workout.estimated_duration} min` : ''}
                          </Text>
                        </Card.Content>
                      </Card>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </ScrollView>

          <Button
            mode="outlined"
            onPress={onClose}
            style={styles.cancelButton}
            textColor={COLORS.primary}
          >
            Cancel
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty?.toLowerCase()) {
    case 'beginner':
      return '#10b981';
    case 'intermediate':
      return '#f59e0b';
    case 'advanced':
      return '#ef4444';
    default:
      return COLORS.primary;
  }
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: 'white',
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textLight,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  content: {
    maxHeight: 400,
  },
  description: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
  startButton: {
    marginVertical: 10,
  },
  filterContainer: {
    marginBottom: 16,
  },
  segmentedButtons: {
    borderRadius: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 14,
    marginTop: 20,
    paddingHorizontal: 20,
  },
  workoutCard: {
    marginBottom: 12,
    elevation: 2,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  difficultyChip: {
    marginLeft: 8,
  },
  workoutDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  workoutTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  tagChip: {
    height: 24,
  },
  workoutMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  cancelButton: {
    marginTop: 16,
    borderColor: COLORS.primary,
  },
});
