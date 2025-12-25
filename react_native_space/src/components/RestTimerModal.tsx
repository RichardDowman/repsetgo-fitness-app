import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { Text, Button, IconButton } from 'react-native-paper';
import { COLORS } from '../constants/colors';

interface RestTimerModalProps {
  visible: boolean;
  onDismiss: () => void;
  defaultSeconds?: number;
}

export const RestTimerModal: React.FC<RestTimerModalProps> = ({
  visible,
  onDismiss,
  defaultSeconds = 90,
}) => {
  const [seconds, setSeconds] = useState(defaultSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible) {
      setSeconds(defaultSeconds);
      setIsRunning(false);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [visible, defaultSeconds]);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, seconds]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const adjustTime = (delta: number) => {
    setSeconds((prev) => Math.max(0, prev + delta));
  };

  return (
    <Modal visible={visible} animationType="fade" transparent={true} onRequestClose={onDismiss}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Rest Timer</Text>

          <Text style={styles.timer}>{formatTime(seconds)}</Text>

          <View style={styles.adjustRow}>
            <IconButton icon="minus" size={32} onPress={() => adjustTime(-15)} disabled={isRunning} />
            <Text style={styles.adjustLabel}>15s</Text>
            <IconButton icon="plus" size={32} onPress={() => adjustTime(15)} disabled={isRunning} />
          </View>

          <View style={styles.buttonRow}>
            {!isRunning ? (
              <Button
                mode="contained"
                onPress={() => setIsRunning(true)}
                style={styles.button}
                buttonColor={COLORS.primary} textColor="white"
                disabled={seconds === 0}
              >
                Start
              </Button>
            ) : (
              <Button mode="outlined" onPress={() => setIsRunning(false)} style={styles.button}>
                Pause
              </Button>
            )}
            <Button
              mode="outlined"
              onPress={() => {
                setSeconds(defaultSeconds);
                setIsRunning(false);
              }}
              style={styles.button}
            >
              Reset
            </Button>
          </View>

          <Button mode="text" onPress={onDismiss} style={{ marginTop: 16 }}>
            Close
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    width: '80%',
    maxWidth: 400,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 24,
  },
  timer: {
    fontSize: 72,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 24,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  adjustLabel: {
    fontSize: 16,
    color: COLORS.textLight,
    marginHorizontal: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});
