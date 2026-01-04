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
    description: 'Access all 11 elite training protocols with dropsets, supersets, and rest timers',
  },
  {
    icon: 'calendar-star',
    title: '5 Professional Programs',
    description: '6-8 week periodized training plans with auto-calculated weights and progressive overload',
  },
  {
    icon: 'target',
    title: 'AI Smart Goals',
    description: 'Intelligent goal setting and tracking powered by AI analysis',
  },
  {
    icon: 'chart-line-variant',
    title: 'Advanced Progress Analytics',
    description: 'Visual graphs for body measurements, weight tracking, and exercise progression',
  },
  {
    icon: 'robot',
    title: 'Unlimited AI Recipes',
    description: 'Generate custom recipes tailored to your macros and dietary preferences',
  },
  {
    icon: 'chef-hat',
    title: '7-Day Meal Prep Chef',
    description: 'Complete weekly meal plans with prep instructions and nutrition breakdown',
  },
  {
    icon: 'cart',
    title: 'Smart Grocery Lists',
    description: 'Interactive shopping lists with price estimates and ingredient substitutions',
  },
  {
    icon: 'bookmark-multiple',
    title: 'Unlimited Recipe Storage',
    description: 'Save your entire cookbook without limits',
  },
  {
    icon: 'trophy',
    title: 'Premium Badges',
    description: 'Unlock exclusive achievements and track your progress',
  },
  {
    icon: 'video',
    title: 'Exercise Form Videos',
    description: 'Professional video demonstrations for perfect technique',
  },
];

export default function PaywallScreen({ navigation, route }: Props) {
  const { refreshStatus, refreshLimits } = useSubscription();
  const { markPaywallSeen } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('annual');
  const [loading, setLoading] = useState(false);
  const source = route?.params?.source || 'unknown';

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Parallel fade + bounce animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleStartTrial = async () => {
    setLoading(true);
    try {
      await apiService.startFreeTrial();
      await refreshStatus();
      await refreshLimits();
      
      // Mark paywall as seen for first-time users
      markPaywallSeen();
      
      // Navigate to home after starting trial
      if (source === 'signup') {
        navigation.reset({
          index: 0,
          routes: [{ name: 'App' }],
        });
      } else {
        navigation.goBack();
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to start trial';
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        // For mobile, you might want to use a toast/snackbar
        console.error(message);
      }
    } finally {
      setLoading(false);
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
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ scale: bounceAnim }],
          }}
        >
          {/* Header with Logo */}
          <View style={styles.header}>
            <Image
              source={require('../../../assets/logo-full.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <Text style={styles.premiumText}>Premium</Text>
            <Text style={styles.subtitle}>
              Unlock your full potential with unlimited access
            </Text>
          </View>

          {/* Trial Badge */}
          <View style={styles.trialBadge}>
            <Icon name="star-circle" size={24} color={COLORS.primary} />
            <Text style={styles.trialBadgeText}>7-Day Free Trial Included</Text>
          </View>
        </Animated.View>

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
            <Text style={styles.planPrice}>£149.99/year</Text>
            <Text style={styles.planPriceDetail}>£12.50 per month</Text>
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
            <Text style={styles.planPrice}>£14.99/month</Text>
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
          No payment required now. Cancel anytime during trial.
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
          <Text style={styles.freeLimitsText}>• 5 AI recipe generations per month</Text>
          <Text style={styles.freeLimitsText}>• 1 saved recipe slot</Text>
          <Text style={styles.freeLimitsText}>• Basic workout tracking</Text>
          <Text style={styles.freeLimitsText}>• Nutrition logging</Text>
          <Text style={styles.freeLimitsText}>• Exercise form videos</Text>
          <Text style={styles.freeLimitsText}>• Basic body weight tracking</Text>
        </View>
      </ScrollView>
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
  logo: {
    width: 180,
    height: 60,
    marginBottom: 8,
  },
  premiumText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
    letterSpacing: 1,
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
    marginBottom: 20,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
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
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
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
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 8,
  },
  freeLimitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  freeLimitsText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
});
