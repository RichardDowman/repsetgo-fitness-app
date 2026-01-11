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
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Checkbox } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NavigationProp } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { PremiumCelebrationModal } from '../../components/subscription/PremiumCelebrationModal';

// Conditional imports for Stripe (not available on web)
let useStripe: any;
let CardField: any;

if (Platform.OS !== 'web') {
  const stripe = require('@stripe/stripe-react-native');
  useStripe = stripe.useStripe;
  CardField = stripe.CardField;
}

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
  const { markPaywallSeen } = useAuth();
  const { refreshStatus, refreshLimits } = useSubscription();
  const stripeHook = Platform.OS !== 'web' ? useStripe() : null;
  
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly'>('monthly');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  const [pricing, setPricing] = useState<any>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const source = route?.params?.source || 'unknown';

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadPricing();
    
    // Smooth fade-in animation for entire screen
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadPricing = async () => {
    try {
      const data = await apiService.getSubscriptionPricing();
      setPricing(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load pricing information');
    } finally {
      setLoading(false);
    }
  };

  const handleStartTrial = async () => {
    console.log('=== START TRIAL BUTTON CLICKED ===');
    console.log('acceptedTerms:', acceptedTerms);
    console.log('Platform:', Platform.OS);
    console.log('cardComplete:', cardComplete);
    
    if (!acceptedTerms) {
      console.log('BLOCKED: Terms not accepted');
      Alert.alert('Terms Required', 'Please accept the Terms & Conditions to continue');
      return;
    }

    // On web, activate trial via API
    if (Platform.OS === 'web') {
      console.log('WEB FLOW: Activating trial via API...');
      setProcessing(true);
      
      try {
        // Actually call the backend to start the trial
        await apiService.startFreeTrial();
        console.log('✅ Trial activated successfully!');
        
        // Refresh subscription status to update UI
        await refreshStatus();
        await refreshLimits();
        console.log('✅ Subscription status refreshed');
        
        setProcessing(false);
        markPaywallSeen();
        
        // Show celebration modal
        console.log('🎉 Showing celebration modal');
        setShowCelebration(true);
        
        // Don't navigate yet - let user dismiss celebration first
      } catch (error) {
        console.error('❌ Failed to activate trial:', error);
        setProcessing(false);
        Alert.alert('Error', 'Failed to start trial. Please try again.');
      }
      return;
    }

    if (!cardComplete) {
      Alert.alert('Card Required', 'Please enter your card details to continue');
      return;
    }

    setProcessing(true);
    
    try {
      // Step 1: Create SetupIntent
      const { clientSecret } = await apiService.createSetupIntent();

      // Step 2: Confirm card with Stripe
      const { setupIntent, error } = await stripeHook.confirmSetupIntent(clientSecret, {
        paymentMethodType: 'Card',
      });

      if (error) {
        Alert.alert('Payment Error', error.message);
        setProcessing(false);
        return;
      }

      if (!setupIntent?.paymentMethodId) {
        Alert.alert('Error', 'Failed to process payment method');
        setProcessing(false);
        return;
      }

      // Step 3: Create subscription with trial
      const priceId = selectedPlan === 'monthly' 
        ? pricing.monthly.priceId 
        : pricing.annual.priceId;

      const result = await apiService.createSubscriptionWithTrial(
        setupIntent.paymentMethodId,
        priceId,
      );

      // Mark paywall as seen
      markPaywallSeen();

      Alert.alert(
        'Success!',
        'Your 7-day free trial has started. You now have full access to RepSetGo Premium!',
        [
          {
            text: 'Start Training',
            onPress: () => {
              if (source === 'signup') {
                navigation.reset({
                  index: 0,
                  routes: [{ name: 'App' }],
                });
              } else {
                navigation.goBack();
              }
            },
          },
        ],
      );
    } catch (error: any) {
      console.error('Subscription error:', error);
      Alert.alert(
        'Error',
        error.message || 'Failed to create subscription. Please try again.',
      );
    } finally {
      setProcessing(false);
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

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
          
          {/* Monthly Plan - SHOWN FIRST */}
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

          {/* Annual Plan - SHOWN SECOND */}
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
        </View>

        {/* Payment Card Field (Mobile Only) */}
        {Platform.OS !== 'web' && CardField && (
          <View style={styles.paymentSection}>
            <Text style={styles.paymentSectionTitle}>Payment Details</Text>
            <Text style={styles.paymentHelperText}>
              You won't be charged during your 7-day trial
            </Text>
            
            <View style={styles.cardFieldWrapper}>
              <CardField
                postalCodeEnabled={false}
                placeholder={{
                  number: '4242 4242 4242 4242',
                }}
                cardStyle={styles.cardStyle}
                style={styles.cardField}
                onCardChange={(cardDetails: any) => {
                  setCardComplete(cardDetails.complete);
                }}
              />
            </View>

            <View style={styles.secureNotice}>
              <Icon name="lock" size={16} color="#666" />
              <Text style={styles.secureText}>Secured by Stripe</Text>
            </View>
          </View>
        )}

        {/* Terms & Conditions */}
        <View style={styles.termsSection}>
          <TouchableOpacity
            onPress={() => {
              console.log('Terms checkbox clicked, current:', acceptedTerms, '-> new:', !acceptedTerms);
              setAcceptedTerms(!acceptedTerms);
            }}
            style={styles.checkboxRow}
            activeOpacity={0.7}
          >
            <Checkbox
              status={acceptedTerms ? 'checked' : 'unchecked'}
              color={COLORS.primary}
            />
            <Text style={styles.termsText}>
              I accept the{' '}
              <Text
                style={styles.termsLink}
                onPress={(e) => {
                  e.stopPropagation();
                  Linking.openURL('https://repsetgo.com/terms');
                }}
              >
                Terms & Conditions
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Trial Info */}
        <View style={styles.trialInfo}>
          <Icon name="information" size={16} color="#666" />
          <Text style={styles.trialInfoText}>
            Your card will be charged{' '}
            <Text style={styles.trialInfoBold}>
              {selectedPlan === 'monthly' ? '£12.99' : '£129.99'}
            </Text>{' '}
            after your 7-day free trial ends on{' '}
            <Text style={styles.trialInfoBold}>
              {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
            . Cancel anytime before then in your Profile settings.
          </Text>
        </View>

        {/* CTA Button */}
        <Button
          mode="contained"
          onPress={handleStartTrial}
          loading={processing}
          disabled={processing}
          style={styles.ctaButton}
          contentStyle={styles.ctaButtonContent}
          labelStyle={styles.ctaButtonLabel}
        >
          {processing ? 'Processing...' : 'Start 7-Day Free Trial'}
        </Button>

        <Text style={styles.disclaimer}>
          Cancel anytime. No questions asked.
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
            <Text style={styles.freeLimitsText}>• 3 saved workout templates</Text>
            <Text style={styles.freeLimitsText}>• 5 AI meal generations per month</Text>
            <Text style={styles.freeLimitsText}>• 1 saved recipe</Text>
            <Text style={styles.freeLimitsText}>• 30 days body tracking</Text>
            <Text style={styles.freeLimitsText}>• Basic nutrition logging</Text>
            <Text style={styles.freeLimitsText}>• Exercise form videos</Text>
          </View>
          <View style={styles.freeLimitsList}>
            <Text style={[styles.freeLimitsText, styles.excludedText]}>✕ NO RepSetGo workouts</Text>
            <Text style={[styles.freeLimitsText, styles.excludedText]}>✕ NO 7-day meal planner</Text>
            <Text style={[styles.freeLimitsText, styles.excludedText]}>✕ NO exercise progression tracking</Text>
            <Text style={[styles.freeLimitsText, styles.excludedText]}>✕ NO AI smart goal suggestions</Text>
            <Text style={[styles.freeLimitsText, styles.excludedText]}>✕ NO professional programs</Text>
          </View>
        </View>
        </ScrollView>
      </Animated.View>

      {/* Premium Celebration Modal */}
      <PremiumCelebrationModal
        visible={showCelebration}
        onDismiss={() => {
          setShowCelebration(false);
          // Navigate after celebration dismissed
          if (source === 'signup') {
            navigation.reset({
              index: 0,
              routes: [{ name: 'App' }],
            });
          } else {
            navigation.goBack();
          }
        }}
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
    marginTop: 10,
  },
  freeLimitsText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22,
    paddingLeft: 4,
  },
  excludedText: {
    color: '#999',
    fontStyle: 'italic',
  },
  paymentSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
  },
  paymentSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  paymentHelperText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  cardFieldWrapper: {
    marginBottom: 12,
  },
  cardField: {
    width: '100%',
    height: 50,
  },
  cardStyle: {
    backgroundColor: '#FFFFFF',
    textColor: '#333',
  },
  secureNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  secureText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  termsSection: {
    marginBottom: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  termsLink: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  trialInfo: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  trialInfoText: {
    flex: 1,
    fontSize: 13,
    color: '#555',
    marginLeft: 8,
    lineHeight: 19,
  },
  trialInfoBold: {
    fontWeight: '600',
    color: '#333',
  },
});