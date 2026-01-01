import React, { useEffect, useState } from 'react';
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

export const BadgeCelebrationModal: React.FC<BadgeCelebrationModalProps> = ({
  visible,
  onDismiss,
}) => {
  const [newBadges, setNewBadges] = useState<any[]>([]);
  const [currentBadgeIndex, setCurrentBadgeIndex] = useState(0);
  const [scaleAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      loadUnseenBadges();
    }
  }, [visible]);

  useEffect(() => {
    if (newBadges.length > 0) {
      // Animate badge entrance
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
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
        scaleAnim.setValue(0);
        fadeAnim.setValue(0);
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
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    } else {
      // Mark all as seen
      try {
        for (const badge of newBadges) {
          // Use badge.id (the user_badge ID from the API response)
          const badgeId = badge.id || badge.user_badge_id;
          console.log('[BadgeCelebration] Marking badge as seen:', badgeId, badge);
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

  // FIXED: Handle both nested and flat badge formats
  // Nested format: { id: "user_badge_id", badge: { name, description, icon, tier } }
  // Flat format: { id: "badge_id", name, description, icon, tier }
  const badgeData = currentBadge.badge || currentBadge; // Support both formats
  const badgeName = badgeData.name || 'Achievement';
  const badgeDescription = badgeData.description || 'Great job!';
  const badgeIcon = badgeData.icon || 'trophy';
  const badgeTier = badgeData.tier || 'bronze';

  // Parse icon string like "barbell-bronze" into iconType and tier
  const iconParts = badgeIcon.split('-');
  const iconType = iconParts[0] || 'trophy';
  const iconTier = iconParts.length > 1 ? iconParts[1] : badgeTier;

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
              
              <View style={styles.badgeContainer}>
                <BadgeIcon
                  iconType={iconType}
                  tier={iconTier}
                  size={120}
                />
              </View>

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
                <ShareButton
                  type="badge"
                  data={currentBadge}
                  iconName="share-variant"
                  iconColor={COLORS.primary}
                />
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
      </View>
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
  container: {
    width: '85%',
    maxWidth: 400,
  },
  card: {
    elevation: 8,
    borderRadius: 16,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  congratsText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 24,
    textAlign: 'center',
  },
  badgeContainer: {
    marginVertical: 20,
    padding: 20,
    backgroundColor: COLORS.background,
    borderRadius: 100,
    elevation: 4,
  },
  badgeName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 12,
    textAlign: 'center',
  },
  badgeDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  button: {
    minWidth: 120,
  },
});
