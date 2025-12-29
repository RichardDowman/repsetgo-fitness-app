import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  Dimensions,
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
  Chip,
  Menu,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { LineChart } from 'react-native-chart-kit';

type UnitType = 'metric' | 'imperial';

interface MeasurementField {
  key: string;
  label: string;
  type: 'weight' | 'length' | 'percentage';
  hasUnitToggle: boolean;
  specialInput?: 'feet-inches';
}

const MEASUREMENT_FIELDS: MeasurementField[] = [
  { key: 'weight', label: 'Weight', type: 'weight', hasUnitToggle: true },
  { key: 'height', label: 'Height', type: 'length', hasUnitToggle: true, specialInput: 'feet-inches' },
  { key: 'chest', label: 'Chest', type: 'length', hasUnitToggle: true },
  { key: 'waist', label: 'Waist', type: 'length', hasUnitToggle: true },
  { key: 'hips', label: 'Hips', type: 'length', hasUnitToggle: true },
  { key: 'left_arm', label: 'Left Arm', type: 'length', hasUnitToggle: true },
  { key: 'right_arm', label: 'Right Arm', type: 'length', hasUnitToggle: true },
  { key: 'shoulders', label: 'Shoulders', type: 'length', hasUnitToggle: true },
  { key: 'left_thigh', label: 'Left Thigh', type: 'length', hasUnitToggle: true },
  { key: 'right_thigh', label: 'Right Thigh', type: 'length', hasUnitToggle: true },
  { key: 'left_calf', label: 'Left Calf', type: 'length', hasUnitToggle: true },
  { key: 'right_calf', label: 'Right Calf', type: 'length', hasUnitToggle: true },
  { key: 'neck', label: 'Neck', type: 'length', hasUnitToggle: true },
  { key: 'body_fat_percentage', label: 'Body Fat', type: 'percentage', hasUnitToggle: false },
];

const GRAPH_OPTIONS = [
  { key: 'weight', label: 'Weight' },
  { key: 'body_fat_percentage', label: 'Body Fat %' },
  { key: 'chest', label: 'Chest' },
  { key: 'waist', label: 'Waist' },
  { key: 'hips', label: 'Hips' },
];

export const BodyMeasurementsScreen: React.FC = () => {
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [graphVisible, setGraphVisible] = useState(false);
  const [graphMenuVisible, setGraphMenuVisible] = useState(false);
  const [selectedGraph, setSelectedGraph] = useState('weight');
  
  // Per-field unit preferences
  const [fieldUnits, setFieldUnits] = useState<Record<string, UnitType>>({});
  
  // Form data for height (special case)
  const [heightFeet, setHeightFeet] = useState('');
  const [heightInches, setHeightInches] = useState('');
  
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');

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

  const openAddModal = () => {
    setEditingId(null);
    setFormData({});
    setNotes('');
    setHeightFeet('');
    setHeightInches('');
    setModalVisible(true);
  };

  const openEditModal = (measurement: any) => {
    setEditingId(measurement.id);
    
    // Pre-fill form data
    const newFormData: Record<string, string> = {};
    MEASUREMENT_FIELDS.forEach(field => {
      if (measurement[field.key]) {
        newFormData[field.key] = measurement[field.key].toString();
      }
    });
    setFormData(newFormData);
    setNotes(measurement.notes || '');
    
    // Handle height special case
    if (measurement.height && fieldUnits['height'] === 'imperial') {
      const totalInches = measurement.height / 2.54; // Convert cm to inches
      const feet = Math.floor(totalInches / 12);
      const inches = Math.round(totalInches % 12);
      setHeightFeet(feet.toString());
      setHeightInches(inches.toString());
    }
    
    setModalVisible(true);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      
      const measurementData: any = {
        date: new Date().toISOString(),
      };

      // Process each field
      MEASUREMENT_FIELDS.forEach(field => {
        const value = formData[field.key];
        if (!value) return;

        let numericValue = parseFloat(value);
        
        // Convert imperial to metric for storage
        if (field.key === 'height' && fieldUnits['height'] === 'imperial') {
          // Use feet/inches input
          const feet = parseFloat(heightFeet) || 0;
          const inches = parseFloat(heightInches) || 0;
          const totalInches = (feet * 12) + inches;
          numericValue = totalInches * 2.54; // Convert to cm
        } else if (field.type === 'weight' && fieldUnits[field.key] === 'imperial') {
          numericValue = numericValue * 0.453592; // lbs to kg
        } else if (field.type === 'length' && fieldUnits[field.key] === 'imperial' && field.key !== 'height') {
          numericValue = numericValue * 2.54; // inches to cm
        }
        
        measurementData[field.key] = numericValue;
      });

      if (notes.trim()) {
        measurementData.notes = notes;
      }

      if (editingId) {
        await apiService.updateBodyMeasurement(editingId, measurementData);
      } else {
        await apiService.createBodyMeasurement(measurementData);
      }
      
      const message = editingId ? 'Measurement updated successfully!' : 'Measurement saved successfully!';
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Success', message);
      }
      
      setModalVisible(false);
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

  const toggleFieldUnit = (fieldKey: string) => {
    setFieldUnits(prev => ({
      ...prev,
      [fieldKey]: prev[fieldKey] === 'imperial' ? 'metric' : 'imperial',
    }));
  };

  const getFieldUnit = (field: MeasurementField): string => {
    const unit = fieldUnits[field.key] || 'metric';
    if (field.type === 'weight') {
      return unit === 'metric' ? 'kg' : 'lbs';
    }
    if (field.type === 'length') {
      if (field.specialInput === 'feet-inches' && unit === 'imperial') {
        return 'ft/in';
      }
      return unit === 'metric' ? 'cm' : 'in';
    }
    return '%';
  };

  const formatDisplayValue = (value: number, field: MeasurementField): string => {
    const unit = fieldUnits[field.key] || 'metric';
    let displayValue = value;

    if (field.key === 'height' && unit === 'imperial') {
      const totalInches = value / 2.54;
      const feet = Math.floor(totalInches / 12);
      const inches = Math.round(totalInches % 12);
      return `${feet}ft ${inches}in`;
    } else if (field.type === 'weight' && unit === 'imperial') {
      displayValue = value / 0.453592;
    } else if (field.type === 'length' && unit === 'imperial') {
      displayValue = value / 2.54;
    }

    return displayValue.toFixed(1);
  };

  const calculateChange = (currentValue: number, fieldKey: string): { value: number; percentage: number } | null => {
    if (measurements.length < 2) return null;
    
    const currentIndex = measurements.findIndex(m => m[fieldKey] === currentValue);
    if (currentIndex === -1 || currentIndex === measurements.length - 1) return null;
    
    const previousMeasurement = measurements[currentIndex + 1];
    if (!previousMeasurement || !previousMeasurement[fieldKey]) return null;
    
    const previousValue = previousMeasurement[fieldKey];
    const change = currentValue - previousValue;
    const percentage = (change / previousValue) * 100;
    
    return { value: change, percentage };
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  };

  const renderGraph = () => {
    if (!graphVisible || measurements.length === 0) return null;

    const graphData = measurements
      .slice()
      .reverse()
      .filter(m => m[selectedGraph])
      .slice(-10);

    if (graphData.length === 0) {
      return (
        <Card style={styles.graphCard}>
          <Card.Content>
            <Text style={styles.noGraphData}>No data available for {GRAPH_OPTIONS.find(o => o.key === selectedGraph)?.label}</Text>
          </Card.Content>
        </Card>
      );
    }

    const chartData = {
      labels: graphData.map(m => formatDate(m.date)),
      datasets: [{
        data: graphData.map(m => parseFloat(m[selectedGraph])),
      }],
    };

    return (
      <Card style={styles.graphCard}>
        <Card.Content>
          <View style={styles.graphHeader}>
            <Text style={styles.graphTitle}>{GRAPH_OPTIONS.find(o => o.key === selectedGraph)?.label} Progress</Text>
            <Menu
              visible={graphMenuVisible}
              onDismiss={() => setGraphMenuVisible(false)}
              anchor={
                <IconButton
                  icon="chevron-down"
                  size={20}
                  onPress={() => setGraphMenuVisible(true)}
                />
              }
            >
              {GRAPH_OPTIONS.map(option => (
                <Menu.Item
                  key={option.key}
                  onPress={() => {
                    setSelectedGraph(option.key);
                    setGraphMenuVisible(false);
                  }}
                  title={option.label}
                />
              ))}
            </Menu>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <LineChart
              data={chartData}
              width={Math.max(Dimensions.get('window').width - 80, graphData.length * 60)}
              height={220}
              chartConfig={{
                // FIXED: Match Progress screen styling (white background, blue dots)
                backgroundColor: '#FFFFFF',
                backgroundGradientFrom: '#FFFFFF',
                backgroundGradientTo: '#FFFFFF',
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(0, 31, 84, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(51, 51, 51, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '5',
                  strokeWidth: '2',
                  stroke: COLORS.accent,
                },
              }}
              bezier
              style={{
                marginVertical: 8,
                borderRadius: 16,
              }}
            />
          </ScrollView>
        </Card.Content>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Body Measurements</Text>
        <Text style={styles.subtitle}>Track your progress over time</Text>

        <View style={styles.graphToggle}>
          <Button
            mode={graphVisible ? 'contained' : 'outlined'}
            onPress={() => setGraphVisible(!graphVisible)}
            buttonColor={graphVisible ? COLORS.primary : 'transparent'}
            textColor={graphVisible ? 'white' : COLORS.primary}
            icon={graphVisible ? 'chart-line' : 'chart-line-variant'}
          >
            {graphVisible ? 'Hide Graph' : 'Show Graph'}
          </Button>
        </View>

        {renderGraph()}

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
                  <View style={styles.measurementActions}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      iconColor={COLORS.primary}
                      onPress={() => openEditModal(measurement)}
                    />
                    <IconButton
                      icon="delete"
                      size={20}
                      iconColor={COLORS.error}
                      onPress={() => handleDelete(measurement.id)}
                    />
                  </View>
                </View>
                <View style={styles.measurementGrid}>
                  {MEASUREMENT_FIELDS.map(field => {
                    if (!measurement[field.key]) return null;
                    
                    const value = measurement[field.key];
                    const change = calculateChange(value, field.key);
                    const displayValue = formatDisplayValue(value, field);
                    const unit = getFieldUnit(field);
                    
                    return (
                      <View key={field.key} style={styles.measurementRow}>
                        <Text style={styles.measurementItem}>
                          {field.label}: {displayValue} {unit}
                        </Text>
                        {change && (
                          <Text style={[
                            styles.changeIndicator,
                            { color: change.value >= 0 ? COLORS.success : COLORS.error }
                          ]}>
                            {change.value >= 0 ? '+' : ''}{change.value.toFixed(1)} ({change.percentage >= 0 ? '+' : ''}{change.percentage.toFixed(1)}%)
                          </Text>
                        )}
                      </View>
                    );
                  })}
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
        onPress={openAddModal}
      />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={styles.modalContent}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Measurement' : 'New Measurement'}
            </Text>

            {MEASUREMENT_FIELDS.map(field => (
              <View key={field.key} style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <Text style={styles.inputLabel}>{field.label}</Text>
                  {field.hasUnitToggle && (
                    <Chip
                      mode="outlined"
                      onPress={() => toggleFieldUnit(field.key)}
                      style={styles.unitChip}
                      textStyle={styles.unitChipText}
                    >
                      {getFieldUnit(field)}
                    </Chip>
                  )}
                </View>
                
                {field.specialInput === 'feet-inches' && fieldUnits[field.key] === 'imperial' ? (
                  <View style={styles.feetInchesContainer}>
                    <TextInput
                      label="Feet"
                      value={heightFeet}
                      onChangeText={setHeightFeet}
                      keyboardType="number-pad"
                      mode="outlined"
                      style={styles.halfInput}
                    />
                    <TextInput
                      label="Inches"
                      value={heightInches}
                      onChangeText={setHeightInches}
                      keyboardType="number-pad"
                      mode="outlined"
                      style={styles.halfInput}
                    />
                  </View>
                ) : (
                  <TextInput
                    value={formData[field.key] || ''}
                    onChangeText={(text) => setFormData({ ...formData, [field.key]: text })}
                    keyboardType="decimal-pad"
                    mode="outlined"
                    style={styles.input}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                  />
                )}
              </View>
            ))}

            <TextInput
              label="Notes (optional)"
              value={notes}
              onChangeText={setNotes}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(false)}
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
                {editingId ? 'Update' : 'Save'}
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
    marginBottom: 16,
    textAlign: 'center',
  },
  graphToggle: {
    marginBottom: 16,
    alignItems: 'center',
  },
  graphCard: {
    marginBottom: 16,
    elevation: 3,
  },
  graphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  graphTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  noGraphData: {
    textAlign: 'center',
    color: COLORS.textLight,
    fontSize: 14,
    padding: 20,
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
  measurementActions: {
    flexDirection: 'row',
  },
  measurementGrid: {
    gap: 8,
  },
  measurementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  measurementItem: {
    fontSize: 14,
    color: COLORS.text,
  },
  changeIndicator: {
    fontSize: 12,
    fontWeight: '600',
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
  inputContainer: {
    marginBottom: 16,
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  unitChip: {
    height: 28,
  },
  unitChipText: {
    fontSize: 12,
    marginVertical: 0,
  },
  input: {
    backgroundColor: 'white',
  },
  feetInchesContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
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
