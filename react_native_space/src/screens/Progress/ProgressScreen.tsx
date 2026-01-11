import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Dimensions,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Text,
  Card,
  Button,
  TextInput,
  FAB,
  ActivityIndicator,
  Portal,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-chart-kit';
import DateTimePicker from '@react-native-community/datetimepicker';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { ProgressEntry } from '../../types';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { UpgradeModal } from '../../components/subscription/UpgradeModal';
import { UPGRADE_MESSAGES } from '../../constants/upgradeMessages';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

type ProgressScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const screenWidth = Dimensions.get('window').width;

export const ProgressScreen: React.FC = () => {
  const navigation = useNavigation<ProgressScreenNavigationProp>();
  const { canAccessExerciseProgression, refreshStatus, refreshLimits } = useSubscription();
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [newDate, setNewDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [upgradeModalVisible, setUpgradeModalVisible] = useState(false);
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');

  useFocusEffect(
    React.useCallback(() => {
      console.log('[ProgressScreen] Screen focused - refreshing subscription...');
      refreshStatus();
      refreshLimits();
      loadProgress();
      loadWeightUnit();
    }, [refreshStatus, refreshLimits])
  );

  const loadWeightUnit = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setWeightUnit(profile.weight_unit || 'kg');
    } catch (error) {
      console.error('Failed to load weight unit preference:', error);
    }
  };

  const loadProgress = async () => {
    try {
      const response = await apiService.getProgress();
      console.log('ProgressScreen: Received progress response:', response);
      
      // Backend returns {entries: [], trend: string}
      const entries = response?.entries || response;
      const dataArray = Array.isArray(entries) ? entries : [];
      
      console.log('ProgressScreen: Progress entries:', dataArray.length);
      
      // Sort by date, oldest first for chart
      const sorted = dataArray.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      setProgress(sorted);
    } catch (error) {
      console.error('Error loading progress:', error);
      Alert.alert('Error', 'Failed to load progress data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProgress();
  };

  const handleAddProgress = async () => {
    console.log('handleAddProgress called');
    const weight = parseFloat(newWeight);
    console.log('Parsed weight:', weight);
    
    if (!weight || weight <= 0) {
      console.log('Validation failed: invalid weight');
      Alert.alert('Error', 'Please enter a valid weight');
      return;
    }

    setSubmitting(true);
    try {
      const data = {
        weight,
        date: newDate.toISOString(),
      };
      console.log('Sending progress data:', data);
      
      // FIXED: Use correct API method name
      const result = await apiService.addProgressEntry(data);
      console.log('Progress created successfully:', result);
      
      setNewWeight('');
      setNewDate(new Date());
      setShowAddForm(false);
      loadProgress();
      Alert.alert('Success', 'Weight entry added!');
    } catch (error: any) {
      console.error('Error adding progress:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      const errorMessage = error.response?.data?.message 
        || error.message 
        || 'Failed to add weight entry';
      
      Alert.alert('Error', errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const getChartData = () => {
    if (progress.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [0] }],
      };
    }

    // Take last 10 entries for the chart
    const recentProgress = progress.slice(-10);
    return {
      labels: recentProgress.map((p) => {
        const date = new Date(p.date);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = String(date.getFullYear()).slice(-2);
        return `${day}/${month}/${year}`;
      }),
      datasets: [
        {
          data: recentProgress.map((p) => p.weight),
        },
      ],
    };
  };

  const getLatestWeight = () => {
    if (progress.length === 0) return null;
    return progress[progress.length - 1];
  };

  const getWeightChange = () => {
    if (progress.length < 2) return null;
    const latest = progress[progress.length - 1].weight;
    const previous = progress[progress.length - 2].weight;
    return (latest - previous).toFixed(1);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const latestWeight = getLatestWeight();
  const weightChange = getWeightChange();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={styles.title}>Progress Tracker</Text>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('BodyMeasurements')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#3B72B8', '#09428A', '#08366F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionButtonText}>Body Tracking</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              if (canAccessExerciseProgression) {
                navigation.navigate('ExerciseProgression');
              } else {
                setUpgradeModalVisible(true);
              }
            }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#3B72B8', '#09428A', '#08366F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.actionGradient}
            >
              <View style={styles.actionButtonContent}>
                <Text style={styles.actionButtonText}>Exercise Progression</Text>
                {!canAccessExerciseProgression && (
                  <Icon name="lock" size={16} color="#FFF" style={styles.lockIcon} />
                )}
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Goals')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#3B72B8', '#09428A', '#08366F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionButtonText}>Goals & Streaks</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('AchievementHistory')}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={['#3B72B8', '#09428A', '#08366F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.actionGradient}
            >
              <Text style={styles.actionButtonText}>Timeline</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Body Weight</Text>

        {latestWeight ? (
          <>
            <Card style={styles.card}>
              <Card.Content>
                <Text style={styles.currentWeightLabel}>Current Weight</Text>
                <Text style={styles.currentWeightValue}>
                  {latestWeight.weight} {weightUnit}
                </Text>
                <Text style={styles.currentWeightDate}>
                  {new Date(latestWeight.date).toLocaleDateString()}
                </Text>
                {weightChange && (
                  <Text
                    style={[
                      styles.weightChange,
                      parseFloat(weightChange) > 0
                        ? styles.weightIncrease
                        : styles.weightDecrease,
                    ]}
                  >
                    {parseFloat(weightChange) > 0 ? '+' : ''}
                    {weightChange} {weightUnit} from last entry
                  </Text>
                )}
              </Card.Content>
            </Card>

            {progress.length > 1 && (
              <Card style={styles.card}>
                <Card.Content>
                  <Text style={styles.chartTitle}>Weight Trend (Last 10 Entries)</Text>
                  <LineChart
                    data={getChartData()}
                    width={screenWidth - 64}
                    height={220}
                    chartConfig={{
                      backgroundColor: COLORS.white,
                      backgroundGradientFrom: COLORS.white,
                      backgroundGradientTo: COLORS.white,
                      decimalPlaces: 1,
                      color: (opacity = 1) => `rgba(0, 31, 84, ${opacity})`,
                      labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
                      style: {
                        borderRadius: 16,
                      },
                      propsForDots: {
                        r: '5',
                        strokeWidth: '2',
                        stroke: COLORS.accent,
                      },
                    }}
                    bezier
                    style={styles.chart}
                    horizontalLabelRotation={45}
                  />
                </Card.Content>
              </Card>
            )}
          </>
        ) : (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.emptyText}>No weight entries yet</Text>
              <Text style={styles.emptySubtext}>
                Start tracking your progress by adding your first weight entry!
              </Text>
            </Card.Content>
          </Card>
        )}


      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        color={COLORS.white}
        onPress={() => setShowAddForm(!showAddForm)}
      />

      {/* Add Weight Entry Modal */}
      <Portal>
        <Modal
          visible={showAddForm}
          onDismiss={() => setShowAddForm(false)}
          transparent
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Weight Entry</Text>

              <TextInput
                label={`Weight (${weightUnit})`}
                value={newWeight}
                onChangeText={setNewWeight}
                keyboardType="numeric"
                mode="outlined"
                style={styles.modalInput}
                outlineColor={COLORS.border}
                activeOutlineColor={COLORS.primary}
              />

              <Button
                mode="outlined"
                onPress={() => setShowDatePicker(true)}
                style={styles.modalDateButton}
              >
                Date: {newDate.toLocaleDateString()}
              </Button>

              {showDatePicker && (
                <DateTimePicker
                  value={newDate}
                  mode="date"
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setNewDate(selectedDate);
                  }}
                />
              )}

              <View style={styles.modalActions}>
                <Button
                  mode="outlined"
                  onPress={() => setShowAddForm(false)}
                  style={styles.modalActionButton}
                >
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={handleAddProgress}
                  loading={submitting}
                  disabled={submitting}
                  style={styles.modalActionButton}
                  buttonColor={COLORS.success}
                  textColor="white"
                >
                  Add Entry
                </Button>
              </View>
            </View>
          </View>
        </Modal>
      </Portal>

      {/* Upgrade Modal for Exercise Progression */}
      <UpgradeModal
        visible={upgradeModalVisible}
        onClose={() => setUpgradeModalVisible(false)}
        title={UPGRADE_MESSAGES.exercise_progression.title}
        message={UPGRADE_MESSAGES.exercise_progression.message}
        features={UPGRADE_MESSAGES.exercise_progression.features}
        source="exercise_progression"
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 16,
  },
  currentWeightLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  currentWeightValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginVertical: 8,
  },
  currentWeightDate: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  weightChange: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
  },
  weightIncrease: {
    color: COLORS.accent,
  },
  weightDecrease: {
    color: COLORS.success,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  dateButton: {
    marginBottom: 16,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
  },
  formButton: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.accent,
  },
  quickActions: {
    marginBottom: 16,
  },
  actionButton: {
    borderRadius: 14,
    marginBottom: 12,
    overflow: 'hidden',
  },
  actionGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  modalDateButton: {
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalActionButton: {
    flex: 1,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  lockIcon: {
    marginLeft: 4,
  },
});
