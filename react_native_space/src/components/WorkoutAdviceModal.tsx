import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Text, Surface, Divider, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';
import { WORKOUT_ADVICE, WorkoutAdvice } from '../data/workoutAdvice';
import { Ionicons } from '@expo/vector-icons';

interface WorkoutAdviceModalProps {
  visible: boolean;
  onDismiss: () => void;
  workoutName: string;
}

// Default advice for workouts without specific guidance
const defaultAdvice: WorkoutAdvice = {
  warmUp: [
    '5-7 minutes of light cardio (treadmill, bike, or rowing)',
    'Dynamic stretches: Arm circles, leg swings, hip circles',
    'Activation exercises for target muscle groups'
  ],
  coolDown: [
    '5 minutes walking to lower heart rate',
    'Static stretches for major muscle groups',
    'Focus on areas worked during the session'
  ],
  restPeriods: 'Rest 60-90 seconds between sets for hypertrophy, 2-3 minutes for strength work.',
  tips: [
    'Focus on proper form over heavy weight',
    'Control both the lifting and lowering phases',
    'Breathe consistently - exhale on exertion',
    'Track your weights and aim for progressive overload',
    'Stay hydrated throughout your workout'
  ],
  stretches: [
    'Hamstring stretch - 30 seconds each side',
    'Quad stretch - 30 seconds each side',
    'Chest stretch - 30 seconds',
    'Shoulder stretch - 30 seconds each side',
    'Child\'s pose - 60 seconds for full body relaxation'
  ]
};

export const WorkoutAdviceModal: React.FC<WorkoutAdviceModalProps> = ({
  visible,
  onDismiss,
  workoutName,
}) => {
  // Look up advice for this workout, use default if not found
  const advice = WORKOUT_ADVICE[workoutName] || defaultAdvice;
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onDismiss}
    >
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Ionicons name="information-circle" size={28} color={COLORS.primary} />
            <Text style={styles.headerTitle}>Workout Guide</Text>
          </View>
          <TouchableOpacity onPress={onDismiss} style={styles.closeButton}>
            <Ionicons name="close" size={28} color="#666" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Workout Name - Only show if workout has a name */}
          {workoutName && workoutName.trim() !== '' && (
            <Surface style={styles.workoutNameCard}>
              <Text style={styles.workoutName}>{workoutName}</Text>
            </Surface>
          )}

          {/* Warm-Up Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="flame" size={24} color="#FF6B6B" />
              <Text style={styles.sectionTitle}>Warm-Up</Text>
            </View>
            <Surface style={styles.card}>
              {advice.warmUp.map((item, index) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.listText}>{item}</Text>
                </View>
              ))}
            </Surface>
          </View>

          {/* Rest Periods */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="timer" size={24} color="#4ECDC4" />
              <Text style={styles.sectionTitle}>Rest Periods</Text>
            </View>
            <Surface style={styles.card}>
              <Text style={styles.restText}>{advice.restPeriods}</Text>
            </Surface>
          </View>

          {/* Pro Tips */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="bulb" size={24} color="#FFD93D" />
              <Text style={styles.sectionTitle}>Pro Tips</Text>
            </View>
            <Surface style={styles.card}>
              {advice.tips.map((tip, index) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.tipIcon}>💡</Text>
                  <Text style={styles.listText}>{tip}</Text>
                </View>
              ))}
            </Surface>
          </View>

          {/* Stretches (if available) */}
          {advice.stretches && advice.stretches.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="fitness" size={24} color="#A8DADC" />
                <Text style={styles.sectionTitle}>Recommended Stretches</Text>
              </View>
              <Surface style={styles.card}>
                {advice.stretches.map((stretch, index) => (
                  <View key={index} style={styles.listItem}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={styles.listText}>{stretch}</Text>
                  </View>
                ))}
              </Surface>
            </View>
          )}

          {/* Cool-Down Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="snow" size={24} color="#95E1D3" />
              <Text style={styles.sectionTitle}>Cool-Down</Text>
            </View>
            <Surface style={styles.card}>
              {advice.coolDown.map((item, index) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.listText}>{item}</Text>
                </View>
              ))}
            </Surface>
          </View>

          {/* Bottom Spacing */}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  workoutNameCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  workoutName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  card: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingRight: 8,
  },
  bullet: {
    fontSize: 16,
    color: COLORS.primary,
    marginRight: 12,
    marginTop: 2,
    fontWeight: 'bold',
  },
  tipIcon: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  listText: {
    fontSize: 15,
    color: '#333',
    flex: 1,
    lineHeight: 22,
  },
  restText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    textAlign: 'center',
  },
});
