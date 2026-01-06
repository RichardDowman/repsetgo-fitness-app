import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Animated,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NavigationProp } from '@react-navigation/native';
import { apiService } from '../../services/api';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { PremiumCelebrationModal } from '../../components/subscription/PremiumCelebrationModal';

interface Props {
  navigation: NavigationProp<any>;
  route?: {
    params?: {
      source?: string; // Where did they come from? 'signup', 'feature_gate', etc.
    };
  };
}

const PREMIUM_FEATURES = [
  {
    icon: 'dumbbell',
    title: 'RepSetGo Workouts',
    description: 'Elite training protocols featuring advanced techniques like dropsets, supersets, and rest-pause methods',
  },
  {
    icon: 'calendar-star',
    title: 'Professional Programs',
    description: 'Multi-week periodised training plans with auto-calculated weights, progressive overload, and structured progression',
  },
  {
    icon: 'target',
    title: 'AI Smart Goal Suggestions',
    description: 'Intelligent goal recommendations powered by AI analysis of your training data and performance metrics',
  },
  {
    icon: 'chart-line-variant',
    title: 'Exercise Progression Tracking',
    description: 'Track personal records and monitor progression over time for each exercise in your routine',
  },
  {
    icon: 'robot',
    title: 'Unlimited Prep Chef Meals',
    description: 'Generate unlimited custom recipes perfectly tailored to your specific macro targets and dietary preferences',
  },
  {
    icon: 'chef-hat',
    title: '7-Day Meal Planner',
    description: 'Complete weekly meal plans with automatic grocery lists and detailed nutrition breakdown for every meal',
  },
  {
    icon: 'bookmark-multiple',
    title: 'Unlimited Recipe Storage',
    description: 'Save your entire cookbook without any storage limits or restrictions on the number of recipes',
  },
  {
    icon: 'content-save-all',
    title: 'Unlimited Workout Templates',
    description: 'Save as many workout templates as you want and quickly access your favourite training routines',
  },
  {
    icon: 'calendar-range',
    title: 'Unlimited History',
    description: 'Access your complete training and nutrition history from day one with no data restrictions or time limits',
  },
];

export default function PaywallScreen({ navigation, route }: Props) {
  const { refreshStatus, refreshLimits } = useSubscription();
  const { markPaywallSeen, refreshUser } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
  const [loading, setLoading] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const source = route?.params?.source || 'unknown';

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Smooth fade-in animation for entire screen
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleStartTrial = async () => {
    setLoading(true);
    try {
      console.log('Starting free trial...');
      await apiService.startFreeTrial();
      console.log('Trial started successfully');
      
      // Refresh all data including user profile
      await Promise.all([
        refreshStatus(),
        refreshLimits(),
        refreshUser(),
      ]);
      console.log('Status, limits, and user profile refreshed');
      
      // Mark paywall as seen for first-time users
      markPaywallSeen();
      
      // Show celebration modal instead of navigating away
      setShowCelebration(true);
    } catch (error: any) {
      console.error('Failed to start trial:', error);
      const message = error.response?.data?.message || 'Failed to start trial';
      if (Platform.OS === 'web') {
        window.alert('Error: ' + message);
      } else {
        console.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCelebrationDismiss = () => {
    setShowCelebration(false);
    
    // Navigate after celebration
    if (source === 'signup') {
      navigation.reset({
        index: 0,
        routes: [{ name: 'App' }],
      });
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: 'App' }],
      });
    }
  };

  const handleContinueWithFree = () => {
    // Mark paywall as seen for first-time users
    markPaywallSeen();
    
    if (source === 'signup') {
      navigation.reset({
        index: 0,
        routes: [{ name: 'App' }],
      });
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header with Premium Logo */}
          <View style={styles.header}>
            <Image
              source={require('../../../assets/logo-premium.png')}
              style={styles.premiumLogo}
              resizeMode="contain"
            />
            <Text style={styles.subtitle}>
              Unlock your full potential with unlimited access
            </Text>
          </View>

          {/* Trial Badge */}
          <View style={styles.trialBadge}>
            <Icon name="star-circle" size={24} color={COLORS.primary} />
            <Text style={styles.trialBadgeText}>7-Day Free Trial Included</Text>
          </View>

        {/* Features List */}
        <View style={styles.featuresContainer}>
          {PREMIUM_FEATURES.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={styles.featureIconContainer}>
                <Icon name={feature.icon} size={24} color={COLORS.primary} />
              </View>
              <View style={styles.featureTextContainer}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Pricing Options */}
        <View style={styles.pricingContainer}>
          <Text style={styles.pricingHeader}>Choose Your Plan</Text>
          
          {/* Annual Plan */}
          <TouchableOpacity
            style={[
              styles.planCard,
              selectedPlan === 'annual' && styles.planCardSelected,
            ]}
            onPress={() => setSelectedPlan('annual')}
            activeOpacity={0.7}
          >
            <View style={styles.planHeader}>
              <View style={styles.radioButton}>
                {selectedPlan === 'annual' && <View style={styles.radioButtonInner} />}
              </View>
              <View style={styles.planTitleContainer}>
                <Text style={styles.planTitle}>Annual</Text>
                <View style={styles.savingsBadge}>
                  <Text style={styles.savingsBadgeText}>SAVE 17%</Text>
                </View>
              </View>
            </View>
            <Text style={styles.planPrice}>£129.99/year</Text>
            <Text style={styles.planPriceDetail}>£10.83 per month</Text>
          </TouchableOpacity>

          {/* Monthly Plan */}
          <TouchableOpacity
            style={[
              styles.planCard,
              selectedPlan === 'monthly' && styles.planCardSelected,
            ]}
            onPress={() => setSelectedPlan('monthly')}
            activeOpacity={0.7}
          >
            <View style={styles.planHeader}>
              <View style={styles.radioButton}>
                {selectedPlan === 'monthly' && <View style={styles.radioButtonInner} />}
              </View>
              <Text style={styles.planTitle}>Monthly</Text>
            </View>
            <Text style={styles.planPrice}>£12.99/month</Text>
            <Text style={styles.planPriceDetail}>Billed monthly</Text>
          </TouchableOpacity>
        </View>

        {/* CTA Button */}
        <Button
          mode="contained"
          onPress={handleStartTrial}
          style={styles.ctaButton}
          contentStyle={styles.ctaButtonContent}
          labelStyle={styles.ctaButtonLabel}
          loading={loading}
          disabled={loading}
        >
          Start 7-Day Free Trial
        </Button>

        <Text style={styles.disclaimer}>
          No payment required now. Cancel anytime.
        </Text>

        {/* Continue with Free */}
        <TouchableOpacity
          onPress={handleContinueWithFree}
          style={styles.freeButton}
          activeOpacity={0.7}
        >
          <Text style={styles.freeButtonText}>Continue with Free Version</Text>
        </TouchableOpacity>

        {/* Free Tier Limits */}
        <View style={styles.freeLimitsContainer}>
          <Text style={styles.freeLimitsTitle}>Free Version Includes:</Text>
          <View style={styles.freeLimitsList}>
            <Text style={styles.freeLimitsText}>• 5 AI recipe generations per month</Text>
            <Text style={styles.freeLimitsText}>• 1 saved recipe slot</Text>
            <Text style={styles.freeLimitsText}>• Basic workout tracking</Text>
            <Text style={styles.freeLimitsText}>• Nutrition logging</Text>
            <Text style={styles.freeLimitsText}>• Exercise form videos</Text>
            <Text style={styles.freeLimitsText}>• Basic bodyweight tracking</Text>
          </View>
        </View>
        </ScrollView>
      </Animated.View>

      {/* Premium Celebration Modal */}
      <PremiumCelebrationModal
        visible={showCelebration}
        onDismiss={handleCelebrationDismiss}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  premiumLogo: {
    width: '100%',
    height: 100,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  trialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    marginBottom: 30,
  },
  trialBadgeText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginLeft: 8,
  },
  featuresContainer: {
    marginBottom: 30,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    minHeight: 68,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    flexShrink: 0,
  },
  featureTextContainer: {
    flex: 1,
    paddingTop: 2,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    lineHeight: 22,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  pricingContainer: {
    marginBottom: 24,
  },
  pricingHeader: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  planCard: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  planCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F8FBFF',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  planTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  savingsBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 8,
  },
  savingsBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  planPriceDetail: {
    fontSize: 14,
    color: '#666',
  },
  ctaButton: {
    borderRadius: 25,
    elevation: 0,
    backgroundColor: COLORS.primary,
    marginBottom: 12,
  },
  ctaButtonContent: {
    paddingVertical: 8,
  },
  ctaButtonLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  disclaimer: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 18,
  },
  freeButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  freeButtonText: {
    fontSize: 16,
    color: '#666',
    textDecorationLine: 'underline',
  },
  freeLimitsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  freeLimitsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 16,
    letterSpacing: 0.2,
  },
  freeLimitsList: {
    gap: 10,
  },
  freeLimitsText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
    paddingLeft: 4,
  },
});