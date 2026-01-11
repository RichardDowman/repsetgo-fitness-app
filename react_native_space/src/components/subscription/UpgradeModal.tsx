import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Button } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../constants/colors';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { GradientButton } from '../common/GradientButton';

interface Feature {
  icon: string;
  title: string;
  description: string;
}

interface UpgradeModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  features: Feature[];
  source: string; // For analytics tracking
  onUpgrade?: () => void; // Optional callback when user upgrades (for closing parent modals)
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  visible,
  onClose,
  title,
  message,
  features,
  source,
  onUpgrade,
}) => {
  const navigation = useNavigation<NavigationProp<any>>();

  const handleUpgrade = () => {
    console.log('UpgradeModal: Navigating to Paywall immediately');
    // Call onUpgrade callback first (closes parent modal if provided)
    if (onUpgrade) {
      onUpgrade();
    }
    // Navigate FIRST, then close modal - this ensures Paywall appears on top immediately
    navigation.navigate('Paywall' as never, { source: 'upgrade' } as never);
    // Close modal after a tiny delay to ensure navigation completes
    setTimeout(() => {
      onClose();
    }, 100);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Icon name="crown" size={40} color={COLORS.primary} />
              </View>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.message}>{message}</Text>
            </View>

            {/* Features List */}
            <View style={styles.featuresContainer}>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <View style={styles.featureIconWrapper}>
                    <Icon name={feature.icon} size={24} color={COLORS.primary} />
                  </View>
                  <View style={styles.featureText}>
                    <Text style={styles.featureTitle}>{feature.title}</Text>
                    <Text style={styles.featureDescription}>
                      {feature.description}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Pricing Badge */}
            <View style={styles.pricingBadge}>
              <Text style={styles.pricingText}>£12.99/month or £129.99/year</Text>
              <Text style={styles.pricingSubtext}>7-day free trial included</Text>
            </View>

            {/* CTA Buttons */}
            <GradientButton
              onPress={handleUpgrade}
              title="Start Free Trial"
              style={styles.upgradeButton}
            />

            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Maybe Later</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresContainer: {
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  featureIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${COLORS.primary}10`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  pricingBadge: {
    backgroundColor: `${COLORS.primary}08`,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  pricingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
    textAlign: 'center',
  },
  pricingSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  upgradeButton: {
    borderRadius: 12,
    marginBottom: 12,
  },
  closeButton: {
    padding: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
});