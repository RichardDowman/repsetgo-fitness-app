import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { IconButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NavigationProp } from '@react-navigation/native';
import { COLORS } from '../../constants/colors';

interface Props {
  navigation: NavigationProp<any>;
}

export default function TermsScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Blue header with back button */}
      <View style={styles.blueHeader}>
        <View style={styles.headerTitleRow}>
          <IconButton
            icon="arrow-left"
            size={20}
            iconColor="white"
            onPress={() => navigation.goBack()}
            style={styles.backButtonBlue}
          />
          <Text style={styles.headerTitleBlue}>Terms & Conditions</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.lastUpdated}>Last updated: January 2026</Text>

          <Text style={styles.paragraph}>
            Please read these Terms and Conditions carefully before using RepSetGo.
          </Text>

          <Text style={styles.sectionTitle}>Acceptance of Terms</Text>
          <Text style={styles.paragraph}>
            By accessing and using RepSetGo, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our service.
          </Text>

          <Text style={styles.sectionTitle}>Use of Service</Text>
          <Text style={styles.paragraph}>
            RepSetGo is a fitness tracking and planning application. You must:
          </Text>
          <Text style={styles.bulletPoint}>• Be at least 13 years of age</Text>
          <Text style={styles.bulletPoint}>• Provide accurate and complete information</Text>
          <Text style={styles.bulletPoint}>• Maintain the security of your account</Text>
          <Text style={styles.bulletPoint}>• Use the service lawfully and respectfully</Text>

          <Text style={styles.sectionTitle}>Subscription & Billing</Text>
          <Text style={styles.paragraph}>
            RepSetGo offers both free and premium subscriptions:
          </Text>
          <Text style={styles.bulletPoint}>• 7-day free trial for new premium users</Text>
          <Text style={styles.bulletPoint}>• Monthly subscription: £12.99/month</Text>
          <Text style={styles.bulletPoint}>• Annual subscription: £129.99/year (17% discount)</Text>
          <Text style={styles.bulletPoint}>• Subscriptions auto-renew unless cancelled</Text>
          <Text style={styles.bulletPoint}>• Cancel anytime through account settings</Text>
          <Text style={styles.bulletPoint}>• Refunds subject to App Store/Google Play policies</Text>

          <Text style={styles.sectionTitle}>Health Disclaimer</Text>
          <Text style={styles.paragraph}>
            RepSetGo provides fitness and nutrition information for educational purposes only. This is not medical advice. Always consult with a healthcare professional before starting any new fitness or nutrition program.
          </Text>

          <Text style={styles.sectionTitle}>AI-Generated Content</Text>
          <Text style={styles.paragraph}>
            Our AI-powered features provide personalized recommendations. While we strive for accuracy, AI-generated content may contain errors. Use your judgment and consult professionals when needed.
          </Text>

          <Text style={styles.sectionTitle}>Intellectual Property</Text>
          <Text style={styles.paragraph}>
            All content, features, and functionality of RepSetGo are owned by us and protected by intellectual property laws. You may not copy, reproduce, or distribute our content without permission.
          </Text>

          <Text style={styles.sectionTitle}>Limitation of Liability</Text>
          <Text style={styles.paragraph}>
            RepSetGo is provided "as is" without warranties. We are not liable for any injuries, damages, or losses resulting from your use of the service.
          </Text>

          <Text style={styles.sectionTitle}>Changes to Terms</Text>
          <Text style={styles.paragraph}>
            We may modify these terms at any time. Continued use of RepSetGo after changes constitutes acceptance of the new terms.
          </Text>

          <Text style={styles.sectionTitle}>Contact Us</Text>
          <Text style={styles.paragraph}>
            If you have any questions about these Terms, please contact us at:
          </Text>
          <Text style={styles.contactText}>legal@repsetgo.com</Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              By using RepSetGo, you agree to these Terms & Conditions.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  blueHeader: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButtonBlue: {
    margin: 0,
    marginRight: 4,
  },
  headerTitleBlue: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  lastUpdated: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 24,
    marginBottom: 12,
  },
  paragraph: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 24,
    marginLeft: 8,
    marginBottom: 8,
  },
  contactText: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 8,
  },
  footer: {
    marginTop: 32,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
