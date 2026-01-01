import React, { useEffect, useState } from 'react';
import { BadgeCelebrationModal } from './BadgeCelebrationModal';
import { apiService } from '../services/api';
import { useBadgeContext } from '../context/BadgeContext';

/**
 * Global component that listens for badge check triggers
 * and displays the celebration modal when new badges are earned
 */
export const GlobalBadgeCelebration: React.FC = () => {
  const { shouldCheckBadges, resetBadgeCheck } = useBadgeContext();
  const [badgeModalVisible, setBadgeModalVisible] = useState(false);

  useEffect(() => {
    if (shouldCheckBadges) {
      checkForNewBadges();
      resetBadgeCheck();
    }
  }, [shouldCheckBadges, resetBadgeCheck]);

  const checkForNewBadges = async () => {
    try {
      console.log('[GlobalBadgeCelebration] Checking for unseen badges...');
      const unseenBadges = await apiService.getUnseenBadges();
      console.log('[GlobalBadgeCelebration] Unseen badges:', unseenBadges.length);
      if (unseenBadges.length > 0) {
        setBadgeModalVisible(true);
      }
    } catch (error) {
      console.error('[GlobalBadgeCelebration] Failed to check for new badges:', error);
    }
  };

  return (
    <BadgeCelebrationModal
      visible={badgeModalVisible}
      onDismiss={() => {
        console.log('[GlobalBadgeCelebration] Dismissing badge modal');
        setBadgeModalVisible(false);
      }}
    />
  );
};
