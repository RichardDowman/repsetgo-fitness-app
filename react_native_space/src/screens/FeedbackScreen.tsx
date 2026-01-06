import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import {
  Text,
  TextInput,
  ActivityIndicator,
  IconButton,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { GradientButton } from '../components/common/GradientButton';
import { COLORS } from '../constants/colors';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const FEEDBACK_TYPES = [
  { label: 'Select feedback type...', value: '' },
  { label: 'General Feedback', value: 'general' },
  { label: 'Development Idea', value: 'idea' },
  { label: 'App Problem / Bug / Technical Issue', value: 'bug' },
  { label: 'Account / Membership Issue', value: 'account' },
  { label: 'Other', value: 'other' },
];

export const FeedbackScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [feedbackType, setFeedbackType] = useState('');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setName(profile.name || '');
      setEmail(user?.email || profile.email || '');
    } catch (error) {
      console.error('Failed to load user info:', error);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!feedbackType) {
      Alert.alert('Required', 'Please select a feedback type');
      return;
    }
    if (rating === 0) {
      Alert.alert('Required', 'Please rate your experience');
      return;
    }
    if (!message.trim()) {
      Alert.alert('Required', 'Please enter your feedback');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name,
        email,
        feedbackType,
        rating,
        message: message.trim(),
      };

      await apiService.submitFeedback(payload);

      Alert.alert(
        'Thank You!',
        'Your feedback has been submitted successfully. We appreciate your input!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

      // Reset form
      setFeedbackType('');
      setRating(0);
      setMessage('');
    } catch (error: any) {
      console.error('Failed to submit feedback:', error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 'Failed to submit feedback. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderStars = () => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => setRating(star)}
            style={styles.starButton}
          >
            <Icon
              name={star <= rating ? 'star' : 'star-outline'}
              size={40}
              color={star <= rating ? '#FFB300' : COLORS.textSecondary}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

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
          <Text style={styles.headerTitleBlue}>Feedback</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>
          We value your feedback! Help us improve RepSetGo.
        </Text>

        {/* Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
            outlineColor={COLORS.border}
            activeOutlineColor={COLORS.primary}
          />
        </View>

        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            outlineColor={COLORS.border}
            activeOutlineColor={COLORS.primary}
          />
        </View>

        {/* Feedback Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Feedback Type *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={feedbackType}
              onValueChange={setFeedbackType}
              style={styles.picker}
            >
              {FEEDBACK_TYPES.map((type) => (
                <Picker.Item
                  key={type.value}
                  label={type.label}
                  value={type.value}
                />
              ))}
            </Picker>
          </View>
        </View>

        {/* Rating */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Overall Experience *</Text>
          <Text style={styles.helperText}>Rate your experience with the app</Text>
          {renderStars()}
          {rating > 0 && (
            <Text style={styles.ratingText}>
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Fair'}
              {rating === 3 && 'Good'}
              {rating === 4 && 'Very Good'}
              {rating === 5 && 'Excellent'}
            </Text>
          )}
        </View>

        {/* Message */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Your Feedback *</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            mode="outlined"
            multiline
            numberOfLines={6}
            placeholder="Tell us what you think..."
            style={[styles.input, styles.textArea]}
            outlineColor={COLORS.border}
            activeOutlineColor={COLORS.primary}
          />
        </View>

        <GradientButton
          onPress={handleSubmit}
          title="Submit Feedback"
          loading={loading}
          disabled={loading}
          style={styles.submitButton}
        />

        <Text style={styles.privacyNote}>
          Your feedback is confidential and will only be used to improve the app.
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
    padding: 16,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 24,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.white,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  picker: {
    height: Platform.OS === 'ios' ? 120 : 50,
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },
  starButton: {
    padding: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 8,
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 16,
  },
  privacyNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    paddingBottom: 32,
  },
});
