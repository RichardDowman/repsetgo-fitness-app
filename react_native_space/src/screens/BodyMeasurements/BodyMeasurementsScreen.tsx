import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Text, TextInput, Button, Card, ActivityIndicator, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';

type BodyMeasurementsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const BodyMeasurementsScreen: React.FC = () => {
  const navigation = useNavigation<BodyMeasurementsScreenNavigationProp>();
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [hips, setHips] = useState('');
  const [thighs, setThighs] = useState('');
  const [arms, setArms] = useState('');
  const [shoulders, setShoulders] = useState('');
  const [calves, setCalves] = useState('');
  const [neck, setNeck] = useState('');
  const [forearms, setForearms] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [notes, setNotes] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadMeasurements();
    }, [])
  );

  const loadMeasurements = async () => {
    try {
      const data = await apiService.getBodyMeasurements();
      setMeasurements(data || []);
    } catch (error) {
      console.error('Error loading measurements:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadMeasurements();
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const data: any = {};
      if (weight) data.weight = parseFloat(weight);
      if (chest) data.chest = parseFloat(chest);
      if (waist) data.waist = parseFloat(waist);
      if (hips) data.hips = parseFloat(hips);
      if (thighs) data.thighs = parseFloat(thighs);
      if (arms) data.arms = parseFloat(arms);
      if (shoulders) data.shoulders = parseFloat(shoulders);
      if (calves) data.calves = parseFloat(calves);
      if (neck) data.neck = parseFloat(neck);
      if (forearms) data.forearms = parseFloat(forearms);
      if (bodyFat) data.body_fat_percentage = parseFloat(bodyFat);
      if (notes) data.notes = notes;

      await apiService.createBodyMeasurement(data);
      setShowForm(false);
      clearForm();
      loadMeasurements();
    } catch (error: any) {
      console.error('Error saving measurement:', error);
      alert(error?.response?.data?.message || 'Failed to save measurement');
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setWeight('');
    setChest('');
    setWaist('');
    setHips('');
    setThighs('');
    setArms('');
    setShoulders('');
    setCalves('');
    setNeck('');
    setForearms('');
    setBodyFat('');
    setNotes('');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}/${month}/${year}`;
  };

  const deleteMeasurement = async (id: string) => {
    try {
      await apiService.deleteBodyMeasurement(id);
      loadMeasurements();
    } catch (error) {
      console.error('Error deleting measurement:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <Text style={styles.title}>Body Measurements</Text>
          <Text style={styles.subtitle}>Track your progress over time</Text>

          {!showForm ? (
            <Button
              mode="contained" textColor="white"
              onPress={() => setShowForm(true)}
              style={styles.addButton}
              buttonColor={COLORS.primary}
              textColor="white"
            >
              Add New Measurement
            </Button>
          ) : (
            <Card style={styles.formCard}>
              <Card.Content>
                <Text style={styles.formTitle}>New Measurement</Text>

                <TextInput
                  label="Weight (kg)"
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Chest (cm)"
                  value={chest}
                  onChangeText={setChest}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Waist (cm)"
                  value={waist}
                  onChangeText={setWaist}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Hips (cm)"
                  value={hips}
                  onChangeText={setHips}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Thighs (cm)"
                  value={thighs}
                  onChangeText={setThighs}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Arms (cm)"
                  value={arms}
                  onChangeText={setArms}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Shoulders (cm)"
                  value={shoulders}
                  onChangeText={setShoulders}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Calves (cm)"
                  value={calves}
                  onChangeText={setCalves}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Neck (cm)"
                  value={neck}
                  onChangeText={setNeck}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Forearms (cm)"
                  value={forearms}
                  onChangeText={setForearms}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Body Fat %"
                  value={bodyFat}
                  onChangeText={setBodyFat}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />
                <TextInput
                  label="Notes (optional)"
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />

                <View style={styles.buttonRow}>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      setShowForm(false);
                      clearForm();
                    }}
                    style={[styles.button, { flex: 1 }]}
                  >
                    Cancel
                  </Button>
                  <Button
                    mode="contained" textColor="white"
                    onPress={handleSave}
                    loading={loading}
                    disabled={loading}
                    style={[styles.button, { flex: 1 }]}
                    buttonColor={COLORS.primary}
                    textColor="white"
                  >
                    Save
                  </Button>
                </View>
              </Card.Content>
            </Card>
          )}

          {measurements.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No measurements yet</Text>
              <Text style={styles.emptySubtext}>Start tracking your body measurements</Text>
            </View>
          ) : (
            <View>
              {measurements.map((measurement) => (
                <Card key={measurement.id} style={styles.measurementCard}>
                  <Card.Content>
                    <View style={styles.cardHeader}>
                      <Text style={styles.date}>{formatDate(measurement.created_at)}</Text>
                      <TouchableOpacity onPress={() => deleteMeasurement(measurement.id)}>
                        <Text style={styles.deleteText}>Delete</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.measurementGrid}>
                      {measurement.weight && (
                        <View style={styles.measurementItem}>
                          <Text style={styles.measurementLabel}>Weight</Text>
                          <Text style={styles.measurementValue}>{measurement.weight} kg</Text>
                        </View>
                      )}
                      {measurement.chest && (
                        <View style={styles.measurementItem}>
                          <Text style={styles.measurementLabel}>Chest</Text>
                          <Text style={styles.measurementValue}>{measurement.chest} cm</Text>
                        </View>
                      )}
                      {measurement.waist && (
                        <View style={styles.measurementItem}>
                          <Text style={styles.measurementLabel}>Waist</Text>
                          <Text style={styles.measurementValue}>{measurement.waist} cm</Text>
                        </View>
                      )}
                      {measurement.hips && (
                        <View style={styles.measurementItem}>
                          <Text style={styles.measurementLabel}>Hips</Text>
                          <Text style={styles.measurementValue}>{measurement.hips} cm</Text>
                        </View>
                      )}
                      {measurement.arms && (
                        <View style={styles.measurementItem}>
                          <Text style={styles.measurementLabel}>Arms</Text>
                          <Text style={styles.measurementValue}>{measurement.arms} cm</Text>
                        </View>
                      )}
                      {measurement.body_fat_percentage && (
                        <View style={styles.measurementItem}>
                          <Text style={styles.measurementLabel}>Body Fat</Text>
                          <Text style={styles.measurementValue}>{measurement.body_fat_percentage}%</Text>
                        </View>
                      )}
                    </View>

                    {measurement.notes && (
                      <Text style={styles.notes}>Notes: {measurement.notes}</Text>
                    )}
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}

          <View style={{ height: 50 }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
  addButton: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  formCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  button: {
    marginTop: 8,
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
  measurementCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.white,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  date: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  deleteText: {
    fontSize: 14,
    color: '#e74c3c',
    fontWeight: '600',
  },
  measurementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  measurementItem: {
    width: '30%',
  },
  measurementLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 2,
  },
  measurementValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  notes: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 12,
    fontStyle: 'italic',
  },
});
