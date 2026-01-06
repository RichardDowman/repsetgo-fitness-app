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

export default function PrivacyScreen({ navigation }: Props) {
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
          <Text style={styles.headerTitleBlue}>Privacy Policy</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.lastUpdated}>Last updated: January 2026</Text>

          <Text style={styles.paragraph}>
            At RepSetGo, we take your privacy seriously. This Privacy Policy explains how we collect, use, and protect your personal information.
          </Text>

          <Text style={styles.sectionTitle}>Information We Collect</Text>
          <Text style={styles.paragraph}>
            We collect information you provide directly to us, including:
          </Text>
          <Text style={styles.bulletPoint}>• Account information (name, email, password)</Text>
          <Text style={styles.bulletPoint}>• Fitness profile data (goals, skill level, preferences)</Text>
          <Text style={styles.bulletPoint}>• Workout and nutrition data you log</Text>
          <Text style={styles.bulletPoint}>• Usage data and analytics</Text>

          <Text style={styles.sectionTitle}>How We Use Your Information</Text>
          <Text style={styles.paragraph}>
            We use the information we collect to:
          </Text>
          <Text style={styles.bulletPoint}>• Provide and improve our services</Text>
          <Text style={styles.bulletPoint}>• Personalize your experience</Text>
          <Text style={styles.bulletPoint}>• Generate AI-powered recommendations</Text>
          <Text style={styles.bulletPoint}>• Communicate with you about your account</Text>
          <Text style={styles.bulletPoint}>• Process subscription payments</Text>

          <Text style={styles.sectionTitle}>Data Security</Text>
          <Text style={styles.paragraph}>
            We implement appropriate technical and organizational security measures to protect your personal data against unauthorized or unlawful processing, accidental loss, destruction, or damage.
          </Text>

          <Text style={styles.sectionTitle}>Data Sharing</Text>
          <Text style={styles.paragraph}>
            We do not sell your personal information. We may share your data with:
          </Text>
          <Text style={styles.bulletPoint}>• Service providers who help us operate our service</Text>
          <Text style={styles.bulletPoint}>• Analytics providers to improve our service</Text>
          <Text style={styles.bulletPoint}>• Legal authorities when required by law</Text>

          <Text style={styles.sectionTitle}>Your Rights</Text>
          <Text style={styles.paragraph}>
            You have the right to:
          </Text>
          <Text style={styles.bulletPoint}>• Access your personal data</Text>
          <Text style={styles.bulletPoint}>• Correct inaccurate data</Text>
          <Text style={styles.bulletPoint}>• Request deletion of your data</Text>
          <Text style={styles.bulletPoint}>• Object to data processing</Text>
          <Text style={styles.bulletPoint}>• Data portability</Text>

          <Text style={styles.sectionTitle}>Contact Us</Text>
          <Text style={styles.paragraph}>
            If you have any questions about this Privacy Policy, please contact us at:
          </Text>
          <Text style={styles.contactText}>privacy@repsetgo.com</Text>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              By using RepSetGo, you agree to this Privacy Policy.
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
