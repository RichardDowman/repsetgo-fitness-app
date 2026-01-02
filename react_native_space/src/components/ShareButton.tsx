import React from 'react';
import { Share, Platform, Alert } from 'react-native';
import { IconButton } from 'react-native-paper';
import { api } from '../services/api';
import { COLORS } from '../constants/colors';

// Web Share API types
declare global {
  interface Navigator {
    share?: (data: { title?: string; text?: string; url?: string }) => Promise<void>;
  }
}

interface ShareButtonProps {
  type: 'workout' | 'badge' | 'goal' | 'recipe' | 'grocery_list' | 'cookbook' | 'personal_record' | 'streak';
  data: any;
  onShare?: () => void;
  iconName?: string;
  iconColor?: string;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  type,
  data,
  onShare,
  iconName = 'share-variant',
  iconColor = COLORS.primary,
}) => {
  const generateShareText = (): string => {
    switch (type) {
      case 'workout':
        return `Just crushed a workout on RepSetGo!\n\n${data.workout_name}\n${data.exercises?.length || 0} exercises | ${data.duration} minutes\n\nJoin me: https://repsetgo.app`;

      case 'badge':
        return `New Achievement Unlocked!\n\n${data.name}\n${data.description}\n\nTrack your fitness on RepSetGo: https://repsetgo.app`;

      case 'goal':
        return `Goal Achieved!\n\n${data.title}\nTarget: ${data.target_value}\n\nStart your fitness journey: https://repsetgo.app`;

      case 'recipe':
        return `Check out this recipe from RepSetGo!\n\n${data.name}\nCalories: ${data.calories} | Protein: ${data.protein}g\n\nhttps://repsetgo.app`;

      case 'grocery_list':
        const itemCount = data.items?.length || 0;
        return `My grocery list from RepSetGo\n\n${itemCount} items ready for meal prep!\n\nhttps://repsetgo.app`;

      case 'cookbook':
        const recipeCount = data.recipes?.length || 0;
        return `My complete cookbook from RepSetGo!\n\n${recipeCount} healthy recipes for reaching my fitness goals.\n\nGet your own cookbook: https://repsetgo.app`;

      case 'personal_record':
        return `New Personal Record!\n\n${data.exercise_name}\n${data.weight}kg x ${data.reps} reps\n\nTrack your PRs on RepSetGo: https://repsetgo.app`;

      case 'streak':
        return `${data.days}-Day Workout Streak!\n\nStaying consistent with RepSetGo\n\nJoin me: https://repsetgo.app`;

      default:
        return 'Check out RepSetGo - Your complete fitness companion!\n\nhttps://repsetgo.app';
    }
  };

  const trackShare = async (platform: string) => {
    try {
      await api.post('/sharing/track', {
        share_type: type,
        content_id: data.id || null,
        platform: platform.toLowerCase(),
      });
      console.log(`Share tracked: ${type} on ${platform}`);
    } catch (error) {
      console.error('Failed to track share:', error);
    }
  };

  const handleShare = async () => {
    const message = generateShareText();

    try {
      // WEB PLATFORM: Always use safe alert method (works in iframes/preview)
      if (Platform.OS === 'web') {
        await showShareAlert(message);
        return;
      }

      // MOBILE PLATFORMS: Use React Native Share API
      const result = await Share.share(
        {
          message: message,
          url: Platform.OS === 'ios' ? 'https://repsetgo.app' : undefined,
          title: 'Share from RepSetGo',
        },
        {
          dialogTitle: 'Share your achievement',
          subject: 'Check this out from RepSetGo!',
        },
      );

      if (result.action === Share.sharedAction) {
        // Determine platform from activity type
        let platform = 'unknown';
        if (result.activityType) {
          if (result.activityType.includes('instagram')) {
            platform = 'instagram';
          } else if (result.activityType.includes('twitter') || result.activityType.includes('x.com')) {
            platform = 'twitter';
          } else if (result.activityType.includes('facebook')) {
            platform = 'facebook';
          } else if (result.activityType.includes('whatsapp')) {
            platform = 'whatsapp';
          } else if (result.activityType.includes('mail')) {
            platform = 'email';
          } else if (result.activityType.includes('copy')) {
            platform = 'copy';
          }
        }

        await trackShare(platform);
        onShare?.();

        // Show success message only for social media shares
        if (['instagram', 'twitter', 'facebook'].includes(platform)) {
          Alert.alert(
            'Shared!',
            'Thanks for sharing on social media! Check your Achievements for progress toward sharing badges.',
          );
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error: any) {
      console.error(`Error sharing ${type}:`, error);
      if (Platform.OS === 'web') {
        // Already showed alert, don't show error
      } else {
        Alert.alert('Share Failed', 'Unable to share at this time.');
      }
    }
  };

  const showShareAlert = async (text: string) => {
    // Works in any environment, even iframes with blocked APIs
    Alert.alert(
      'Share Your Achievement',
      text,
      [
        {
          text: 'Copy Text',
          onPress: async () => {
            try {
              // Try clipboard if available
              if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                await trackShare('clipboard');
                onShare?.();
                Alert.alert('Copied!', 'Share text copied! Paste it anywhere to share.');
              } else {
                // Show text in alert for manual copy
                Alert.alert('Share Text', text);
              }
            } catch {
              // Fallback: show text in another alert
              Alert.alert('Share Text', text);
            }
          }
        },
        {
          text: 'Close',
          style: 'cancel'
        }
      ]
    );
  };

  return (
    <IconButton
      icon={iconName}
      iconColor={iconColor}
      size={20}
      onPress={handleShare}
    />
  );
};
