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
      // WEB PLATFORM: Use Web Share API or clipboard fallback
      if (Platform.OS === 'web') {
        // Detect if inside iframe (like Abacus preview) where APIs are blocked
        const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
        
        // Skip Web Share API if in iframe (it will fail with NotAllowedError)
        if (!isInIframe && typeof navigator !== 'undefined' && navigator.share) {
          try {
            await navigator.share({
              title: 'Share from RepSetGo',
              text: message,
              url: 'https://repsetgo.app',
            });
            await trackShare('web_share');
            onShare?.();
            Alert.alert('Shared!', 'Thanks for sharing!');
            return;
          } catch (err: any) {
            if (err.name !== 'AbortError') {
              console.error('Web share failed:', err);
              // Continue to clipboard fallback
            } else {
              // User cancelled, don't show error
              return;
            }
          }
        }
        
        // Fallback: Show alert with text (works everywhere)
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
      console.error('Share error:', error);
      Alert.alert('Share Failed', 'Unable to share at this time.');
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

  const copyToClipboard = async (text: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        await trackShare('clipboard');
        onShare?.();
        Alert.alert('Copied!', 'Share text copied to clipboard!');
      } else if (typeof document !== 'undefined') {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) {
          await trackShare('clipboard');
          onShare?.();
          Alert.alert('Copied!', 'Share text copied to clipboard!');
        } else {
          throw new Error('Copy command failed');
        }
      } else {
        throw new Error('Clipboard API not available');
      }
    } catch (err) {
      console.error('Clipboard copy failed:', err);
      Alert.alert('Copy Failed', 'Unable to copy to clipboard.');
    }
  };

  return (
    <IconButton
      icon={iconName}
      iconColor={iconColor}
      size={24}
      onPress={handleShare}
      accessibilityLabel="Share"
      accessibilityHint="Share this achievement with friends"
    />
  );
};
