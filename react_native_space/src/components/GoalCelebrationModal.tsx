import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { Portal, Modal, Text, Button, Icon } from 'react-native-paper';
import { COLORS } from '../constants/colors';
import { ShareButton } from './ShareButton';

interface GoalCelebrationModalProps {
  visible: boolean;
  onDismiss: () => void;
  goal: {
    title: string;
    target_value: number;
    unit: string;
    current_value: number;
  } | null;
  badge?: {
    name: string;
    icon: string;
  };
}

export const GoalCelebrationModal: React.FC<GoalCelebrationModalProps> = ({
  visible,
  onDismiss,
  goal,
  badge,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const confettiAnims = useRef(
    Array.from({ length: 20 }, () => ({
      x: new Animated.Value(0),
      y: new Animated.Value(0),
      rotate: new Animated.Value(0),
    }))
  ).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0);
      rotateAnim.setValue(0);
      confettiAnims.forEach((anim) => {
        anim.x.setValue(0);
        anim.y.setValue(0);
        anim.rotate.setValue(0);
      });

      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      confettiAnims.forEach((anim, index) => {
        const randomX = Math.random() * 300 - 150;
        const randomY = Math.random() * -400 - 200;
        const randomRotate = Math.random() * 720 - 360;
        const delay = index * 50;

        Animated.parallel([
          Animated.timing(anim.x, {
            toValue: randomX,
            duration: 1500 + Math.random() * 1000,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(anim.y, {
            toValue: randomY,
            duration: 1500 + Math.random() * 1000,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(anim.rotate, {
            toValue: randomRotate,
            duration: 1500 + Math.random() * 1000,
            delay,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }
  }, [visible]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '10deg'],
  });

  const confettiColors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];

  if (!goal) return null;

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
      >
        {confettiAnims.map((anim, index) => (
          <Animated.View
            key={index}
            style={[
              styles.confetti,
              {
                backgroundColor: confettiColors[index % confettiColors.length],
                transform: [
                  { translateX: anim.x },
                  { translateY: anim.y },
                  { rotate: anim.rotate.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                  })},
                ],
              },
            ]}
          />
        ))}

        <View style={styles.content}>
          <Animated.View
            style={[
              styles.iconContainer,
              {
                transform: [
                  { scale: scaleAnim },
                  { rotate: spin },
                ],
              },
            ]}
          >
            <Icon source="trophy" size={80} color="#FFD700" />
          </Animated.View>

          <Text style={styles.title}>GOAL COMPLETE!</Text>
          <Text style={styles.goalTitle}>{goal.title}</Text>

          {badge && (
            <View style={styles.badgeContainer}>
              <Icon source="medal" size={32} color="#FFD700" />
              <Text style={styles.badgeText}>Earned: {badge.name}</Text>
            </View>
          )}

          <Text style={styles.message}>
            Incredible work! You've reached your goal!
          </Text>

          {/* Share button centered below text */}
          <View style={styles.shareButtonContainer}>
            <ShareButton
              type="goal"
              data={goal}
              iconName="share-variant"
              iconColor={COLORS.primary}
            />
          </View>

          {/* Awesome button centered */}
          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={onDismiss}
              style={styles.button}
              buttonColor={COLORS.primary}
              textColor="white"
            >
              Awesome!
            </Button>
          </View>
        </View>
      </Modal>
    </Portal>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  modalContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: width * 0.9,
    maxWidth: 400,
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  goalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 16,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B8860B',
    marginLeft: 8,
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  shareButtonContainer: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 8,
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 8,
  },
  confetti: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    top: '50%',
    left: '50%',
  },
});
