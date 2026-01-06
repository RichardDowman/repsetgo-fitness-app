import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NavigationProp } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { COLORS } from '../../constants/colors';
import { ChangePasswordModal } from '../../components/account/ChangePasswordModal';
import { CancellationFlowModal } from '../../components/account/CancellationFlowModal';

interface Props {
  navigation: NavigationProp<any>;
}

export default function ManageAccountScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { status, isPremium, isTrial, trialDaysRemaining } = useSubscription();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);

  const getStatusText = () => {
    if (isTrial) return '7-Day Free Trial';
    if (isPremium) return 'Premium Member';
    return 'Free Account';
  };

  const getStatusColor = () => {
    if (isTrial) return '#FF9800';
    if (isPremium) return '#FFD700';
    return '#757575';
  };

  const getStatusDescription = () => {
    if (isTrial && trialDaysRemaining) {
      return `${trialDaysRemaining} day${trialDaysRemaining === 1 ? '' : 's'} remaining`;
    }
    if (isPremium) {
      return 'Access to all premium features';
    }
    return 'Limited features - Upgrade to unlock all features';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Account</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Premium Badge */}
        {(isPremium || isTrial) && (
          <View style={[styles.premiumBadge, { backgroundColor: `${getStatusColor()}20` }]}>
            <Icon name="crown" size={32} color={getStatusColor()} />
            <View style={styles.premiumBadgeText}>
              <Text style={[styles.premiumBadgeTitle, { color: getStatusColor() }]}>
                {getStatusText()}
              </Text>
              <Text style={styles.premiumBadgeDescription}>
                {getStatusDescription()}
              </Text>
            </View>
          </View>
        )}

        {/* Account Status Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Email</Text>
            <Text style={styles.statusValue}>{user?.email}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Name</Text>
            <Text style={styles.statusValue}>{user?.name}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Membership</Text>
            <Text style={[styles.statusValue, { color: getStatusColor(), fontWeight: '600' }]}>
              {getStatusText()}
            </Text>
          </View>
        </View>

        {/* Account Actions */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Settings</Text>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowPasswordModal(true)}
          >
            <View style={styles.actionLeft}>
              <Icon name="lock-outline" size={24} color={COLORS.primary} />
              <Text style={styles.actionText}>Change Password</Text>
            </View>
            <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>

          {(isPremium || isTrial) && (
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonLast]}
              onPress={() => setShowCancellationModal(true)}
            >
              <View style={styles.actionLeft}>
                <Icon name="cancel" size={24} color="#F44336" />
                <Text style={[styles.actionText, { color: '#F44336' }]}>
                  {isTrial ? 'Cancel Trial' : 'Cancel Subscription'}
                </Text>
              </View>
              <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Upgrade CTA for Free Users */}
        {!isPremium && !isTrial && (
          <TouchableOpacity
            style={styles.upgradeCard}
            onPress={() => navigation.navigate('Paywall', { source: 'account' })}
          >
            <Icon name="crown" size={32} color="#FFD700" />
            <View style={styles.upgradeText}>
              <Text style={styles.upgradeTitle}>Upgrade to Premium</Text>
              <Text style={styles.upgradeDescription}>
                Unlock RepSetGo workouts, programs, and unlimited AI features
              </Text>
            </View>
            <Icon name="chevron-right" size={24} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Modals */}
      <ChangePasswordModal
        visible={showPasswordModal}
        onDismiss={() => setShowPasswordModal(false)}
      />
      <CancellationFlowModal
        visible={showCancellationModal}
        onDismiss={() => setShowCancellationModal(false)}
        isTrial={isTrial}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
  },
  scrollView: {
    flex: 1,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  premiumBadgeText: {
    flex: 1,
    marginLeft: 12,
  },
  premiumBadgeTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  premiumBadgeDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statusLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statusValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  actionButtonLast: {
    borderBottomWidth: 0,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 12,
    fontWeight: '500',
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    marginHorizontal: 16,
    marginBottom: 32,
    padding: 20,
    borderRadius: 12,
  },
  upgradeText: {
    flex: 1,
    marginLeft: 12,
  },
  upgradeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  upgradeDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
});
