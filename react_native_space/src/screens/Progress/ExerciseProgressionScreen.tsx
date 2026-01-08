import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Text, ActivityIndicator, Card } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart } from 'react-native-chart-kit';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { ExercisePicker } from '../../components/ExercisePicker';

export const ExerciseProgressionScreen: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [history, setHistory] = useState<any[]>([]);
  const [pr, setPr] = useState<any>(null);

  useFocusEffect(
    React.useCallback(() => {
      if (selectedExercise) {
        loadExerciseHistory();
      }
    }, [selectedExercise])
  );

  const loadExerciseHistory = async () => {
    if (!selectedExercise) return;
    setLoading(true);
    try {
      const data = await apiService.getExerciseHistory(selectedExercise);
      setHistory(data.history || []);
      setPr(data.personalRecord || null);
    } catch (error) {
      console.error('Error loading exercise history:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  };

  const prepareChartData = () => {
    if (!history || history.length === 0) return null;

    const labels = history.map((item) => formatDate(item.date));
    const weights = history.map((item) => item.max_weight || 0);
    const reps = history.map((item) => item.max_reps || 0);

    return { labels, weights, reps };
  };

  const chartData = prepareChartData();
  const screenWidth = Dimensions.get('window').width;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>Track Performance</Text>
        <Text style={styles.subtitle}>View your exercise history and records</Text>

        <View style={styles.pickerContainer}>
          <ExercisePicker
            value={selectedExercise}
            onChange={setSelectedExercise}
            placeholder="Select an exercise"
          />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
        ) : !selectedExercise ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Select an exercise to view progression</Text>
          </View>
        ) : history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No data for this exercise</Text>
            <Text style={styles.emptySubtext}>To track this exercise, use it in your workouts!</Text>
          </View>
        ) : (
          <View>
            {pr && (
              <Card style={styles.prCard}>
                <Card.Content>
                  <Text style={styles.prTitle}>Personal Records</Text>
                  <View style={styles.prGrid}>
                    {pr.max_weight && (
                      <View style={styles.prItem}>
                        <Text style={styles.prLabel}>Max Weight</Text>
                        <Text style={styles.prValue}>{pr.max_weight} kg</Text>
                      </View>
                    )}
                    {pr.max_reps && (
                      <View style={styles.prItem}>
                        <Text style={styles.prLabel}>Max Reps</Text>
                        <Text style={styles.prValue}>{pr.max_reps}</Text>
                      </View>
                    )}
                    {pr.one_rep_max && (
                      <View style={styles.prItem}>
                        <Text style={styles.prLabel}>1RM (Est.)</Text>
                        <Text style={styles.prValue}>{pr.one_rep_max} kg</Text>
                      </View>
                    )}
                  </View>
                </Card.Content>
              </Card>
            )}

            {chartData && chartData.weights.some((w) => w > 0) && (
              <Card style={styles.chartCard}>
                <Card.Content>
                  <Text style={styles.chartTitle}>Max Weight Over Time</Text>
                  <LineChart
                    data={{
                      labels: chartData.labels,
                      datasets: [{ data: chartData.weights }],
                    }}
                    width={screenWidth - 64}
                    height={220}
                    chartConfig={{
                      backgroundColor: COLORS.white,
                      backgroundGradientFrom: COLORS.white,
                      backgroundGradientTo: COLORS.white,
                      decimalPlaces: 1,
                      color: (opacity = 1) => `rgba(74, 144, 226, ${opacity})`,
                      labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                      style: { borderRadius: 16 },
                      propsForDots: {
                        r: '5',
                        strokeWidth: '2',
                        stroke: COLORS.primary,
                      },
                    }}
                    bezier
                    style={styles.chart}
                  />
                </Card.Content>
              </Card>
            )}

            {chartData && chartData.reps.some((r) => r > 0) && (
              <Card style={styles.chartCard}>
                <Card.Content>
                  <Text style={styles.chartTitle}>Max Reps Over Time</Text>
                  <LineChart
                    data={{
                      labels: chartData.labels,
                      datasets: [{ data: chartData.reps }],
                    }}
                    width={screenWidth - 64}
                    height={220}
                    chartConfig={{
                      backgroundColor: COLORS.white,
                      backgroundGradientFrom: COLORS.white,
                      backgroundGradientTo: COLORS.white,
                      decimalPlaces: 0,
                      color: (opacity = 1) => `rgba(52, 211, 153, ${opacity})`,
                      labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                      style: { borderRadius: 16 },
                      propsForDots: {
                        r: '5',
                        strokeWidth: '2',
                        stroke: '#34d399',
                      },
                    }}
                    bezier
                    style={styles.chart}
                  />
                </Card.Content>
              </Card>
            )}

            <Card style={styles.historyCard}>
              <Card.Content>
                <Text style={styles.historyTitle}>Workout History</Text>
                {history.map((item, index) => (
                  <View key={index} style={styles.historyItem}>
                    <Text style={styles.historyDate}>{formatDate(item.date)}</Text>
                    <Text style={styles.historyValue}>
                      {item.max_weight ? `${item.max_weight} kg` : ''}
                      {item.max_weight && item.max_reps ? ' x ' : ''}
                      {item.max_reps ? `${item.max_reps} reps` : ''}
                    </Text>
                  </View>
                ))}
              </Card.Content>
            </Card>
          </View>
        )}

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
  pickerContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  prCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  prTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  prGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  prItem: {
    alignItems: 'center',
  },
  prLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  prValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  chartCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  historyCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  historyDate: {
    fontSize: 14,
    color: COLORS.text,
  },
  historyValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
});
