import React, { useState } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Text, TextInput } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { GradientButton } from '../common/GradientButton';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  onSuccess: () => void;
}

interface MeasurementData {
  weight?: string;
  height?: string;
  chest?: string;
  waist?: string;
  hips?: string;
  left_arm?: string;
  right_arm?: string;
  shoulders?: string;
  body_fat_percentage?: string;
  notes?: string;
}

export const AddMeasurementModal: React.FC<Props> = ({
  visible,
  onDismiss,
  onSuccess,
}) => {
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MeasurementData>({});

  const handleSubmit = async () => {
    try {
      setLoading(true);

      // Build payload (only include non-empty values)
      const payload: any = {
        date: date.toISOString(),
      };

      if (data.weight) payload.weight = parseFloat(data.weight);
      if (data.height) payload.height = parseFloat(data.height);
      if (data.chest) payload.chest = parseFloat(data.chest);
      if (data.waist) payload.waist = parseFloat(data.waist);
      if (data.hips) payload.hips = parseFloat(data.hips);
      if (data.left_arm) payload.left_arm = parseFloat(data.left_arm);
      if (data.right_arm) payload.right_arm = parseFloat(data.right_arm);
      if (data.shoulders) payload.shoulders = parseFloat(data.shoulders);
      if (data.body_fat_percentage)
        payload.body_fat_percentage = parseFloat(data.body_fat_percentage);
      if (data.notes) payload.notes = data.notes;

      // Validate at least one measurement
      if (Object.keys(payload).length === 1) {
        Alert.alert('Error', 'Please enter at least one measurement');
        return;
      }

      await apiService.addBodyMeasurement(payload);
      setData({});
      setDate(new Date());
      onSuccess();
    } catch (error: any) {
      console.error('Error adding measurement:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to add measurement');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Add Measurement</Text>
            <TouchableOpacity onPress={onDismiss} style={styles.closeButton}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            {/* Date */}
            <View style={styles.dateSection}>
              <Text style={styles.label}>Date</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Icon name="calendar" size={20} color={COLORS.primary} />
                <Text style={styles.dateText}>
                  {date.toLocaleDateString('en-GB')}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setDate(selectedDate);
                  }}
                />
              )}
            </View>

            {/* Weight */}
            <Text style={styles.sectionTitle}>Key Metrics</Text>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <TextInput
                  label="Weight (kg)"
                  value={data.weight}
                  onChangeText={(text) => setData({ ...data, weight: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
              <View style={styles.halfInput}>
                <TextInput
                  label="Body Fat (%)"
                  value={data.body_fat_percentage}
                  onChangeText={(text) =>
                    setData({ ...data, body_fat_percentage: text })
                  }
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
            </View>

            {/* Body */}
            <Text style={styles.sectionTitle}>Body Measurements (cm)</Text>
            <View style={styles.row}>
              <View style={styles.halfInput}>
                <TextInput
                  label="Chest"
                  value={data.chest}
                  onChangeText={(text) => setData({ ...data, chest: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
              <View style={styles.halfInput}>
                <TextInput
                  label="Waist"
                  value={data.waist}
                  onChangeText={(text) => setData({ ...data, waist: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <TextInput
                  label="Hips"
                  value={data.hips}
                  onChangeText={(text) => setData({ ...data, hips: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
              <View style={styles.halfInput}>
                <TextInput
                  label="Shoulders"
                  value={data.shoulders}
                  onChangeText={(text) => setData({ ...data, shoulders: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <TextInput
                  label="Left Arm"
                  value={data.left_arm}
                  onChangeText={(text) => setData({ ...data, left_arm: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
              <View style={styles.halfInput}>
                <TextInput
                  label="Right Arm"
                  value={data.right_arm}
                  onChangeText={(text) => setData({ ...data, right_arm: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
            </View>

            {/* Notes */}
            <Text style={styles.sectionTitle}>Notes</Text>
            <TextInput
              label="Notes (optional)"
              value={data.notes}
              onChangeText={(text) => setData({ ...data, notes: text })}
              multiline
              numberOfLines={3}
              mode="outlined"
              style={styles.input}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
            />

            <GradientButton
              onPress={handleSubmit}
              title="Add Measurement"
              loading={loading}
              disabled={loading}
              style={styles.submitButton}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '90%',
    maxWidth: 500,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  dateSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dateText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfInput: {
    flex: 1,
  },
  input: {
    backgroundColor: COLORS.white,
  },
  submitButton: {
    marginTop: 16,
    marginBottom: 8,
  },
});
