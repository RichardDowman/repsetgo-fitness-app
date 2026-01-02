import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { Text, Button, Chip, ActivityIndicator, RadioButton } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import { COLORS } from '../../constants/colors';
import type { RootStackParamList } from '../../navigation/types';

type OnboardingNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<OnboardingNavigationProp>();
  const { refreshUser, markOnboardingComplete } = useAuth();
  const [step, setStep] = useState(1);
  const [skillLevel, setSkillLevel] = useState<string>('');
  const [gender, setGender] = useState<string>('');
  const [goals, setGoals] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [weightUnit, setWeightUnit] = useState<string>('kg');
  const [distanceUnit, setDistanceUnit] = useState<string>('km');
  const [weeklyWorkoutGoal, setWeeklyWorkoutGoal] = useState<number>(3);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasCompleted, setHasCompleted] = useState(false);

  // Load existing profile data
  React.useEffect(() => {
    if (!hasCompleted) {
      loadProfile();
    }
  }, [hasCompleted]);

  const loadProfile = async () => {
    try {
      console.log('OnboardingScreen: Loading existing profile...');
      const profile = await apiService.getUserProfile();
      console.log('OnboardingScreen: Loaded profile:', profile);
      
      if (profile.skillLevel) setSkillLevel(profile.skillLevel);
      if (profile.gender) setGender(profile.gender);
      if (profile.goals && Array.isArray(profile.goals)) setGoals(profile.goals);
      if (profile.tags && Array.isArray(profile.tags)) setTags(profile.tags);
      if (profile.weightUnit) setWeightUnit(profile.weightUnit);
      if (profile.distanceUnit) setDistanceUnit(profile.distanceUnit);
      if (profile.weeklyWorkoutGoal) setWeeklyWorkoutGoal(profile.weeklyWorkoutGoal);
    } catch (error) {
      console.error('OnboardingScreen: Error loading profile:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const skillLevels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
  ];

  const genders = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
    { value: 'prefer_not_to_say', label: 'Prefer not to say' },
  ];

  const goalOptions = [
    { value: 'weight_loss', label: 'Weight Loss' },
    { value: 'muscle_gain', label: 'Muscle Gain' },
    { value: 'strength', label: 'Strength' },
    { value: 'endurance', label: 'Endurance' },
    { value: 'sport_specific', label: 'Sport-Specific' },
    { value: 'rehabilitation', label: 'Rehabilitation' },
  ];

  const accessibilityOptions = [
    { value: 'wheelchair', label: 'Wheelchair User' },
    { value: 'injury_recovery', label: 'Injury Recovery' },
    { value: 'pregnancy', label: 'Pregnancy' },
    { value: 'senior', label: 'Senior (60+)' },
    { value: 'chronic_condition', label: 'Chronic Condition' },
  ];

  const toggleGoal = (value: string) => {
    if (goals.includes(value)) {
      setGoals(goals.filter((g) => g !== value));
    } else {
      setGoals([...goals, value]);
    }
  };

  const toggleTag = (value: string) => {
    if (tags.includes(value)) {
      setTags(tags.filter((t) => t !== value));
    } else {
      setTags([...tags, value]);
    }
  };

  const handleComplete = async () => {
    if (!skillLevel) {
      if (Platform.OS === 'web') {
        window.alert('Please select your skill level');
      } else {
        Alert.alert('Required', 'Please select your skill level');
      }
      return;
    }

    if (!gender) {
      if (Platform.OS === 'web') {
        window.alert('Please select your gender');
      } else {
        Alert.alert('Required', 'Please select your gender');
      }
      return;
    }

    if (goals.length === 0) {
      if (Platform.OS === 'web') {
        window.alert('Please select at least one goal');
      } else {
        Alert.alert('Required', 'Please select at least one goal');
      }
      return;
    }

    setLoading(true);
    try {
      const profileData = {
        skill_level: skillLevel,
        gender,
        goals,
        tags,
        weight_unit: weightUnit,
        distance_unit: distanceUnit,
        weekly_workout_goal: weeklyWorkoutGoal,
        onboarding_completed: true,
      };
      
      console.log('OnboardingScreen: Saving profile data:', profileData);
      const response = await apiService.updateUserProfile(profileData);
      console.log('OnboardingScreen: Profile save response:', response);

      await refreshUser();
      console.log('OnboardingScreen: User refreshed successfully');
      
      // Mark as completed to prevent reload
      setHasCompleted(true);
      
      console.log('OnboardingScreen: Profile completed, showing success message and navigating');
      
      // Show success alert with navigation
      if (Platform.OS === 'web') {
        // Navigate immediately, then show alert
        setTimeout(() => {
          console.log('OnboardingScreen: Calling navigation.replace(App)');
          navigation.replace('App' as any);
          
          // Show success message after navigation
          setTimeout(() => {
            window.alert('🎉 Profile completed successfully! Welcome to RepSetGo!');
            // Mark onboarding complete AFTER user sees welcome message
            setTimeout(() => {
              markOnboardingComplete();
            }, 100);
          }, 500);
        }, 100);
      } else {
        // On mobile, navigate immediately
        navigation.replace('App' as any);
        Alert.alert('Success', 'Profile completed successfully! Welcome to RepSetGo!');
        // Mark onboarding complete after a delay
        setTimeout(() => {
          markOnboardingComplete();
        }, 2000);
      }
      
      console.log('OnboardingScreen: Navigation triggered');
    } catch (error) {
      console.error('OnboardingScreen: Error updating profile:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to update profile. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to update profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={{ marginTop: 16, color: COLORS.textLight }}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Welcome to RepSetGo!</Text>
        <Text style={styles.subtitle}>
          Just a few more steps to personalize your experience
        </Text>

        {/* Step 1: Skill Level */}
        {step >= 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Step 1: What's your fitness level?
            </Text>
            <View style={styles.chipContainer}>
              {skillLevels.map((level) => (
                <Chip
                  key={level.value}
                  selected={skillLevel === level.value}
                  onPress={() => setSkillLevel(level.value)}
                  style={[
                    styles.chip,
                    skillLevel === level.value && styles.chipSelected,
                  ]}
                  textStyle={{
                    color: skillLevel === level.value ? COLORS.text : COLORS.primary,
                  }}
                >
                  {level.label}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {/* Step 2: Gender */}
        {step >= 1 && skillLevel && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Step 2: Gender</Text>
            <View style={styles.chipContainer}>
              {genders.map((g) => (
                <Chip
                  key={g.value}
                  selected={gender === g.value}
                  onPress={() => setGender(g.value)}
                  style={[
                    styles.chip,
                    gender === g.value && styles.chipSelected,
                  ]}
                  textStyle={{
                    color: gender === g.value ? COLORS.text : COLORS.primary,
                  }}
                >
                  {g.label}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {/* Step 3: Goals */}
        {step >= 1 && gender && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Step 3: What are your goals? (Select all that apply)
            </Text>
            <View style={styles.chipContainer}>
              {goalOptions.map((goal) => (
                <Chip
                  key={goal.value}
                  selected={goals.includes(goal.value)}
                  onPress={() => toggleGoal(goal.value)}
                  style={[
                    styles.chip,
                    goals.includes(goal.value) && styles.chipSelected,
                  ]}
                  textStyle={{
                    color: goals.includes(goal.value) ? COLORS.text : COLORS.primary,
                  }}
                >
                  {goal.label}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {/* Step 4: Accessibility */}
        {step >= 1 && goals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Step 4: Any special considerations? (Optional)
            </Text>
            <View style={styles.chipContainer}>
              {accessibilityOptions.map((option) => (
                <Chip
                  key={option.value}
                  selected={tags.includes(option.value)}
                  onPress={() => toggleTag(option.value)}
                  style={[
                    styles.chip,
                    tags.includes(option.value) && styles.chipSelected,
                  ]}
                  textStyle={{
                    color: tags.includes(option.value) ? COLORS.text : COLORS.primary,
                  }}
                >
                  {option.label}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {/* Step 5: Unit Preferences */}
        {step >= 1 && goals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Step 5: Unit Preferences
            </Text>
            
            {/* Weight Unit */}
            <View style={styles.preferenceGroup}>
              <Text style={styles.preferenceLabel}>Weight Unit</Text>
              <RadioButton.Group onValueChange={setWeightUnit} value={weightUnit}>
                <View style={styles.radioRow}>
                  <View style={styles.radioOption}>
                    <RadioButton.Android value="kg" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Kilograms (kg)</Text>
                  </View>
                  <View style={styles.radioOption}>
                    <RadioButton.Android value="lbs" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Pounds (lbs)</Text>
                  </View>
                </View>
              </RadioButton.Group>
            </View>

            {/* Distance Unit */}
            <View style={styles.preferenceGroup}>
              <Text style={styles.preferenceLabel}>Distance Unit</Text>
              <RadioButton.Group onValueChange={setDistanceUnit} value={distanceUnit}>
                <View style={styles.radioRow}>
                  <View style={styles.radioOption}>
                    <RadioButton.Android value="km" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Kilometers (km/km/h)</Text>
                  </View>
                  <View style={styles.radioOption}>
                    <RadioButton.Android value="miles" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Miles (mi/mph)</Text>
                  </View>
                </View>
              </RadioButton.Group>
            </View>
          </View>
        )}

        {/* Step 6: Weekly Workout Goal */}
        {step >= 1 && goals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Step 6: Weekly Workout Goal
            </Text>
            <Text style={styles.preferenceLabel}>
              How many times per week do you want to work out?
            </Text>
            <View style={styles.chipContainer}>
              {[2, 3, 4, 5, 6, 7].map((num) => (
                <Chip
                  key={num}
                  selected={weeklyWorkoutGoal === num}
                  onPress={() => setWeeklyWorkoutGoal(num)}
                  style={[
                    styles.chip,
                    weeklyWorkoutGoal === num && styles.chipSelected,
                  ]}
                  textStyle={{
                    color: weeklyWorkoutGoal === num ? COLORS.primary : COLORS.text,
                  }}
                >
                  {num} {num === 1 ? 'day' : 'days'}/week
                </Chip>
              ))}
            </View>
            <Text style={{ fontSize: 13, color: COLORS.textLight, marginTop: 12, fontStyle: 'italic' }}>
              This helps us track your consistency and maintain healthy streaks
            </Text>
          </View>
        )}

        {/* Complete Button */}
        {goals.length > 0 && (
          <Button
            mode="contained"
            onPress={handleComplete}
            loading={loading}
            disabled={loading}
            style={styles.completeButton}
            buttonColor={COLORS.accent}
            textColor={COLORS.white}
          >
            Complete Setup
          </Button>
        )}

        <View style={{ height: 40 }} />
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
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 32,
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  chipSelected: {
    // Light blue background with dark text for AAA contrast
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  preferenceGroup: {
    marginBottom: 20,
  },
  preferenceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  radioRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    minWidth: 150,
  },
  radioLabel: {
    fontSize: 15,
    color: COLORS.text,
    marginLeft: 4,
  },
  completeButton: {
    marginTop: 24,
    paddingVertical: 8,
  },
});
