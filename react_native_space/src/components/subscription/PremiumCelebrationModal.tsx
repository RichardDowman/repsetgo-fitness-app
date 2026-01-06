import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Animated,
  Easing,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Text, Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ConfettiCannon from 'react-native-confetti-cannon';
import { COLORS } from '../../constants/colors';
import { GradientButton } from '../common/GradientButton';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PremiumCelebrationModalProps {
  visible: boolean;
  onDismiss: () => void;
}

export const PremiumCelebrationModal: React.FC<PremiumCelebrationModalProps> = ({
  visible,
  onDismiss,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const unlockAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const crownScaleAnim = useRef(new Animated.Value(0)).current;
  const crownRotateAnim = useRef(new Animated.Value(0)).current;
  const confettiRef = useRef<any>(null);

  useEffect(() => {
    if (visible) {
      // Reset animations
      scaleAnim.setValue(0);
      unlockAnim.setValue(0);
      shakeAnim.setValue(0);
      fadeAnim.setValue(0);
      crownScaleAnim.setValue(0);
      crownRotateAnim.setValue(0);

      // Sequence: Fade in → Shake lock → Unlock → Crown animation + Confetti → Scale up content
      Animated.sequence([
        // Fade in container
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        // Shake lock (locked state)
        Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: 10,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: -10,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 10,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }),
        ]),
        // Unlock animation
        Animated.timing(unlockAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.elastic(1.2),
          useNativeDriver: true,
        }),
        // Crown animation (spin + scale with wobble)
        Animated.parallel([
          // Rotate 720 degrees (2 full spins)
          Animated.timing(crownRotateAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          // Scale from 0 to 1 with elastic wobble
          Animated.spring(crownScaleAnim, {
            toValue: 1,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
          }),
        ]),
        // Scale up content
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Trigger confetti after crown animation
        if (confettiRef.current) {
          confettiRef.current.start();
        }
      });
    }
  }, [visible]);

  // Lock shank moves up when unlocking
  const lockShankTranslate = unlockAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -30],
  });

  // Lock body rotates slightly when unlocking
  const lockBodyRotate = unlockAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });

  // Shake transform
  const shakeTransform = {
    transform: [{ translateX: shakeAnim }],
  };

  // Crown rotation (720 degrees)
  const crownRotate = crownRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <View style={styles.centeredContainer}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalContainer}>
            {/* Animated Lock Icon */}
            <Animated.View style={[styles.lockContainer, shakeTransform]}>
            {/* Lock Shank (moves up when unlocking) */}
            <Animated.View
              style={[
                styles.lockShank,
                { transform: [{ translateY: lockShankTranslate }] },
              ]}
            >
              <View style={styles.shankLeft} />
              <View style={styles.shankRight} />
            </Animated.View>

            {/* Lock Body (rotates when unlocking) */}
            <Animated.View
              style={[
                styles.lockBody,
                { transform: [{ rotate: lockBodyRotate }] },
              ]}
            >
              <Icon name="lock" size={80} color={COLORS.primary} />
            </Animated.View>
          </Animated.View>

          {/* Content (scales up after unlock) */}
          <Animated.View
            style={[
              styles.content,
              {
                opacity: scaleAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.crownContainer}>
              <Animated.View
                style={{
                  transform: [
                    { scale: crownScaleAnim },
                    { rotate: crownRotate },
                  ],
                }}
              >
                <Icon name="crown" size={48} color="#FFD700" />
              </Animated.View>
            </View>

            <Text style={styles.title}>Welcome to Premium!</Text>
            <Text style={styles.subtitle}>
              Your 7-day free trial has started
            </Text>

            <View style={styles.featuresList}>
              <View style={styles.featureRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>RepSetGo Smart Workouts</Text>
              </View>
              <View style={styles.featureRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>Full Program Library (5 Programs)</Text>
              </View>
              <View style={styles.featureRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>AI Smart Goals & Tracking</Text>
              </View>
              <View style={styles.featureRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>Unlimited AI Recipe Generation</Text>
              </View>
              <View style={styles.featureRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>Save Unlimited Recipes</Text>
              </View>
              <View style={styles.featureRow}>
                <Icon name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>Advanced Analytics & Insights</Text>
              </View>
            </View>

            <Text style={styles.disclaimer}>
              You won't be charged until your trial ends.
              Cancel anytime.
            </Text>

            <GradientButton
              onPress={onDismiss}
              title="Start Training!"
              style={styles.button}
            />
          </Animated.View>
            </View>
          </ScrollView>
        </View>
        
        {/* Full screen confetti */}
        <ConfettiCannon
          ref={confettiRef}
          count={250}
          origin={{ x: SCREEN_HEIGHT / 2, y: SCREEN_HEIGHT * 0.35 }}
          autoStart={false}
          fadeOut={true}
          explosionSpeed={400}
          fallSpeed={2500}
        />
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredContainer: {
    maxWidth: 400,
    width: '90%',
    maxHeight: SCREEN_HEIGHT * 0.85,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
  },
  lockContainer: {
    width: 120,
    height: 120,
    marginBottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockShank: {
    position: 'absolute',
    top: 0,
    width: 50,
    height: 40,
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  shankLeft: {
    width: 6,
    height: 40,
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  shankRight: {
    width: 6,
    height: 40,
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  lockBody: {
    marginTop: 20,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  crownContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A2E',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  featuresList: {
    width: '100%',
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingLeft: 16,
  },
  featureText: {
    fontSize: 15,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  disclaimer: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
    fontStyle: 'italic',
  },
  button: {
    width: '100%',
  },
});