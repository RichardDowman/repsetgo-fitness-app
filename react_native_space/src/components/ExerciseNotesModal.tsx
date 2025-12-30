import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { Text, Button, TextInput, IconButton } from 'react-native-paper';
import { COLORS } from '../constants/colors';

interface ExerciseNotesModalProps {
  visible: boolean;
  onDismiss: () => void;
  onSave: (notes: string) => void;
  initialNotes?: string;
  exerciseName?: string;
}

export const ExerciseNotesModal: React.FC<ExerciseNotesModalProps> = ({
  visible,
  onDismiss,
  onSave,
  initialNotes = '',
  exerciseName = 'Exercise',
}) => {
  const [notes, setNotes] = useState(initialNotes);

  useEffect(() => {
    if (visible) {
      setNotes(initialNotes);
    }
  }, [visible, initialNotes]);

  const handleSave = () => {
    onSave(notes);
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onDismiss}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Exercise Notes</Text>
            <IconButton icon="close" size={24} onPress={onDismiss} />
          </View>

          <View style={styles.body}>
            <Text style={styles.exerciseName}>{exerciseName}</Text>
            <TextInput
              mode="outlined"
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={8}
              style={styles.textInput}
              placeholder="Add notes about form, tempo, rest periods, etc."
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
            />
            <Text style={styles.hint}>
              💡 Tip: Note your form cues, RPE, rest times, or any observations
            </Text>
          </View>

          <View style={styles.footer}>
            <Button mode="outlined" onPress={onDismiss} style={styles.footerButton}>
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              style={styles.footerButton}
              buttonColor={COLORS.primary}
            >
              Save
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '90%',
    maxWidth: 500,
    maxHeight: '70%',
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
  body: {
    padding: 16,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
  },
  textInput: {
    minHeight: 120,
    textAlignVertical: 'top',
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
