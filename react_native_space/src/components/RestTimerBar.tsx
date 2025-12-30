import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Text, IconButton, Button } from 'react-native-paper';
import { COLORS } from '../constants/colors';

interface RestTimerBarProps {
  visible: boolean;
  defaultSeconds?: number;
  onDismiss: () => void;
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  visible,
  defaultSeconds = 90,
  onDismiss,
}) => {
  const [seconds, setSeconds] = useState(defaultSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const slideAnim = useRef(new Animated.Value(-100)).current;

  // Slide animation when visible changes
  useEffect(() => {
    if (visible) {
      setSeconds(defaultSeconds);
      setIsRunning(true); // Auto-start timer
      setIsExpanded(false);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: false,
        tension: 50,
        friction: 8,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [visible, defaultSeconds]);

  // Timer countdown
  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
            }
            // Play notification sound (optional)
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

  const handleReset = () => {
    setSeconds(defaultSeconds);
    setIsRunning(false);
  };

  const handleClose = () => {
    setIsRunning(false);
    onDismiss();
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          height: isExpanded ? 140 : 70,
        },
      ]}
    >
      {/* Main Timer Bar */}
      <TouchableOpacity
        style={styles.mainBar}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.9}
      >
        <View style={styles.mainContent}>
          <View style={styles.leftSection}>
            <Text style={styles.label}>Rest Timer</Text>
            <Text style={styles.timer}>{formatTime(seconds)}</Text>
          </View>

          <View style={styles.rightSection}>
            {!isRunning ? (
              <IconButton
                icon="play"
                size={28}
                iconColor={COLORS.white}
                onPress={(e) => {
                  e.stopPropagation();
                  setIsRunning(true);
                }}
                style={styles.playButton}
              />
            ) : (
              <IconButton
                icon="pause"
                size={28}
                iconColor={COLORS.white}
                onPress={(e) => {
                  e.stopPropagation();
                  setIsRunning(false);
                }}
                style={styles.pauseButton}
              />
            )}
            <IconButton
              icon="close"
              size={24}
              iconColor={COLORS.white}
              onPress={(e) => {
                e.stopPropagation();
                handleClose();
              }}
            />
          </View>
        </View>
      </TouchableOpacity>

      {/* Expanded Controls */}
      {isExpanded && (
        <View style={styles.expandedContent}>
          <View style={styles.adjustRow}>
            <Button
              mode="outlined"
              onPress={() => adjustTime(-15)}
              disabled={isRunning}
              textColor={COLORS.white}
              style={styles.adjustButton}
            >
              -15s
            </Button>
            <Button
              mode="outlined"
              onPress={() => adjustTime(15)}
              disabled={isRunning}
              textColor={COLORS.white}
              style={styles.adjustButton}
            >
              +15s
            </Button>
            <Button
              mode="contained"
              onPress={handleReset}
              buttonColor={COLORS.white}
              textColor={COLORS.primary}
              style={styles.resetButton}
            >
              Reset
            </Button>
          </View>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    zIndex: 1000,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  mainBar: {
    height: 70,
    paddingHorizontal: 16,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 4,
  },
  timer: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  pauseButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  expandedContent: {
    height: 70,
    paddingHorizontal: 16,
    paddingBottom: 12,
    justifyContent: 'center',
  },
  adjustRow: {
    flexDirection: 'row',
    gap: 8,
  },
  adjustButton: {
    flex: 1,
    borderColor: COLORS.white,
  },
  resetButton: {
    flex: 1,
  },
});
