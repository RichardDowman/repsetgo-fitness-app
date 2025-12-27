import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  TextInput,
  FAB,
  Portal,
  Modal,
  IconButton,
  SegmentedButtons,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';

type UnitSystem = 'metric' | 'imperial';

export const BodyMeasurementsScreen: React.FC = () => {
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    chest: '',
    waist: '',
    hips: '',
    left_thigh: '',
    right_thigh: '',
    left_arm: '',
    right_arm: '',
    shoulders: '',
    left_calf: '',
    right_calf: '',
    neck: '',
    body_fat_percentage: '',
    notes: '',
  });

  useFocusEffect(
    useCallback(() => {
      loadMeasurements();
    }, [])
  );

  const loadMeasurements = async () => {
    try {
      setLoading(true);
      const data = await apiService.getBodyMeasurements();
      setMeasurements(data);
    } catch (error) {
      console.error('Failed to load measurements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      // Build measurement object with only non-empty fields
      const measurementData: any = {
        date: new Date().toISOString(),
      };

      // Add numeric fields
      if (formData.weight) measurementData.weight = parseFloat(formData.weight);
      if (formData.height) measurementData.height = parseFloat(formData.height);
      if (formData.chest) measurementData.chest = parseFloat(formData.chest);
      if (formData.waist) measurementData.waist = parseFloat(formData.waist);
      if (formData.hips) measurementData.hips = parseFloat(formData.hips);
      if (formData.left_thigh) measurementData.left_thigh = parseFloat(formData.left_thigh);
      if (formData.right_thigh) measurementData.right_thigh = parseFloat(formData.right_thigh);
      if (formData.left_arm) measurementData.left_arm = parseFloat(formData.left_arm);
      if (formData.right_arm) measurementData.right_arm = parseFloat(formData.right_arm);
      if (formData.shoulders) measurementData.shoulders = parseFloat(formData.shoulders);
      if (formData.left_calf) measurementData.left_calf = parseFloat(formData.left_calf);
      if (formData.right_calf) measurementData.right_calf = parseFloat(formData.right_calf);
      if (formData.neck) measurementData.neck = parseFloat(formData.neck);
      if (formData.body_fat_percentage) {
        measurementData.body_fat_percentage = parseFloat(formData.body_fat_percentage);
      }
      if (formData.notes) measurementData.notes = formData.notes;

      await apiService.createBodyMeasurement(measurementData);
      
      const message = 'Measurement saved successfully!';
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Success', message);
      }
      
      setModalVisible(false);
      resetForm();
      loadMeasurements();
    } catch (error: any) {
      console.error('Error saving measurement:', error);
      const message = error.response?.data?.message || 'Failed to save measurement';
      if (Platform.OS === 'web') {
        window.alert('Error: ' + message);
      } else {
        Alert.alert('Error', message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = Platform.OS === 'web'
      ? window.confirm('Are you sure you want to delete this measurement?')
      : await new Promise((resolve) => {
          Alert.alert(
            'Delete Measurement',
            'Are you sure you want to delete this measurement?',
            [
              { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
              { text: 'Delete', style: 'destructive', onPress: () => resolve(true) },
            ]
          );
        });

    if (!confirmDelete) return;

    try {
      await apiService.deleteBodyMeasurement(id);
      loadMeasurements();
    } catch (error) {
      const message = 'Failed to delete measurement';
      if (Platform.OS === 'web') {
        window.alert('Error: ' + message);
      } else {
        Alert.alert('Error', message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      weight: '',
      height: '',
      chest: '',
      waist: '',
      hips: '',
      left_thigh: '',
      right_thigh: '',
      left_arm: '',
      right_arm: '',
      shoulders: '',
      left_calf: '',
      right_calf: '',
      neck: '',
      body_fat_percentage: '',
      notes: '',
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  };

  const getUnitLabel = (type: 'weight' | 'length') => {
    if (type === 'weight') {
      return unitSystem === 'metric' ? 'kg' : 'lbs';
    }
    return unitSystem === 'metric' ? 'cm' : 'inches';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Body Measurements</Text>
        <Text style={styles.subtitle}>Track your progress over time</Text>

        {measurements.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>
                No measurements recorded yet. Tap the + button to add your first measurement!
              </Text>
            </Card.Content>
          </Card>
        ) : (
          measurements.map((measurement) => (
            <Card key={measurement.id} style={styles.measurementCard}>
              <Card.Content>
                <View style={styles.measurementHeader}>
                  <Text style={styles.measurementDate}>
                    {formatDate(measurement.date)}
                  </Text>
                  <IconButton
                    icon="delete"
                    size={20}
                    iconColor={COLORS.error}
                    onPress={() => handleDelete(measurement.id)}
                  />
                </View>
                <View style={styles.measurementGrid}>
                  {measurement.weight && (
                    <Text style={styles.measurementItem}>Weight: {measurement.weight} {getUnitLabel('weight')}</Text>
                  )}
                  {measurement.height && (
                    <Text style={styles.measurementItem}>Height: {measurement.height} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.chest && (
                    <Text style={styles.measurementItem}>Chest: {measurement.chest} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.waist && (
                    <Text style={styles.measurementItem}>Waist: {measurement.waist} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.hips && (
                    <Text style={styles.measurementItem}>Hips: {measurement.hips} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.left_arm && (
                    <Text style={styles.measurementItem}>Left Arm: {measurement.left_arm} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.right_arm && (
                    <Text style={styles.measurementItem}>Right Arm: {measurement.right_arm} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.left_thigh && (
                    <Text style={styles.measurementItem}>Left Thigh: {measurement.left_thigh} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.right_thigh && (
                    <Text style={styles.measurementItem}>Right Thigh: {measurement.right_thigh} {getUnitLabel('length')}</Text>
                  )}
                  {measurement.body_fat_percentage && (
                    <Text style={styles.measurementItem}>
                      Body Fat: {measurement.body_fat_percentage}%
                    </Text>
                  )}
                </View>
                {measurement.notes && (
                  <Text style={styles.notes}>Notes: {measurement.notes}</Text>
                )}
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      <FAB
        icon="plus"
        style={styles.fab}
        color="white"
        onPress={() => setModalVisible(true)}
      />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modalContent}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>New Measurement</Text>

            <View style={styles.unitToggle}>
              <SegmentedButtons
                value={unitSystem}
                onValueChange={(value) => setUnitSystem(value as UnitSystem)}
                buttons={[
                  {
                    value: 'metric',
                    label: 'Metric (kg/cm)',
                    style: {
                      backgroundColor: unitSystem === 'metric' ? COLORS.primary : 'transparent',
                    },
                    labelStyle: {
                      color: unitSystem === 'metric' ? 'white' : COLORS.primary,
                    },
                  },
                  {
                    value: 'imperial',
                    label: 'Imperial (lbs/in)',
                    style: {
                      backgroundColor: unitSystem === 'imperial' ? COLORS.primary : 'transparent',
                    },
                    labelStyle: {
                      color: unitSystem === 'imperial' ? 'white' : COLORS.primary,
                    },
                  },
                ]}
              />
            </View>

            <TextInput
              label={`Weight (${getUnitLabel('weight')})`}
              value={formData.weight}
              onChangeText={(text) => setFormData({ ...formData, weight: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Height (${getUnitLabel('length')})`}
              value={formData.height}
              onChangeText={(text) => setFormData({ ...formData, height: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Chest (${getUnitLabel('length')})`}
              value={formData.chest}
              onChangeText={(text) => setFormData({ ...formData, chest: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Waist (${getUnitLabel('length')})`}
              value={formData.waist}
              onChangeText={(text) => setFormData({ ...formData, waist: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Hips (${getUnitLabel('length')})`}
              value={formData.hips}
              onChangeText={(text) => setFormData({ ...formData, hips: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Left Arm (${getUnitLabel('length')})`}
              value={formData.left_arm}
              onChangeText={(text) => setFormData({ ...formData, left_arm: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Right Arm (${getUnitLabel('length')})`}
              value={formData.right_arm}
              onChangeText={(text) => setFormData({ ...formData, right_arm: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Left Thigh (${getUnitLabel('length')})`}
              value={formData.left_thigh}
              onChangeText={(text) => setFormData({ ...formData, left_thigh: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Right Thigh (${getUnitLabel('length')})`}
              value={formData.right_thigh}
              onChangeText={(text) => setFormData({ ...formData, right_thigh: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Shoulders (${getUnitLabel('length')})`}
              value={formData.shoulders}
              onChangeText={(text) => setFormData({ ...formData, shoulders: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Left Calf (${getUnitLabel('length')})`}
              value={formData.left_calf}
              onChangeText={(text) => setFormData({ ...formData, left_calf: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Right Calf (${getUnitLabel('length')})`}
              value={formData.right_calf}
              onChangeText={(text) => setFormData({ ...formData, right_calf: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label={`Neck (${getUnitLabel('length')})`}
              value={formData.neck}
              onChangeText={(text) => setFormData({ ...formData, neck: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Body Fat %"
              value={formData.body_fat_percentage}
              onChangeText={(text) => setFormData({ ...formData, body_fat_percentage: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Notes (optional)"
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
                style={styles.modalButton}
                textColor={COLORS.primary}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleSave}
                loading={loading}
                disabled={loading}
                style={styles.modalButton}
                buttonColor={COLORS.primary}
                textColor="white"
              >
                Save
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 20,
    textAlign: 'center',
  },
  emptyCard: {
    marginTop: 20,
    elevation: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 14,
  },
  measurementCard: {
    marginBottom: 12,
    elevation: 2,
  },
  measurementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  measurementDate: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  measurementGrid: {
    gap: 8,
  },
  measurementItem: {
    fontSize: 14,
    color: COLORS.text,
  },
  notes: {
    fontSize: 13,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.primary,
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  unitToggle: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
    backgroundColor: 'white',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
  },
});
