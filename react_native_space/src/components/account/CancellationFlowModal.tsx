import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/colors';
import { apiService } from '../../services/api';
import { GradientButton } from '../common/GradientButton';
import { RedGradientButton } from '../common/RedGradientButton';
import { useSubscription } from '../../contexts/SubscriptionContext';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  isTrial: boolean;
}

export const CancellationFlowModal: React.FC<Props> = ({
  visible,
  onDismiss,
  isTrial,
}) => {
  const { refreshStatus, refreshLimits } = useSubscription();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'initial' | 'discount-offer' | 'success'>('initial');
  const [canOfferDiscount, setCanOfferDiscount] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible && !isTrial) {
      checkDiscountEligibility();
    } else {
      setStep('initial');
    }
  }, [visible, isTrial]);

  const checkDiscountEligibility = async () => {
    try {
      const result = await apiService.requestCancellation();
      setCanOfferDiscount(result.can_offer_discount);
      if (result.can_offer_discount) {
        setStep('discount-offer');
      } else {
        setStep('initial');
      }
    } catch (err) {
      console.error('Error checking discount eligibility:', err);
      setStep('initial');
    }
  };

  const handleAcceptDiscount = async () => {
    setLoading(true);
    setError('');
    try {
      await apiService.applyRetentionDiscount();
      await refreshStatus();
      await refreshLimits();
      setStep('success');
      setTimeout(() => {
        handleClose();
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to apply discount');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCancellation = async () => {
    setLoading(true);
    setError('');
    try {
      await apiService.confirmCancellation();
      await refreshStatus();
      await refreshLimits();
      setStep('success');
      setTimeout(() => {
        handleClose();
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep('initial');
    setError('');
    setCanOfferDiscount(false);
    onDismiss();
  };

  const renderDiscountOffer = () => (
    <ScrollView style={styles.scrollContent}>
      <View style={styles.offerHeader}>
        <Icon name="gift" size={64} color="#FFD700" />
        <Text style={styles.offerTitle}>Wait! We Have a Special Offer</Text>
        <Text style={styles.offerSubtitle}>
          Before you go, we'd like to offer you an exclusive deal
        </Text>
      </View>

      <View style={styles.discountCard}>
        <View style={styles.discountBadge}>
          <Text style={styles.discountBadgeText}>LIMITED TIME OFFER</Text>
        </View>
        <Text style={styles.discountAmount}>50% OFF</Text>
        <Text style={styles.discountDuration}>for the next 2 months</Text>
        <View style={styles.pricingRow}>
          <Text style={styles.oldPrice}>£12.99/month</Text>
          <Text style={styles.newPrice}>£6.49/month</Text>
        </View>
      </View>

      <View style={styles.benefitsContainer}>
        <Text style={styles.benefitsTitle}>Keep enjoying:</Text>
        <View style={styles.benefitRow}>
          <Icon name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.benefitText}>RepSetGo Smart Workouts</Text>
        </View>
        <View style={styles.benefitRow}>
          <Icon name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.benefitText}>All 5 Professional Programs</Text>
        </View>
        <View style={styles.benefitRow}>
          <Icon name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.benefitText}>Unlimited AI Recipe Generation</Text>
        </View>
        <View style={styles.benefitRow}>
          <Icon name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.benefitText}>Advanced Analytics & Tracking</Text>
        </View>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={20} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.offerButtons}>
        <GradientButton
          onPress={handleAcceptDiscount}
          title="Accept 50% Discount"
          loading={loading}
          disabled={loading}
          style={styles.offerButton}
        />
        <TouchableOpacity
          onPress={() => setStep('initial')}
          style={styles.declineButton}
          disabled={loading}
        >
          <Text style={styles.declineButtonText}>No Thanks, Cancel Anyway</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderInitialWarning = () => (
    <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.warningHeader}>
        <Icon name="alert-circle-outline" size={64} color="#F44336" />
        <Text style={styles.warningTitle}>
          {isTrial ? 'Cancel Trial?' : 'Cancel Subscription?'}
        </Text>
        <Text style={styles.warningSubtitle}>
          {isTrial
            ? 'You will lose access to all premium features immediately.'
            : 'You will lose access to premium features at the end of your current billing period.'}
        </Text>
      </View>

      <View style={styles.lossContainer}>
        <Text style={styles.lossTitle}>You will lose access to:</Text>
        <View style={styles.lossRow}>
          <Icon name="close-circle" size={20} color="#F44336" />
          <Text style={styles.lossText}>RepSetGo Smart Workouts</Text>
        </View>
        <View style={styles.lossRow}>
          <Icon name="close-circle" size={20} color="#F44336" />
          <Text style={styles.lossText}>Professional Programs</Text>
        </View>
        <View style={styles.lossRow}>
          <Icon name="close-circle" size={20} color="#F44336" />
          <Text style={styles.lossText}>Unlimited AI Recipes</Text>
        </View>
        <View style={styles.lossRow}>
          <Icon name="close-circle" size={20} color="#F44336" />
          <Text style={styles.lossText}>Advanced Analytics</Text>
        </View>
      </View>

      {error ? (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={20} color="#F44336" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.warningButtons}>
        <TouchableOpacity
          onPress={handleClose}
          style={styles.keepButton}
          disabled={loading}
        >
          <Text style={styles.keepButtonText}>Keep Premium</Text>
        </TouchableOpacity>
        <RedGradientButton
          onPress={handleConfirmCancellation}
          title={isTrial ? 'Cancel Trial' : 'Confirm Cancellation'}
          loading={loading}
          disabled={loading}
          style={styles.cancelButton}
        />
      </View>
    </ScrollView>
  );

  const renderSuccess = () => (
    <View style={styles.successContainer}>
      <Icon name="check-circle" size={64} color="#4CAF50" />
      <Text style={styles.successText}>
        {step === 'success' && !canOfferDiscount
          ? isTrial
            ? 'Trial Cancelled'
            : 'Subscription Cancelled'
          : 'Discount Applied!'}
      </Text>
      <Text style={styles.successSubtext}>
        {step === 'success' && !canOfferDiscount
          ? isTrial
            ? 'Your trial has been cancelled.'
            : 'Your subscription will remain active until the end of your billing period.'
          : 'You now have 50% off for 2 months!'}
      </Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {step === 'discount-offer' ? 'Special Offer' : 'Cancel Subscription'}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Icon name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          {step === 'discount-offer' && renderDiscountOffer()}
          {step === 'initial' && renderInitialWarning()}
          {step === 'success' && renderSuccess()}
        </View>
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
    padding: 20,
  },
  modal: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 20,
  },
  content: {
    padding: 20,
  },
  offerHeader: {
    alignItems: 'center',
    padding: 20,
  },
  offerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 16,
    textAlign: 'center',
  },
  offerSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  discountCard: {
    backgroundColor: '#FFF8E1',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  discountBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  discountBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  discountAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: '#F44336',
  },
  discountDuration: {
    fontSize: 18,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  pricingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  oldPrice: {
    fontSize: 18,
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
    marginRight: 12,
  },
  newPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4CAF50',
  },
  benefitsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 12,
  },
  offerButtons: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  offerButton: {
    marginBottom: 12,
  },
  declineButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  declineButtonText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
  warningHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  warningTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 16,
    textAlign: 'center',
  },
  warningSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  lossContainer: {
    backgroundColor: '#FFEBEE',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  lossTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  lossRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  lossText: {
    fontSize: 14,
    color: COLORS.text,
    marginLeft: 12,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    marginHorizontal: 20,
  },
  errorText: {
    fontSize: 14,
    color: '#F44336',
    marginLeft: 8,
    flex: 1,
  },
  warningButtons: {
    gap: 12,
  },
  keepButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  keepButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
  },
  cancelButton: {
    marginTop: 0,
  },
  successContainer: {
    padding: 40,
    alignItems: 'center',
  },
  successText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#4CAF50',
    marginTop: 16,
    textAlign: 'center',
  },
  successSubtext: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});
