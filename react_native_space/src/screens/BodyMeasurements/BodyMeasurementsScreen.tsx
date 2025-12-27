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
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';

export const BodyMeasurementsScreen: React.FC = () => {
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    weight: '',
    chest: '',
    waist: '',
    hips: '',
    thighs: '',
    arms: '',
    shoulders: '',
    calves: '',
    neck: '',
    forearms: '',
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
        date: new Date().toISOString(), // Proper ISO 8601 format
      };

      // Add numeric fields
      if (formData.weight) measurementData.weight = parseFloat(formData.weight);
      if (formData.chest) measurementData.chest = parseFloat(formData.chest);
      if (formData.waist) measurementData.waist = parseFloat(formData.waist);
      if (formData.hips) measurementData.hips = parseFloat(formData.hips);
      if (formData.thighs) measurementData.thighs = parseFloat(formData.thighs);
      if (formData.arms) measurementData.arms = parseFloat(formData.arms);
      if (formData.shoulders) measurementData.shoulders = parseFloat(formData.shoulders);
      if (formData.calves) measurementData.calves = parseFloat(formData.calves);
      if (formData.neck) measurementData.neck = parseFloat(formData.neck);
      if (formData.forearms) measurementData.forearms = parseFloat(formData.forearms);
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
      chest: '',
      waist: '',
      hips: '',
      thighs: '',
      arms: '',
      shoulders: '',
      calves: '',
      neck: '',
      forearms: '',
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
                    <Text style={styles.measurementItem}>Weight: {measurement.weight} kg</Text>
                  )}
                  {measurement.chest && (
                    <Text style={styles.measurementItem}>Chest: {measurement.chest} cm</Text>
                  )}
                  {measurement.waist && (
                    <Text style={styles.measurementItem}>Waist: {measurement.waist} cm</Text>
                  )}
                  {measurement.hips && (
                    <Text style={styles.measurementItem}>Hips: {measurement.hips} cm</Text>
                  )}
                  {measurement.arms && (
                    <Text style={styles.measurementItem}>Arms: {measurement.arms} cm</Text>
                  )}
                  {measurement.thighs && (
                    <Text style={styles.measurementItem}>Thighs: {measurement.thighs} cm</Text>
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

            <TextInput
              label="Weight (kg)"
              value={formData.weight}
              onChangeText={(text) => setFormData({ ...formData, weight: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Chest (cm)"
              value={formData.chest}
              onChangeText={(text) => setFormData({ ...formData, chest: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Waist (cm)"
              value={formData.waist}
              onChangeText={(text) => setFormData({ ...formData, waist: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Hips (cm)"
              value={formData.hips}
              onChangeText={(text) => setFormData({ ...formData, hips: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Thighs (cm)"
              value={formData.thighs}
              onChangeText={(text) => setFormData({ ...formData, thighs: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Arms (cm)"
              value={formData.arms}
              onChangeText={(text) => setFormData({ ...formData, arms: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Shoulders (cm)"
              value={formData.shoulders}
              onChangeText={(text) => setFormData({ ...formData, shoulders: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Calves (cm)"
              value={formData.calves}
              onChangeText={(text) => setFormData({ ...formData, calves: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Neck (cm)"
              value={formData.neck}
              onChangeText={(text) => setFormData({ ...formData, neck: text })}
              keyboardType="decimal-pad"
              mode="outlined"
              style={styles.input}
            />

            <TextInput
              label="Forearms (cm)"
              value={formData.forearms}
              onChangeText={(text) => setFormData({ ...formData, forearms: text })}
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
