import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import {
  Text,
  Card,
  RadioButton,
  Checkbox,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import { GradientButton } from '../../components/common/GradientButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

// Conditional imports for Stripe (not available on web)
let useStripe: any;
let CardField: any;

if (Platform.OS !== 'web') {
  const stripe = require('@stripe/stripe-react-native');
  useStripe = stripe.useStripe;
  CardField = stripe.CardField;
}

export const PremiumUpgradeScreen: React.FC = () => {
  const navigation = useNavigation();
  const stripeHook = Platform.OS !== 'web' ? useStripe() : null;
  
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('monthly');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  
  const [pricing, setPricing] = useState<any>(null);

  useEffect(() => {
    loadPricing();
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

  const handleSubscribe = async () => {
    if (!acceptedTerms) {
      Alert.alert('Terms Required', 'Please accept the Terms & Conditions to continue');
      return;
    }

    if (Platform.OS === 'web') {
      Alert.alert(
        'Mobile App Required',
        'Payment setup is only available on the mobile app. Please download the RepSetGo app from the App Store or Google Play to subscribe.',
      );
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

      Alert.alert(
        'Success!',
        'Your 7-day free trial has started. You now have full access to RepSetGo Premium!',
        [
          {
            text: 'Start Training',
            onPress: () => navigation.goBack(),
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 50 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="crown" size={48} color={COLORS.primary} />
          <Text style={styles.title}>Start Your Free Trial</Text>
          <Text style={styles.subtitle}>7 days free, then auto-renews</Text>
        </View>

        {/* Pricing Options */}
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Choose Your Plan</Text>
            
            <RadioButton.Group
              onValueChange={(value) => setSelectedPlan(value as 'monthly' | 'annual')}
              value={selectedPlan}
            >
              {/* Monthly Option */}
              <View
                style={[
                  styles.planOption,
                  selectedPlan === 'monthly' && styles.planOptionSelected,
                ]}
              >
                <View style={styles.planLeft}>
                  <RadioButton value="monthly" color={COLORS.primary} />
                  <View>
                    <Text style={styles.planTitle}>Monthly</Text>
                    <Text style={styles.planPrice}>{pricing.monthly.price}/month</Text>
                  </View>
                </View>
              </View>

              {/* Annual Option */}
              <View
                style={[
                  styles.planOption,
                  selectedPlan === 'annual' && styles.planOptionSelected,
                ]}
              >
                <View style={styles.planLeft}>
                  <RadioButton value="annual" color={COLORS.primary} />
                  <View>
                    <Text style={styles.planTitle}>Annual</Text>
                    <Text style={styles.planPrice}>{pricing.annual.price}/year</Text>
                    <Text style={styles.planSavings}>Save {pricing.annual.savings}</Text>
                  </View>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>BEST VALUE</Text>
                </View>
              </View>
            </RadioButton.Group>
          </Card.Content>
        </Card>

        {/* Payment Details */}
        {Platform.OS !== 'web' && CardField && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Payment Details</Text>
              <Text style={styles.helperText}>
                Enter your card details. You won't be charged during the trial.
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
                <Icon name="lock" size={16} color={COLORS.textSecondary} />
                <Text style={styles.secureText}>Secured by Stripe</Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Web Notice */}
        {Platform.OS === 'web' && (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.webNotice}>
                <Icon name="information" size={24} color={COLORS.primary} />
                <Text style={styles.webNoticeText}>
                  Payment setup is available on the RepSetGo mobile app. Download from the App Store or Google Play to subscribe.
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Terms & Conditions */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.checkboxRow}>
              <Checkbox
                status={acceptedTerms ? 'checked' : 'unchecked'}
                onPress={() => setAcceptedTerms(!acceptedTerms)}
                color={COLORS.primary}
              />
              <Text style={styles.termsText}>
                I accept the{' '}
                <Text
                  style={styles.link}
                  onPress={() => Linking.openURL('https://repsetgo.com/terms')}
                >
                  Terms & Conditions
                </Text>
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Small Print */}
        <View style={styles.smallPrint}>
          <Icon name="information" size={16} color={COLORS.textSecondary} />
          <Text style={styles.smallPrintText}>
            Your card will be charged{' '}
            <Text style={styles.smallPrintBold}>
              {selectedPlan === 'monthly' ? pricing.monthly.price : pricing.annual.price}
            </Text>{' '}
            automatically after your 7-day free trial ends on{' '}
            <Text style={styles.smallPrintBold}>
              {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </Text>
            . You can cancel anytime before then in your Profile settings.
          </Text>
        </View>

        {/* Subscribe Button */}
        <GradientButton
          onPress={handleSubscribe}
          title={processing ? 'Processing...' : 'Start 7-Day Free Trial'}
          loading={processing}
          disabled={processing || (Platform.OS === 'web')}
          style={styles.subscribeButton}
        />

        <Text style={styles.footerText}>
          Cancel anytime. No questions asked.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  card: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  planOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderRadius: 12,
    marginBottom: 12,
  },
  planOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: `${COLORS.primary}10`,
  },
  planLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  planTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginLeft: 8,
  },
  planPrice: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
  },
  planSavings: {
    fontSize: 12,
    color: COLORS.success,
    marginLeft: 8,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  helperText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  cardFieldWrapper: {
    marginTop: 8,
    marginBottom: 12,
  },
  cardField: {
    width: '100%',
    height: 50,
  },
  cardStyle: {
    backgroundColor: COLORS.white,
    textColor: COLORS.text,
  },
  secureNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  secureText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  webNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: `${COLORS.primary}10`,
    borderRadius: 8,
  },
  webNoticeText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
    lineHeight: 20,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 8,
  },
  link: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  smallPrint: {
    flexDirection: 'row',
    backgroundColor: `${COLORS.primary}10`,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  smallPrintText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 8,
    lineHeight: 18,
  },
  smallPrintBold: {
    fontWeight: '600',
    color: COLORS.text,
  },
  subscribeButton: {
    marginBottom: 12,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
