import React, { useState, useEffect } from 'react';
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
  left_thigh?: string;
  right_thigh?: string;
  left_calf?: string;
  right_calf?: string;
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
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [lengthUnit, setLengthUnit] = useState<'cm' | 'in'>('cm');

  useEffect(() => {
    if (visible) {
      loadUserPreferences();
    }
  }, [visible]);

  const loadUserPreferences = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setWeightUnit(profile.weight_unit || 'kg');
      // For now, default to cm but add toggle functionality
      setLengthUnit('cm');
    } catch (error) {
      console.error('Failed to load preferences:', error);
    }
  };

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
      if (data.left_thigh) payload.left_thigh = parseFloat(data.left_thigh);
      if (data.right_thigh) payload.right_thigh = parseFloat(data.right_thigh);
      if (data.left_calf) payload.left_calf = parseFloat(data.left_calf);
      if (data.right_calf) payload.right_calf = parseFloat(data.right_calf);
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
                  label={`Weight (${weightUnit})`}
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

            {/* Body Measurements */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Body Measurements ({lengthUnit})</Text>
              <TouchableOpacity
                style={styles.unitToggle}
                onPress={() => setLengthUnit(lengthUnit === 'cm' ? 'in' : 'cm')}
              >
                <Text style={styles.unitToggleText}>
                  {lengthUnit === 'cm' ? 'cm' : 'in'}
                </Text>
                <Icon name="swap-horizontal" size={16} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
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

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <TextInput
                  label="Left Thigh"
                  value={data.left_thigh}
                  onChangeText={(text) => setData({ ...data, left_thigh: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
              <View style={styles.halfInput}>
                <TextInput
                  label="Right Thigh"
                  value={data.right_thigh}
                  onChangeText={(text) => setData({ ...data, right_thigh: text })}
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
                  label="Left Calf"
                  value={data.left_calf}
                  onChangeText={(text) => setData({ ...data, left_calf: text })}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
              </View>
              <View style={styles.halfInput}>
                <TextInput
                  label="Right Calf"
                  value={data.right_calf}
                  onChangeText={(text) => setData({ ...data, right_calf: text })}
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 8,
  },
  unitToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
    gap: 4,
  },
  unitToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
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
