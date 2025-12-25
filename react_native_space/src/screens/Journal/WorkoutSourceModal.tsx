import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Text, Button, Card, ActivityIndicator, Chip, SegmentedButtons } from 'react-native-paper';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';

interface WorkoutSourceModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSelectBlank: () => void;
  onSelectTemplate: (template: any) => void;
  onSelectRepSetGo: (workout: any) => void;
}

export const WorkoutSourceModal: React.FC<WorkoutSourceModalProps> = ({
  visible,
  onDismiss,
  onSelectBlank,
  onSelectTemplate,
  onSelectRepSetGo,
}) => {
  const [tab, setTab] = useState<'blank' | 'templates' | 'repsetgo'>('blank');
  const [templates, setTemplates] = useState<any[]>([]);
  const [repsetgoWorkouts, setRepsetgoWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterMode, setFilterMode] = useState<'for-me' | 'all'>('for-me');

  useEffect(() => {
    if (visible) {
      // Reset to blank tab when modal opens
      setTab('blank');
      setFilterMode('for-me');
    }
  }, [visible]);

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible, tab, filterMode]);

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
        console.log('WorkoutSourceModal: Loading RepSetGo workouts, mode:', filterMode);
        const data = filterMode === 'for-me' 
          ? await apiService.getRepSetGoWorkoutsForMe()
          : await apiService.getRepSetGoWorkouts({});
        console.log('WorkoutSourceModal: Loaded', data.length, 'workouts');
        setRepsetgoWorkouts(data);
      } catch (error) {
        console.error('WorkoutSourceModal: Error loading RepSetGo workouts:', error);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onDismiss}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Start Workout</Text>

          {/* Tab selector */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, tab === 'blank' && styles.tabActive]}
              onPress={() => setTab('blank')}
            >
              <Text style={[styles.tabText, tab === 'blank' && styles.tabTextActive]}>
                Blank
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'templates' && styles.tabActive]}
              onPress={() => setTab('templates')}
            >
              <Text style={[styles.tabText, tab === 'templates' && styles.tabTextActive]}>
                My Templates
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'repsetgo' && styles.tabActive]}
              onPress={() => setTab('repsetgo')}
            >
              <Text style={[styles.tabText, tab === 'repsetgo' && styles.tabTextActive]}>
                RepSetGo
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView style={styles.scrollContent}>
            {tab === 'blank' && (
              <View style={styles.blankTab}>
                <Text style={styles.description}>
                  Start with a blank workout and add exercises as you go
                </Text>
                <Button
                  mode="contained" textColor="white"
                  onPress={() => {
                    onSelectBlank();
                    onDismiss();
                  }}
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
                    No templates yet. Save a workout as a template to reuse it later!
                  </Text>
                ) : (
                  templates.map((template) => (
                    <TouchableOpacity
                      key={template.id}
                      onPress={() => {
                        onSelectTemplate(template);
                        onDismiss();
                      }}
                    >
                      <Card style={styles.workoutCard}>
                        <Card.Content>
                          <Text style={styles.workoutName}>{template.name}</Text>
                          {template.description && (
                            <Text style={styles.workoutDescription}>{template.description}</Text>
                          )}
                          <Text style={styles.exerciseCount}>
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
                    onValueChange={(value) => setFilterMode(value as 'for-me' | 'all')}
                    buttons={[
                      {
                        value: 'for-me',
                        label: 'For Me',
                        style: filterMode === 'for-me' ? { backgroundColor: COLORS.primary } : {},
                      },
                      {
                        value: 'all',
                        label: 'All Workouts',
                        style: filterMode === 'all' ? { backgroundColor: COLORS.primary } : {},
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
                      ? 'No RepSetGo workouts match your profile. Try "All Workouts" or complete your profile.'
                      : 'No RepSetGo workouts available'}
                  </Text>
                ) : (
                  repsetgoWorkouts.map((workout) => (
                    <TouchableOpacity
                      key={workout.id}
                      onPress={() => {
                        onSelectRepSetGo(workout);
                        onDismiss();
                      }}
                    >
                      <Card style={styles.workoutCard}>
                        <Card.Content>
                          <View style={styles.workoutHeader}>
                            <Text style={styles.workoutName}>{workout.name}</Text>
                            <Chip style={styles.difficultyChip} textStyle={{ ...styles.chipText, color: COLORS.white }}>
                              {workout.difficulty}
                            </Chip>
                          </View>
                          <Text style={styles.workoutDescription}>{workout.description}</Text>
                          <View style={styles.tagsContainer}>
                            {workout.tags?.slice(0, 3).map((tag: string, index: number) => (
                              <Chip key={index} style={styles.tagChip} textStyle={{ ...styles.chipText, color: COLORS.primary }}>
                                {tag}
                              </Chip>
                            ))}
                          </View>
                          <Text style={styles.exerciseCount}>
                            {workout.exercises?.length || 0} exercises • {workout.duration_min} min
                          </Text>
                        </Card.Content>
                      </Card>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </ScrollView>

          <Button mode="outlined" onPress={onDismiss} style={styles.cancelButton}>
            Cancel
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 32,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: COLORS.white,
  },
  tabText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  scrollContent: {
    maxHeight: 400,
  },
  blankTab: {
    padding: 16,
  },
  description: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 24,
  },
  startButton: {
    marginTop: 8,
  },
  workoutCard: {
    backgroundColor: COLORS.white,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  workoutDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  exerciseCount: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 8,
  },
  difficultyChip: {
    height: 24,
    backgroundColor: COLORS.primary,
  },
  tagChip: {
    height: 24,
    backgroundColor: COLORS.background,
  },
  chipText: {
    fontSize: 11,
    marginVertical: 0,
    color: COLORS.white,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 32,
    paddingHorizontal: 16,
  },
  filterContainer: {
    marginBottom: 16,
  },
  segmentedButtons: {
    backgroundColor: COLORS.white,
  },
  cancelButton: {
    marginTop: 16,
  },
});
