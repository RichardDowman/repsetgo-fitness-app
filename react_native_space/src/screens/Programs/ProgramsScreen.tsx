import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Text, Card, ActivityIndicator, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';

type ProgramsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProgramsScreen: React.FC = () => {
  const navigation = useNavigation<ProgramsScreenNavigationProp>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [programs, setPrograms] = useState<any[]>([]);
  const [userPrograms, setUserPrograms] = useState<any[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const [allPrograms, enrolled] = await Promise.all([
        apiService.getWorkoutPrograms(),
        apiService.getUserPrograms(),
      ]);
      setPrograms(allPrograms || []);
      setUserPrograms(enrolled || []);
    } catch (error) {
      console.error('Error loading programs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const isEnrolled = (programId: string) => {
    return userPrograms.some((up) => up.program_id === programId);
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
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Workout Programs</Text>
        <Text style={styles.subtitle}>Structured multi-week training programs</Text>

        {userPrograms.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>My Programs</Text>
            {userPrograms.map((assignment) => {
              const program = assignment.program;
              if (!program) return null;
              const progressPercent = Math.round(
                (assignment.completed_weeks / program.duration_weeks) * 100
              );

              return (
                <TouchableOpacity
                  key={assignment.id}
                  onPress={() => navigation.navigate('ProgramDetail', { programId: program.id })}
                >
                  <Card style={styles.programCard}>
                    <Card.Content>
                      <View style={styles.programHeader}>
                        <Text style={styles.programName}>{program.name}</Text>
                        <Chip style={styles.enrolledChip} textStyle={{ ...styles.chipText, color: COLORS.white }}>
                          Enrolled
                        </Chip>
                      </View>
                      <Text style={styles.programDescription}>{program.description}</Text>
                      <View style={styles.programFooter}>
                        <Text style={styles.programMeta}>
                          {program.duration_weeks} weeks • {program.difficulty}
                        </Text>
                        <Text style={styles.progress}>{progressPercent}% Complete</Text>
                      </View>
                    </Card.Content>
                  </Card>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <Text style={styles.sectionTitle}>All Programs</Text>
        {programs.map((program) => {
          const enrolled = isEnrolled(program.id);

          return (
            <TouchableOpacity
              key={program.id}
              onPress={() => {
                if (enrolled) {
                  // Already enrolled - go to program detail
                  navigation.navigate('ProgramDetail', { programId: program.id });
                } else {
                  // Not enrolled - go to assessment first
                  navigation.navigate('Assessment', { 
                    programId: program.id, 
                    programName: program.name 
                  });
                }
              }}
            >
              <Card style={styles.programCard}>
                <Card.Content>
                  <View style={styles.programHeader}>
                    <Text style={styles.programName}>{program.name}</Text>
                    <Chip style={styles.difficultyChip} textStyle={{ ...styles.chipText, color: COLORS.white }}>
                      {program.difficulty}
                    </Chip>
                  </View>
                  <Text style={styles.programDescription}>{program.description}</Text>
                  <View style={styles.programFooter}>
                    <Text style={styles.programMeta}>
                      {program.duration_weeks} weeks • {program.workouts_per_week}x/week
                    </Text>
                    {enrolled && <Text style={styles.enrolledLabel}>Enrolled</Text>}
                  </View>
                </Card.Content>
              </Card>
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 50 }} />
      </ScrollView>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 16,
    marginHorizontal: 16,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  programCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  programHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  programName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  programDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  programFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  programMeta: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  progress: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  enrolledLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  difficultyChip: {
    height: 24,
    backgroundColor: COLORS.primary,
  },
  enrolledChip: {
    height: 24,
    backgroundColor: '#34d399',
  },
  chipText: {
    fontSize: 11,
    marginVertical: 0,
    color: COLORS.white,
    fontWeight: '600',
  },
});
