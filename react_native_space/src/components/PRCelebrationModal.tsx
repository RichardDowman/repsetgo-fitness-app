import React from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { COLORS } from '../constants/colors';

interface PRCelebrationModalProps {
  visible: boolean;
  onDismiss: () => void;
  prs: {
    exerciseName: string;
    recordType: 'max_weight' | 'max_reps' | 'one_rep_max';
    value: number;
    previousValue?: number;
  }[];
}

export const PRCelebrationModal: React.FC<PRCelebrationModalProps> = ({ visible, onDismiss, prs }) => {
  if (!prs || prs.length === 0) return null;

  const formatRecordType = (type: string) => {
    switch (type) {
      case 'max_weight':
        return 'Max Weight';
      case 'max_reps':
        return 'Max Reps';
      case 'one_rep_max':
        return '1RM';
      default:
        return type;
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onDismiss}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>New Personal Records!</Text>
          <Text style={styles.subtitle}>Great work today!</Text>

          {prs.map((pr, index) => (
            <View key={index} style={styles.prCard}>
              <Text style={styles.exerciseName}>{pr.exerciseName}</Text>
              <Text style={styles.recordType}>{formatRecordType(pr.recordType)}</Text>
              <View style={styles.valueRow}>
                {pr.previousValue !== undefined && (
                  <Text style={styles.previousValue}>{pr.previousValue}</Text>
                )}
                <Text style={styles.arrow}>-&gt;</Text>
                <Text style={styles.newValue}>{pr.value}</Text>
              </View>
            </View>
          ))}

          <Button mode="contained" onPress={onDismiss} style={styles.button} buttonColor={COLORS.primary} textColor="white">
            Awesome!
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '85%',
    maxWidth: 500,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 24,
  },
  prCard: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 16,
    width: '100%',
    marginBottom: 12,
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  recordType: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previousValue: {
    fontSize: 20,
    color: COLORS.textLight,
    textDecorationLine: 'line-through',
  },
  arrow: {
    fontSize: 20,
    color: COLORS.textLight,
    marginHorizontal: 12,
  },
  newValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  button: {
    marginTop: 24,
    width: '100%',
  },
});
