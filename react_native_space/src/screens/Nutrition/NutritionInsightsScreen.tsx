import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { Text, Card, Surface, ActivityIndicator, Chip, IconButton, ProgressBar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';

const NutritionInsightsScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<any>(null);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const data = await apiService.getNutritionInsights();
      setInsights(data);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to load insights. Make sure you have at least 7 days of nutrition data.');
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'success': return 'check-circle';
      case 'warning': return 'alert-circle';
      case 'info': return 'information';
      default: return 'information';
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'success': return '#4CAF50';
      case 'warning': return '#FF9800';
      case 'info': return '#2196F3';
      default: return '#999';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return '#4CAF50';
    if (score >= 6) return '#FF9800';
    return '#F44336';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Analyzing your nutrition data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!insights) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Not Enough Data</Text>
          <Text style={styles.emptyText}>Log at least 7 days of meals to get AI insights.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Nutrition Insights</Text>
          <Text style={styles.subtitle}>7-day analysis and recommendations</Text>
        </View>

        <Card style={[styles.scoreCard, { borderLeftWidth: 6, borderLeftColor: getScoreColor(insights.overallScore) }]}>
          <Card.Content>
            <View style={styles.scoreHeader}>
              <View>
                <Text style={styles.scoreLabel}>Overall Score</Text>
                <Text style={[styles.scoreValue, { color: getScoreColor(insights.overallScore) }]}>
                  {insights.overallScore}/10
                </Text>
              </View>
              <IconButton icon="trophy" size={48} iconColor={getScoreColor(insights.overallScore)} />
            </View>
            <Text style={styles.summary}>{insights.summary}</Text>
          </Card.Content>
        </Card>

        <Surface style={styles.adherenceCard}>
          <Text style={styles.cardTitle}>Goal Adherence</Text>
          <View style={styles.adherenceRow}>
            <View style={styles.adherenceItem}>
              <Text style={styles.adherenceLabel}>Calories</Text>
              <ProgressBar progress={Math.min(insights.adherence.calories / 100, 1)} color={insights.adherence.calories > 110 ? '#FF6B6B' : '#4CAF50'} style={styles.progressBar} />
              <Text style={styles.adherenceValue}>{insights.adherence.calories}%</Text>
            </View>
            <View style={styles.adherenceItem}>
              <Text style={styles.adherenceLabel}>Protein</Text>
              <ProgressBar progress={Math.min(insights.adherence.protein / 100, 1)} color={insights.adherence.protein > 110 ? '#FF6B6B' : '#4CAF50'} style={styles.progressBar} />
              <Text style={styles.adherenceValue}>{insights.adherence.protein}%</Text>
            </View>
            <View style={styles.adherenceItem}>
              <Text style={styles.adherenceLabel}>Carbs</Text>
              <ProgressBar progress={Math.min(insights.adherence.carbs / 100, 1)} color={insights.adherence.carbs > 110 ? '#FF6B6B' : '#4CAF50'} style={styles.progressBar} />
              <Text style={styles.adherenceValue}>{insights.adherence.carbs}%</Text>
            </View>
            <View style={styles.adherenceItem}>
              <Text style={styles.adherenceLabel}>Fats</Text>
              <ProgressBar progress={Math.min(insights.adherence.fats / 100, 1)} color={insights.adherence.fats > 110 ? '#FF6B6B' : '#4CAF50'} style={styles.progressBar} />
              <Text style={styles.adherenceValue}>{insights.adherence.fats}%</Text>
            </View>
          </View>
        </Surface>

        <Text style={styles.sectionTitle}>Key Insights</Text>
        {insights.insights?.map((insight: any, index: number) => (
          <Card key={index} style={styles.insightCard}>
            <Card.Content>
              <View style={styles.insightHeader}>
                <IconButton icon={getInsightIcon(insight.type)} size={24} iconColor={getInsightColor(insight.type)} style={styles.insightIcon} />
                <Text style={styles.insightTitle}>{insight.title}</Text>
              </View>
              <Text style={styles.insightDescription}>{insight.description}</Text>
              {insight.recommendation && (
                <View style={styles.recommendationBox}>
                  <Text style={styles.recommendationLabel}>Recommendation:</Text>
                  <Text style={styles.recommendationText}>{insight.recommendation}</Text>
                </View>
              )}
            </Card.Content>
          </Card>
        ))}

        {insights.strengths && insights.strengths.length > 0 && (
          <Card style={styles.listCard}>
            <Card.Content>
              <Text style={[styles.cardTitle, { color: '#4CAF50' }]}>Strengths</Text>
              {insights.strengths.map((strength: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.listBullet}>✓</Text>
                  <Text style={styles.listText}>{strength}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {insights.improvements && insights.improvements.length > 0 && (
          <Card style={styles.listCard}>
            <Card.Content>
              <Text style={[styles.cardTitle, { color: '#FF9800' }]}>Areas for Improvement</Text>
              {insights.improvements.map((improvement: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.listBullet}>→</Text>
                  <Text style={styles.listText}>{improvement}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {insights.nextSteps && insights.nextSteps.length > 0 && (
          <Card style={styles.listCard}>
            <Card.Content>
              <Text style={[styles.cardTitle, { color: '#2196F3' }]}>Next Steps</Text>
              {insights.nextSteps.map((step: string, index: number) => (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.listNumber}>{index + 1}.</Text>
                  <Text style={styles.listText}>{step}</Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 16, fontSize: 16, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#666', textAlign: 'center' },
  header: { padding: 20, backgroundColor: '#2196F3', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 }, android: { elevation: 4 } }) },
  title: { fontSize: 24, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#E3F2FD' },
  scoreCard: { margin: 16, borderRadius: 12, backgroundColor: '#FFF' },
  scoreHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  scoreLabel: { fontSize: 14, color: '#666', marginBottom: 4 },
  scoreValue: { fontSize: 36, fontWeight: 'bold' },
  summary: { fontSize: 14, color: '#666', lineHeight: 20 },
  adherenceCard: { margin: 16, marginTop: 0, padding: 16, borderRadius: 12, backgroundColor: '#FFF', elevation: 2 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 16 },
  adherenceRow: { flexDirection: 'row', justifyContent: 'space-around' },
  adherenceItem: { alignItems: 'center', flex: 1 },
  adherenceLabel: { fontSize: 12, color: '#666', marginBottom: 8 },
  progressBar: { height: 6, borderRadius: 3, width: '100%', marginBottom: 8 },
  adherenceValue: { fontSize: 13, fontWeight: '600', color: '#333' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginHorizontal: 16, marginBottom: 12, marginTop: 8 },
  insightCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12 },
  insightHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  insightIcon: { margin: 0, marginRight: 8 },
  insightTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', flex: 1 },
  insightDescription: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 12 },
  recommendationBox: { backgroundColor: '#F5F5F5', padding: 12, borderRadius: 8, marginTop: 8 },
  recommendationLabel: { fontSize: 12, fontWeight: '600', color: '#666', marginBottom: 4 },
  recommendationText: { fontSize: 13, color: '#333', lineHeight: 18 },
  listCard: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12 },
  listItem: { flexDirection: 'row', marginBottom: 8 },
  listBullet: { fontSize: 16, color: '#4CAF50', marginRight: 8, fontWeight: 'bold' },
  listNumber: { fontSize: 14, color: '#2196F3', marginRight: 8, fontWeight: 'bold' },
  listText: { fontSize: 14, color: '#333', flex: 1, lineHeight: 20 },
});

export default NutritionInsightsScreen;
