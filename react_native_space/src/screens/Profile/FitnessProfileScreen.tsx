import React, { useState, useCallback, useRef } from 'react';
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
  IconButton,
} from 'react-native-paper';
import { GradientButton } from '../../components/common/GradientButton';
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

export default function FitnessProfileScreen() {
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
  
  // Error tracking and refs for validation
  const [fieldErrors, setFieldErrors] = useState({
    name: false,
    skillLevel: false,
    gender: false,
    goals: false,
  });
  const scrollViewRef = useRef<ScrollView>(null);
  const nameRef = useRef<View>(null);
  const skillLevelRef = useRef<View>(null);
  const genderRef = useRef<View>(null);
  const goalsRef = useRef<View>(null);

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
    // Reset errors
    const errors = {
      name: false,
      skillLevel: false,
      gender: false,
      goals: false,
    };
    
    const missingFields: string[] = [];
    let firstErrorRef: React.RefObject<View> | null = null;
    
    // Validate each field
    if (!name.trim()) {
      errors.name = true;
      missingFields.push('Name');
      if (!firstErrorRef) firstErrorRef = nameRef;
    }
    
    if (!skillLevel) {
      errors.skillLevel = true;
      missingFields.push('Skill Level');
      if (!firstErrorRef) firstErrorRef = skillLevelRef;
    }
    
    if (!gender) {
      errors.gender = true;
      missingFields.push('Gender');
      if (!firstErrorRef) firstErrorRef = genderRef;
    }
    
    if (goals.length === 0) {
      errors.goals = true;
      missingFields.push('Training Goals (at least one)');
      if (!firstErrorRef) firstErrorRef = goalsRef;
    }
    
    // Update error states
    setFieldErrors(errors);
    
    // If there are errors, show alert and scroll to first error
    if (missingFields.length > 0) {
      const errorMessage = `Please complete the following required fields:\n\n${missingFields.map(f => `• ${f}`).join('\n')}`;
      
      if (Platform.OS === 'web') {
        window.alert(errorMessage);
      } else {
        Alert.alert('Required Fields Missing', errorMessage);
      }
      
      // Scroll to first error field
      if (firstErrorRef?.current) {
        firstErrorRef.current.measureLayout(
          scrollViewRef.current as any,
          (x, y) => {
            scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
          },
          () => {
            // Fallback if measureLayout fails
            console.log('Could not measure layout for scroll');
          }
        );
      }
      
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
      
      // Clear errors on successful save
      setFieldErrors({
        name: false,
        skillLevel: false,
        gender: false,
        goals: false,
      });
      
      // Mark onboarding as complete in auth context
      markOnboardingComplete();
      
      if (Platform.OS === 'web') {
        window.alert('Profile updated successfully!');
      } else {
        Alert.alert('Success', 'Profile updated successfully!');
      }
      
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
      if (Platform.OS === 'web') {
        window.alert('Failed to update profile. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to update profile. Please try again.');
      }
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
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Blue header with back button */}
      <View style={styles.blueHeader}>
        <View style={styles.headerTitleRow}>
          <IconButton
            icon="arrow-left"
            size={20}
            iconColor="white"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          />
          <Text style={styles.headerTitle}>My Fitness Profile</Text>
        </View>
        {isProfileComplete && (
          <IconButton
            icon={isEditing ? 'close' : 'pencil'}
            size={20}
            iconColor="white"
            onPress={() => setIsEditing(!isEditing)}
            style={styles.editButton}
          />
        )}
      </View>

      <ScrollView ref={scrollViewRef} contentContainerStyle={styles.scrollContent}>

        {/* Onboarding Banner - Only show for first-time users */}
        {isFirstTimeUser && !isProfileComplete && (
          <View style={styles.onboardingBanner}>
            <Icon source="information" size={20} color={COLORS.primary} />
            <Text style={styles.onboardingText}>
              Just a few more steps to personalise your experience
            </Text>
          </View>
        )}

        <Card style={styles.card}>
          <Card.Content>
            <View ref={nameRef} collapsable={false}>
              <Text style={[styles.label, fieldErrors.name && styles.errorLabel]}>
                Name {fieldErrors.name && <Text style={styles.errorText}>(Required)</Text>}
              </Text>
              <TextInput
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (fieldErrors.name && text.trim()) {
                    setFieldErrors(prev => ({ ...prev, name: false }));
                  }
                }}
                mode="outlined"
                disabled={!isEditing}
                style={styles.input}
                error={fieldErrors.name}
                outlineColor={fieldErrors.name ? COLORS.error : undefined}
              />
            </View>

            <View ref={skillLevelRef} collapsable={false}>
              <Text style={[styles.label, fieldErrors.skillLevel && styles.errorLabel]}>
                Skill Level * {fieldErrors.skillLevel && <Text style={styles.errorText}>(Required)</Text>}
              </Text>
              <View style={[fieldErrors.skillLevel && styles.errorBox]}>
                <RadioButton.Group
                  onValueChange={(value) => {
                    setSkillLevel(value);
                    if (fieldErrors.skillLevel) {
                      setFieldErrors(prev => ({ ...prev, skillLevel: false }));
                    }
                  }}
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
              </View>
            </View>

            <Divider style={styles.divider} />

            <View ref={genderRef} collapsable={false}>
              <Text style={[styles.label, fieldErrors.gender && styles.errorLabel]}>
                Gender * {fieldErrors.gender && <Text style={styles.errorText}>(Required)</Text>}
              </Text>
              <View style={[fieldErrors.gender && styles.errorBox]}>
                <RadioButton.Group
                  onValueChange={(value) => {
                    setGender(value);
                    if (fieldErrors.gender) {
                      setFieldErrors(prev => ({ ...prev, gender: false }));
                    }
                  }}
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
              </View>
            </View>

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

            <View ref={goalsRef} collapsable={false}>
              <Text style={[styles.label, fieldErrors.goals && styles.errorLabel]}>
                Training Goals * (select at least one) {fieldErrors.goals && <Text style={styles.errorText}>(Required)</Text>}
              </Text>
              <View style={[styles.chipContainer, fieldErrors.goals && styles.errorBox]}>
                {GOAL_OPTIONS.map(goal => (
                  <Chip
                    key={goal}
                    selected={goals.includes(goal)}
                    onPress={() => {
                      if (isEditing) {
                        toggleGoal(goal);
                        // Clear error when a goal is selected
                        if (fieldErrors.goals && !goals.includes(goal)) {
                          setFieldErrors(prev => ({ ...prev, goals: false }));
                        }
                      }
                    }}
                    style={[styles.chip, goals.includes(goal) && styles.chipSelected]}
                    disabled={!isEditing}
                    textStyle={goals.includes(goal) ? { color: COLORS.white } : { color: COLORS.text }}
                    selectedColor={COLORS.white}
                    showSelectedCheck={true}
                  >
                    {formatTag(goal)}
                  </Chip>
                ))}
              </View>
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
                  textStyle={tags.includes(tag) ? { color: COLORS.white } : { color: COLORS.text }}
                  selectedColor={COLORS.white}
                  showSelectedCheck={true}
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
          <GradientButton
            onPress={handleSaveProfile}
            title="Save Profile"
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
          />
        )}

        <GradientButton
          onPress={handleLogout}
          title="Logout"
          gradientColors={['#F44336', '#ED1C24', '#C62828']}
          style={styles.logoutButton}
        />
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
  backButton: {
    margin: 0,
    marginRight: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
    flex: 1,
  },
  editButton: {
    margin: 0,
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
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  saveButton: {
    marginBottom: 12,
  },
  logoutButton: {
    marginBottom: 32,
  },
  errorLabel: {
    color: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    fontStyle: 'italic',
  },
  errorBox: {
    borderWidth: 2,
    borderColor: COLORS.error,
    borderRadius: 8,
    padding: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
});