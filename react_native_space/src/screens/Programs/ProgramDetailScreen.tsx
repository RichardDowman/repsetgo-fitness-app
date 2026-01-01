import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, ActivityIndicator, IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, RouteProp, useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';
import { WorkoutAdviceModal } from '../../components/WorkoutAdviceModal';
import { getWorkoutAdvice } from '../../data/workoutAdvice';

type ProgramDetailRouteProp = RouteProp<RootStackParamList, 'ProgramDetail'>;
type ProgramDetailNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProgramDetailScreen: React.FC = () => {
  const route = useRoute<ProgramDetailRouteProp>();
  const navigation = useNavigation<ProgramDetailNavigationProp>();
  const { programId } = route.params;
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [program, setProgram] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [showAdvice, setShowAdvice] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadProgram();
    }, [])
  );

  const loadProgram = async () => {
    try {
      const [programData, userPrograms] = await Promise.all([
        apiService.getWorkoutProgram(programId),
        apiService.getUserPrograms(),
      ]);
      setProgram(programData);
      setIsEnrolled(userPrograms.some((up: any) => up.program_id === programId));
    } catch (error) {
      console.error('Error loading program:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await apiService.enrollInProgram(programId);
      setIsEnrolled(true);
      alert('Enrolled successfully!');
    } catch (error: any) {
      console.error('Error enrolling:', error);
      alert(error?.response?.data?.message || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!program) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Program not found</Text>
      </View>
    );
  }

  const weekStructure = program.week_structure || {};
  const weeks = Object.keys(weekStructure).sort((a, b) => parseInt(a) - parseInt(b));

  const advice = getWorkoutAdvice(program.name);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{program.name}</Text>
          {advice && (
            <IconButton
              icon="information-outline"
              size={24}
              iconColor={COLORS.primary}
              onPress={() => setShowAdvice(true)}
              style={styles.infoButton}
            />
          )}
        </View>
        <Text style={styles.description}>{program.description}</Text>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{program.duration_weeks}</Text>
            <Text style={styles.metaLabel}>Weeks</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{program.workouts_per_week}</Text>
            <Text style={styles.metaLabel}>Workouts/Week</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{program.difficulty}</Text>
            <Text style={styles.metaLabel}>Level</Text>
          </View>
        </View>

        {!isEnrolled ? (
          <Button
            mode="contained" textColor="white"
            onPress={handleEnroll}
            loading={enrolling}
            disabled={enrolling}
            style={styles.enrollButton}
            buttonColor={COLORS.primary}
            textColor="white"
          >
            Enroll in Program
          </Button>
        ) : (
          <Card style={styles.enrolledCard}>
            <Card.Content>
              <Text style={styles.enrolledText}>You are enrolled in this program</Text>
            </Card.Content>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Program Structure</Text>

        {weeks.map((weekKey) => {
          const weekData = weekStructure[weekKey];
          const days = Object.keys(weekData).sort((a, b) => parseInt(a) - parseInt(b));

          return (
            <Card key={weekKey} style={styles.weekCard}>
              <Card.Content>
                <Text style={styles.weekTitle}>Week {weekKey}</Text>
                {days.map((dayKey) => {
                  const dayData = weekData[dayKey];

                  return (
                    <View key={dayKey} style={styles.dayRow}>
                      <Text style={styles.dayLabel}>Day {dayKey}:</Text>
                      <Text style={styles.dayWorkout}>{dayData.workout_name || 'Rest Day'}</Text>
                    </View>
                  );
                })}
              </Card.Content>
            </Card>
          );
        })}

        <View style={{ height: 50 }} />
      </ScrollView>

      {advice && (
        <WorkoutAdviceModal
          visible={showAdvice}
          onDismiss={() => setShowAdvice(false)}
          advice={advice}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginHorizontal: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    flex: 1,
  },
  infoButton: {
    margin: 0,
  },
  description: {
    fontSize: 16,
    color: COLORS.textLight,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  metaLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
  },
  enrollButton: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  enrolledCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#d1fae5',
  },
  enrolledText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#065f46',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  weekCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  weekTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  dayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    width: 60,
  },
  dayWorkout: {
    fontSize: 14,
    color: COLORS.textLight,
    flex: 1,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.textLight,
  },
});
