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
import ConfettiCannon from 'react-native-confetti-cannon';
import { ShareButton } from './ShareButton';
import { BadgeIcon } from './badges/BadgeIcon';
import { BadgeShimmer } from './BadgeShimmer';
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
  const confettiRef = useRef<any>(null);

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

      // AAA-QUALITY: Orchestrated celebration animation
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
      ]).start();

      // Trigger professional confetti cannon
      setTimeout(() => {
        confettiRef.current?.start();
      }, 300);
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
                <BadgeShimmer size={140}>
                  <BadgeIcon
                    iconType={iconType}
                    tier={iconTier}
                    size={140}
                  />
                </BadgeShimmer>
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

              {/* Share button centered below text */}
              <View style={styles.shareButtonContainer}>
                <ShareButton
                  type="badge"
                  data={{
                    id: currentBadge.id,
                    name: badgeName,
                    description: badgeDescription,
                  }}
                  iconColor={COLORS.primary}
                />
              </View>

              {/* Awesome button centered */}
              <View style={styles.buttonContainer}>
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

        {/* AAA-QUALITY: Professional confetti with physics */}
        <ConfettiCannon
          ref={confettiRef}
          count={150}
          origin={{ x: width / 2, y: height * 0.85 }}
          autoStart={false}
          fadeOut
          fallSpeed={2500}
          explosionSpeed={350}
          colors={['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#FFA500']}
        />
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
  shareButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  buttonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  button: {
    minWidth: 160,
    borderRadius: 25,
    elevation: 4,
  },
});
