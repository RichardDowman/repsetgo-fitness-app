import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { Text, Button, Card } from 'react-native-paper';
import { ShareButton } from './ShareButton';
import { BadgeIcon } from './badges/BadgeIcon';
import { COLORS } from '../constants/colors';
import { apiService } from '../services/api';

interface BadgeCelebrationModalProps {
  visible: boolean;
  onDismiss: () => void;
}

const { width, height } = Dimensions.get('window');

export const BadgeCelebrationModal: React.FC<BadgeCelebrationModalProps> = ({
  visible,
  onDismiss,
}) => {
  const [newBadges, setNewBadges] = useState<any[]>([]);
  const [currentBadgeIndex, setCurrentBadgeIndex] = useState(0);
  const [scaleAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [rotateAnim] = useState(new Animated.Value(0));
  const confettiAnim1 = useRef(new Animated.Value(0)).current;
  const confettiAnim2 = useRef(new Animated.Value(0)).current;
  const confettiAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      loadUnseenBadges();
    }
  }, [visible]);

  useEffect(() => {
    if (newBadges.length > 0) {
      // Reset animations
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      rotateAnim.setValue(0);
      confettiAnim1.setValue(0);
      confettiAnim2.setValue(0);
      confettiAnim3.setValue(0);

      // UPGRADED: Orchestrated celebration animation
      Animated.parallel([
        // Badge entrance
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        // Badge rotation for flair
        Animated.sequence([
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(rotateAnim, {
            toValue: 0,
            friction: 4,
            useNativeDriver: true,
          }),
        ]),
        // Confetti falling animations (staggered)
        Animated.timing(confettiAnim1, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(confettiAnim2, {
          toValue: 1,
          duration: 2200,
          delay: 100,
          useNativeDriver: true,
        }),
        Animated.timing(confettiAnim3, {
          toValue: 1,
          duration: 2400,
          delay: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [currentBadgeIndex, newBadges]);

  const loadUnseenBadges = async () => {
    try {
      const unseenBadges = await apiService.getUnseenBadges();
      if (unseenBadges.length > 0) {
        setNewBadges(unseenBadges);
        setCurrentBadgeIndex(0);
      } else {
        onDismiss();
      }
    } catch (error) {
      console.error('Failed to load unseen badges:', error);
      onDismiss();
    }
  };

  const handleNext = async () => {
    if (currentBadgeIndex < newBadges.length - 1) {
      setCurrentBadgeIndex(currentBadgeIndex + 1);
    } else {
      // Mark all as seen
      try {
        for (const badge of newBadges) {
          const badgeId = badge.id || badge.user_badge_id;
          console.log('[BadgeCelebration] Marking badge as seen:', badgeId);
          await apiService.markBadgeSeen(badgeId);
        }
      } catch (error) {
        console.error('Failed to mark badges as seen:', error);
      }
      onDismiss();
    }
  };

  if (!visible || newBadges.length === 0) return null;

  const currentBadge = newBadges[currentBadgeIndex];
  if (!currentBadge) return null;

  // Handle both nested and flat badge formats
  const badgeData = currentBadge.badge || currentBadge;
  const badgeName = badgeData.name || 'Achievement';
  const badgeDescription = badgeData.description || 'Great job!';
  const badgeIcon = badgeData.icon || 'trophy';
  const badgeTier = badgeData.tier || 'bronze';

  // Parse icon string like "barbell-bronze" into iconType and tier
  const iconParts = badgeIcon.split('-');
  const iconType = iconParts[0] || 'trophy';
  const iconTier = iconParts.length > 1 ? iconParts[1] : badgeTier;

  // Badge rotation interpolation
  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // PARTY POPPER: Confetti shoots UP from bottom, then falls down
  const ConfettiPiece = ({ animValue, color, angle, delay = 0, shape }: any) => {
    // Start from bottom center, shoot up and out
    const startY = height * 0.9;
    const centerX = width / 2;
    
    // Calculate trajectory based on angle
    const distance = 200 + Math.random() * 150; // How far it travels
    const endX = centerX + Math.cos(angle) * distance;
    
    // Explosion phase: shoot UP and OUT
    const translateX = animValue.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [centerX, endX, endX + Math.cos(angle) * 50],
    });

    // Shoot up first (negative = up), then fall down with gravity
    const translateY = animValue.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [startY, startY - 300 - Math.random() * 200, height + 50],
    });

    const rotate = animValue.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', `${Math.random() * 1080}deg`], // More rotation
    });

    const opacity = animValue.interpolate({
      inputRange: [0, 0.05, 0.9, 1],
      outputRange: [0, 1, 1, 0],
    });

    // Different shapes: square, rectangle, or circle
    const shapeStyle = shape === 'circle' 
      ? { width: 8, height: 8, borderRadius: 4 }
      : shape === 'rect'
      ? { width: 12, height: 6, borderRadius: 1 }
      : { width: 8, height: 8, borderRadius: 1 }; // square

    return (
      <Animated.View
        style={[
          styles.confettiPiece,
          shapeStyle,
          {
            left: 0,
            top: 0,
            backgroundColor: color,
            transform: [{ translateX }, { translateY }, { rotate }],
            opacity,
          },
        ]}
      />
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Card style={styles.card}>
            <Card.Content style={styles.content}>
              <Text style={styles.congratsText}>Achievement Unlocked!</Text>
              
              <Animated.View 
                style={[
                  styles.badgeContainer,
                  { transform: [{ rotate: rotation }] }
                ]}
              >
                <BadgeIcon
                  iconType={iconType}
                  tier={iconTier}
                  size={140}
                />
              </Animated.View>

              <Text style={styles.badgeName}>{badgeName}</Text>
              <Text style={styles.badgeDescription}>
                {badgeDescription}
              </Text>

              {newBadges.length > 1 && (
                <Text style={styles.progressText}>
                  {currentBadgeIndex + 1} of {newBadges.length}
                </Text>
              )}

              <View style={styles.buttonRow}>
                <Button
                  mode="contained"
                  onPress={handleNext}
                  style={styles.button}
                  buttonColor={COLORS.primary}
                  textColor="white"
                >
                  {currentBadgeIndex < newBadges.length - 1 ? 'Next' : 'Awesome!'}
                </Button>
              </View>
            </Card.Content>
          </Card>
        </Animated.View>

        {/* PARTY POPPER: Confetti explodes from bottom in all directions */}
        {[...Array(12)].map((_, i) => {
          const angle = (Math.PI / 12) * i - Math.PI / 2; // Spread in 180° arc
          const shapes = ['square', 'rect', 'circle'];
          const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#FFA500'];
          return (
            <ConfettiPiece
              key={`confetti1-${i}`}
              animValue={confettiAnim1}
              color={colors[i % colors.length]}
              angle={angle}
              shape={shapes[i % 3]}
            />
          );
        })}
        {[...Array(12)].map((_, i) => {
          const angle = (Math.PI / 12) * i - Math.PI / 2 + 0.1;
          const shapes = ['circle', 'square', 'rect'];
          const colors = ['#4ECDC4', '#FFD700', '#F38181', '#95E1D3', '#FF6B6B', '#FFA500'];
          return (
            <ConfettiPiece
              key={`confetti2-${i}`}
              animValue={confettiAnim2}
              color={colors[i % colors.length]}
              angle={angle}
              shape={shapes[i % 3]}
            />
          );
        })}
        {[...Array(12)].map((_, i) => {
          const angle = (Math.PI / 12) * i - Math.PI / 2 - 0.1;
          const shapes = ['rect', 'circle', 'square'];
          const colors = ['#FF6B6B', '#95E1D3', '#FFD700', '#4ECDC4', '#FFA500', '#F38181'];
          return (
            <ConfettiPiece
              key={`confetti3-${i}`}
              animValue={confettiAnim3}
              color={colors[i % colors.length]}
              angle={angle}
              shape={shapes[i % 3]}
            />
          );
        })}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: '85%',
    maxWidth: 400,
  },
  card: {
    elevation: 12,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },
  content: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  congratsText: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 30,
    textAlign: 'center',
  },
  badgeContainer: {
    marginVertical: 24,
    padding: 24,
    backgroundColor: 'rgba(8, 66, 138, 0.05)',
    borderRadius: 100,
    elevation: 8,
  },
  badgeName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  badgeDescription: {
    fontSize: 15,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 28,
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  progressText: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 20,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    minWidth: 160,
    borderRadius: 25,
    elevation: 4,
  },
  // Confetti styles (size set dynamically based on shape)
  confettiPiece: {
    position: 'absolute',
    zIndex: 999, // Ensure confetti appears in front of everything
  },
});
