import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  TextInput,
  RadioButton,
  Chip,
  Divider,
  Icon,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';
import { apiService } from '../../services/api';
import { formatTag } from '../../utils/formatters';

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced'];
const GENDERS = ['male', 'female', 'other'];
const GOAL_OPTIONS = ['strength', 'hypertrophy', 'endurance', 'weight_loss', 'general_fitness'];
const TAG_OPTIONS = ['powerlifting', 'bodybuilding', 'crossfit', 'calisthenics', 'running', 'sports'];

export const ProfileScreen: React.FC = () => {
  const { user, logout, isFirstTimeUser, hasSeenPaywall, markOnboardingComplete, markPaywallSeen } = useAuth();
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [wasIncompleteOnLoad, setWasIncompleteOnLoad] = useState(false);

  const [name, setName] = useState('');
  const [skillLevel, setSkillLevel] = useState('');
  const [gender, setGender] = useState('');
  const [sport, setSport] = useState('');
  const [goals, setGoals] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [weightUnit, setWeightUnit] = useState('kg');
  const [distanceUnit, setDistanceUnit] = useState('km');

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  // Intercept navigation for first-time users to show paywall
  React.useEffect(() => {
    if (!isFirstTimeUser || hasSeenPaywall) return;

    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      // Don't block if user is logging out
      if (e.data.action.type === 'POP_TO_TOP') return;

      // Prevent default navigation
      e.preventDefault();

      // Navigate to Paywall instead
      console.log('First-time user leaving Profile - showing Paywall');
      navigation.navigate('Paywall', { source: 'signup' });
    });

    return unsubscribe;
  }, [navigation, isFirstTimeUser, hasSeenPaywall]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profile = await apiService.getUserProfile();
      console.log('Loaded profile:', profile);
      setName(profile.name || user?.name || '');
      setSkillLevel(profile.skill_level || '');
      setGender(profile.gender || '');
      setSport(profile.sport || '');
      setGoals(Array.isArray(profile.goals) ? profile.goals : []);
      
      // Filter out any recipe data from tags (cleanup for old data)
      const cleanTags = Array.isArray(profile.tags) 
        ? profile.tags.filter((tag: string) => !tag.startsWith('recipe:'))
        : [];
      setTags(cleanTags);
      
      // Load unit preferences
      setWeightUnit(profile.weight_unit || 'kg');
      setDistanceUnit(profile.distance_unit || 'km');
      
      // Check if profile is complete
      const complete = !!(profile.skill_level && profile.gender && 
                         Array.isArray(profile.goals) && profile.goals.length > 0);
      setIsProfileComplete(complete);
      
      console.log('Profile complete:', complete);
      
      // Track if profile was incomplete on load (for detecting first-time completion)
      if (!complete) {
        setWasIncompleteOnLoad(true);
      }
      
      // Only auto-enable edit mode if profile is incomplete
      if (!complete) {
        console.log('Profile incomplete, enabling edit mode');
        setIsEditing(true);
      } else {
        console.log('Profile complete, showing summary view');
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      // If profile doesn't exist, enable edit mode
      setIsEditing(true);
      setWasIncompleteOnLoad(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    // Validate required fields
    if (!skillLevel || !gender || goals.length === 0) {
      Alert.alert('Error', 'Please complete all required fields: Skill Level, Gender, and at least one Training Goal');
      return;
    }

    setLoading(true);
    try {
      await apiService.updateUserProfile({
        name,
        skill_level: skillLevel,
        gender,
        sport,
        goals,
        tags,
        weight_unit: weightUnit,
        distance_unit: distanceUnit,
        onboarding_completed: true,
      });
      
      setIsEditing(false);
      setIsProfileComplete(true);
      setWasIncompleteOnLoad(false);
      
      // Mark onboarding as complete in auth context
      markOnboardingComplete();
      
      Alert.alert('Success', 'Profile updated successfully!');
      
      // If first-time user who hasn't seen paywall, show it now
      if (isFirstTimeUser && !hasSeenPaywall) {
        console.log('First-time user completed profile - navigating to Paywall');
        // Small delay to let the success alert show
        setTimeout(() => {
          navigation.navigate('Paywall', { source: 'signup' });
        }, 500);
      }
    } catch (error) {
      console.error('Profile update error:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const toggleGoal = (goal: string) => {
    setGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const toggleTag = (tag: string) => {
    setTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };



  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to logout?');
      if (confirmed) {
        try {
          await logout();
        } catch (error) {
          window.alert('Failed to logout. Please try again.');
        }
      }
    } else {
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>My Fitness Profile</Text>
          {isProfileComplete && (
            <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
              <Icon
                source={isEditing ? 'close' : 'pencil'}
                size={24}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Onboarding Banner - Only show for first-time users */}
        {isFirstTimeUser && !isProfileComplete && (
          <View style={styles.onboardingBanner}>
            <Icon source="information" size={20} color={COLORS.primary} />
            <Text style={styles.onboardingText}>
              Just a few more steps to personalize your experience
            </Text>
          </View>
        )}

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.label}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              mode="outlined"
              disabled={!isEditing}
              style={styles.input}
            />

            <Text style={styles.label}>Skill Level *</Text>
            <RadioButton.Group
              onValueChange={value => setSkillLevel(value)}
              value={skillLevel}
            >
              {SKILL_LEVELS.map(level => (
                <View key={level} style={styles.radioRow}>
                  <RadioButton.Android
                    value={level}
                    color={COLORS.primary}
                    disabled={!isEditing}
                  />
                  <Text style={styles.radioLabel}>{formatTag(level)}</Text>
                </View>
              ))}
            </RadioButton.Group>

            <Divider style={styles.divider} />

            <Text style={styles.label}>Gender *</Text>
            <RadioButton.Group
              onValueChange={value => setGender(value)}
              value={gender}
            >
              {GENDERS.map(g => (
                <View key={g} style={styles.radioRow}>
                  <RadioButton.Android
                    value={g}
                    color={COLORS.primary}
                    disabled={!isEditing}
                  />
                  <Text style={styles.radioLabel}>{formatTag(g)}</Text>
                </View>
              ))}
            </RadioButton.Group>

            <Divider style={styles.divider} />

            <Text style={styles.label}>Primary Sport (optional)</Text>
            <TextInput
              value={sport}
              onChangeText={setSport}
              mode="outlined"
              placeholder="e.g., Powerlifting, CrossFit, Running"
              disabled={!isEditing}
              style={styles.input}
            />

            <Text style={styles.label}>Training Goals * (select at least one)</Text>
            <View style={styles.chipContainer}>
              {GOAL_OPTIONS.map(goal => (
                <Chip
                  key={goal}
                  selected={goals.includes(goal)}
                  onPress={() => isEditing && toggleGoal(goal)}
                  style={[styles.chip, goals.includes(goal) && styles.chipSelected]}
                  disabled={!isEditing}
                  textStyle={goals.includes(goal) && { color: COLORS.white }}
                >
                  {formatTag(goal)}
                </Chip>
              ))}
            </View>

            <Text style={styles.label}>Interests (optional)</Text>
            <View style={styles.chipContainer}>
              {TAG_OPTIONS.map(tag => (
                <Chip
                  key={tag}
                  selected={tags.includes(tag)}
                  onPress={() => isEditing && toggleTag(tag)}
                  style={[styles.chip, tags.includes(tag) && styles.chipSelected]}
                  disabled={!isEditing}
                  textStyle={tags.includes(tag) && { color: COLORS.white }}
                >
                  {formatTag(tag)}
                </Chip>
              ))}
            </View>

            <Divider style={styles.divider} />

            <Text style={styles.label}>Weight Unit</Text>
            <RadioButton.Group
              onValueChange={value => setWeightUnit(value)}
              value={weightUnit}
            >
              <View style={styles.radioRow}>
                <RadioButton.Android
                  value="kg"
                  color={COLORS.primary}
                  disabled={!isEditing}
                />
                <Text style={styles.radioLabel}>Kilograms (kg)</Text>
              </View>
              <View style={styles.radioRow}>
                <RadioButton.Android
                  value="lbs"
                  color={COLORS.primary}
                  disabled={!isEditing}
                />
                <Text style={styles.radioLabel}>Pounds (lbs)</Text>
              </View>
            </RadioButton.Group>

            <Divider style={styles.divider} />

            <Text style={styles.label}>Distance Unit</Text>
            <RadioButton.Group
              onValueChange={value => setDistanceUnit(value)}
              value={distanceUnit}
            >
              <View style={styles.radioRow}>
                <RadioButton.Android
                  value="km"
                  color={COLORS.primary}
                  disabled={!isEditing}
                />
                <Text style={styles.radioLabel}>Kilometers (km/km/h)</Text>
              </View>
              <View style={styles.radioRow}>
                <RadioButton.Android
                  value="miles"
                  color={COLORS.primary}
                  disabled={!isEditing}
                />
                <Text style={styles.radioLabel}>Miles (mi/mph)</Text>
              </View>
            </RadioButton.Group>
          </Card.Content>
        </Card>

        {isEditing && (
          <Button
            mode="contained"
            onPress={handleSaveProfile}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
            buttonColor={COLORS.primary}
          >
            Save Profile
          </Button>
        )}

        <Button
          mode="outlined"
          onPress={handleLogout}
          style={styles.logoutButton}
          textColor={COLORS.error}
        >
          Logout
        </Button>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  onboardingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  onboardingText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  card: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    marginBottom: 8,
    backgroundColor: COLORS.white,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  radioLabel: {
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 8,
  },
  divider: {
    marginVertical: 16,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
  },
  saveButton: {
    marginBottom: 12,
  },
  logoutButton: {
    marginBottom: 32,
    borderColor: COLORS.error,
  },
});