import React, { useState } from 'react';
import { View, StyleSheet, Modal, ScrollView } from 'react-native';
import { Text, Button, RadioButton, TextInput, IconButton } from 'react-native-paper';
import { COLORS } from '../constants/colors';
import { ExercisePicker } from './ExercisePicker';

interface ExerciseModifierModalProps {
  visible: boolean;
  onDismiss: () => void;
  onApply: (modifierType: 'dropset' | 'superset', config: any) => void;
  availableExercises?: Array<{ name: string; category: string }>;
}

export const ExerciseModifierModal: React.FC<ExerciseModifierModalProps> = ({
  visible,
  onDismiss,
  onApply,
  availableExercises = [],
}) => {
  const [modifierType, setModifierType] = useState<'dropset' | 'superset'>('dropset');
  const [dropsetCount, setDropsetCount] = useState('3');
  const [supersetExercise, setSupersetExercise] = useState('');
  const [showExercisePicker, setShowExercisePicker] = useState(false);

  const handleApply = () => {
    if (modifierType === 'dropset') {
      const count = parseInt(dropsetCount) || 3;
      if (count >= 2 && count <= 5) {
        onApply('dropset', { count });
        onDismiss();
      }
    } else {
      if (supersetExercise.trim()) {
        onApply('superset', { pairWith: supersetExercise });
        onDismiss();
      }
    }
  };

  const resetAndClose = () => {
    setModifierType('dropset');
    setDropsetCount('3');
    setSupersetExercise('');
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={resetAndClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Exercise Modifier</Text>
            <IconButton icon="close" size={24} onPress={resetAndClose} />
          </View>

          <ScrollView style={styles.scrollContent}>
            {/* Modifier Type Selection */}
            <Text style={styles.sectionTitle}>Select Modifier Type</Text>
            <RadioButton.Group
              onValueChange={(value) => setModifierType(value as 'dropset' | 'superset')}
              value={modifierType}
            >
              <View style={styles.radioItem}>
                <RadioButton.Item
                  label="Drop Set"
                  value="dropset"
                  labelStyle={styles.radioLabel}
                />
                <Text style={styles.radioDescription}>
                  💪 Multiple sets with decreasing weight, no rest
                </Text>
              </View>

              <View style={styles.radioItem}>
                <RadioButton.Item
                  label="Superset"
                  value="superset"
                  labelStyle={styles.radioLabel}
                />
                <Text style={styles.radioDescription}>
                  🔄 Pair with another exercise, alternate sets
                </Text>
              </View>
            </RadioButton.Group>

            {/* Dropset Configuration */}
            {modifierType === 'dropset' && (
              <View style={styles.configSection}>
                <Text style={styles.configLabel}>Number of Drop Sets</Text>
                <View style={styles.dropsetButtons}>
                  {['2', '3', '4', '5'].map((num) => (
                    <Button
                      key={num}
                      mode={dropsetCount === num ? 'contained' : 'outlined'}
                      onPress={() => setDropsetCount(num)}
                      style={styles.dropsetButton}
                      buttonColor={dropsetCount === num ? COLORS.primary : undefined}
                    >
                      {num}
                    </Button>
                  ))}
                </View>
                <Text style={styles.hint}>
                  This will create {dropsetCount} consecutive sets for this exercise
                </Text>
              </View>
            )}

            {/* Superset Configuration */}
            {modifierType === 'superset' && (
              <View style={styles.configSection}>
                <Text style={styles.configLabel}>Pair With Exercise</Text>
                <Button
                  mode="outlined"
                  icon="magnify"
                  onPress={() => setShowExercisePicker(true)}
                  style={styles.exercisePickerButton}
                >
                  {supersetExercise || 'Select Exercise'}
                </Button>
                <Text style={styles.hint}>
                  The selected exercise will be grouped with this one
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button mode="outlined" onPress={resetAndClose} style={styles.footerButton}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleApply}
              style={styles.footerButton}
              buttonColor={COLORS.primary}
              disabled={
                modifierType === 'dropset'
                  ? !dropsetCount || parseInt(dropsetCount) < 2
                  : !supersetExercise.trim()
              }
            >
              Apply
            </Button>
          </View>
        </View>
      </View>

      {/* Exercise Picker Modal */}
      {showExercisePicker && (
        <ExercisePicker
          visible={showExercisePicker}
          onSelect={(exercise) => {
            setSupersetExercise(exercise.name);
            setShowExercisePicker(false);
          }}
          onClose={() => setShowExercisePicker(false)}
          suggestedExercises={availableExercises}
        />
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  scrollContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  radioItem: {
    marginBottom: 8,
  },
  radioLabel: {
    fontSize: 16,
  },
  radioDescription: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 48,
    marginTop: -8,
    marginBottom: 8,
  },
  configSection: {
    marginTop: 24,
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  dropsetButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  dropsetButton: {
    flex: 1,
  },
  exercisePickerButton: {
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerButton: {
    flex: 1,
  },
});
