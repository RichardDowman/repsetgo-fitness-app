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
  const { user, logout } = useAuth();
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);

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
      Alert.alert('Success', 'Profile updated successfully!');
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

  const handleShareCookbook = async () => {
    try {
      // Fetch user's favorite recipes
      const recipes = await apiService.getFavoriteRecipes();
      
      if (!recipes || recipes.length === 0) {
        if (Platform.OS === 'web') {
          window.alert('You haven\'t saved any recipes to your cookbook yet!');
        } else {
          Alert.alert('No Recipes', 'You haven\'t saved any recipes to your cookbook yet!');
        }
        return;
      }

      // Create shareable text
      const recipeList = recipes.map((recipe: any, index: number) => 
        `${index + 1}. ${recipe.name} (${recipe.difficulty || 'medium'} difficulty)`
      ).join('\\n');
      
      const shareText = `🍳 My RepSetGo Cookbook 🍳\\n\\nCheck out my ${recipes.length} favorite recipes:\\n\\n${recipeList}\\n\\nJoin me on RepSetGo for more fitness and nutrition tracking!`;

      if (Platform.OS === 'web') {
        // Web sharing
        if (navigator.share) {
          await navigator.share({
            title: 'My RepSetGo Cookbook',
            text: shareText,
          });
        } else {
          // Fallback: copy to clipboard
          await navigator.clipboard.writeText(shareText);
          window.alert('Cookbook list copied to clipboard!');
        }
      } else {
        // Mobile sharing
        const { default: Share } = await import('react-native').then(m => ({ default: m.Share }));
        await Share.share({
          title: 'My RepSetGo Cookbook',
          message: shareText,
        });
      }
    } catch (error) {
      console.error('Error sharing cookbook:', error);
      if (Platform.OS === 'web') {
        window.alert('Failed to share cookbook. Please try again.');
      } else {
        Alert.alert('Error', 'Failed to share cookbook. Please try again.');
      }
    }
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

            <Text style={styles.label}>Email</Text>
            <TextInput
              value={user?.email || ''}
              mode="outlined"
              disabled
              style={styles.input}
            />

            {isEditing ? (
              <>
                <Divider style={styles.divider} />

                <Text style={styles.sectionTitle}>Fitness Profile</Text>

                <Text style={styles.label}>Skill Level *</Text>
                <RadioButton.Group
                  onValueChange={setSkillLevel}
                  value={skillLevel}
                >
                  {SKILL_LEVELS.map(level => (
                    <View key={level} style={styles.radioRow}>
                      <RadioButton.Android value={level} color={COLORS.primary} />
                      <Text style={styles.radioLabel}>
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </Text>
                    </View>
                  ))}
                </RadioButton.Group>

                <Text style={styles.label}>Gender *</Text>
                <RadioButton.Group onValueChange={setGender} value={gender}>
                  {GENDERS.map(g => (
                    <View key={g} style={styles.radioRow}>
                      <RadioButton.Android value={g} color={COLORS.primary} />
                      <Text style={styles.radioLabel}>
                        {g.charAt(0).toUpperCase() + g.slice(1)}
                      </Text>
                    </View>
                  ))}
                </RadioButton.Group>

                <Text style={styles.label}>Primary Sport (Optional)</Text>
                <TextInput
                  value={sport}
                  onChangeText={setSport}
                  mode="outlined"
                  placeholder="e.g., Powerlifting, Running"
                  style={styles.input}
                />

                <Text style={styles.label}>Training Goals *</Text>
                <View style={styles.chipContainer}>
                  {GOAL_OPTIONS.map(goal => (
                    <Chip
                      key={goal}
                      selected={goals.includes(goal)}
                      onPress={() => toggleGoal(goal)}
                      style={styles.chip}
                      selectedColor={COLORS.primary}
                    >
                      {formatTag(goal)}
                    </Chip>
                  ))}
                </View>

                <Text style={styles.label}>Training Style</Text>
                <View style={styles.chipContainer}>
                  {TAG_OPTIONS.map(tag => (
                    <Chip
                      key={tag}
                      selected={tags.includes(tag)}
                      onPress={() => toggleTag(tag)}
                      style={styles.chip}
                      selectedColor={COLORS.primary}
                    >
                      {formatTag(tag)}
                    </Chip>
                  ))}
                </View>

                <Divider style={styles.divider} />

                <Text style={styles.sectionTitle}>Unit Preferences</Text>

                <Text style={styles.label}>Weight Unit</Text>
                <RadioButton.Group onValueChange={setWeightUnit} value={weightUnit}>
                  <View style={styles.radioRow}>
                    <RadioButton.Android value="kg" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Kilograms (kg)</Text>
                  </View>
                  <View style={styles.radioRow}>
                    <RadioButton.Android value="lbs" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Pounds (lbs)</Text>
                  </View>
                </RadioButton.Group>

                <Text style={styles.label}>Distance Unit</Text>
                <RadioButton.Group onValueChange={setDistanceUnit} value={distanceUnit}>
                  <View style={styles.radioRow}>
                    <RadioButton.Android value="km" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Kilometers (km)</Text>
                  </View>
                  <View style={styles.radioRow}>
                    <RadioButton.Android value="miles" color={COLORS.primary} />
                    <Text style={styles.radioLabel}>Miles (mi)</Text>
                  </View>
                </RadioButton.Group>
              </>
            ) : (
              <>
                <Divider style={styles.divider} />
                <Text style={styles.sectionTitle}>Fitness Profile</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Skill Level:</Text>
                  <Text style={styles.infoValue}>
                    {skillLevel ? skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1) : 'Not set'}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Gender:</Text>
                  <Text style={styles.infoValue}>
                    {gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : 'Not set'}
                  </Text>
                </View>
                {sport ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Sport:</Text>
                    <Text style={styles.infoValue}>{sport}</Text>
                  </View>
                ) : null}
                {goals.length > 0 ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Goals:</Text>
                    <Text style={styles.infoValue}>
                      {goals.map(g => formatTag(g)).join(', ')}
                    </Text>
                  </View>
                ) : null}
                {tags.length > 0 ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Styles:</Text>
                    <Text style={styles.infoValue}>{tags.map(t => formatTag(t)).join(', ')}</Text>
                  </View>
                ) : null}
                
                <Divider style={styles.divider} />
                <Text style={styles.sectionTitle}>Unit Preferences</Text>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Weight:</Text>
                  <Text style={styles.infoValue}>{weightUnit === 'kg' ? 'Kilograms (kg)' : 'Pounds (lbs)'}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Distance:</Text>
                  <Text style={styles.infoValue}>{distanceUnit === 'km' ? 'Kilometers (km)' : 'Miles (mi)'}</Text>
                </View>
              </>
            )}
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
            textColor="white"
          >
            Save Profile
          </Button>
        )}

        {/* Cookbook Sharing Section */}
        {!isEditing && (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cookbookHeader}>
                <Icon source="book-open-variant" size={24} color={COLORS.primary} />
                <Text style={styles.sectionTitle}>My Cookbook</Text>
              </View>
              <Text style={styles.cookbookDescription}>
                Share your favorite recipes with friends and family
              </Text>
              <View style={styles.cookbookActions}>
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('FavoriteRecipes')}
                  style={styles.cookbookButton}
                  icon="book-open"
                  buttonColor={COLORS.primary}
                >
                  View Cookbook
                </Button>
                <Button
                  mode="outlined"
                  onPress={handleShareCookbook}
                  style={styles.cookbookButton}
                  icon="share-variant"
                  textColor={COLORS.primary}
                >
                  Share Cookbook
                </Button>
              </View>
            </Card.Content>
          </Card>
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
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.primary,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'white',
  },
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 12,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  radioLabel: {
    fontSize: 15,
    color: COLORS.text,
    marginLeft: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  chip: {
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  saveButton: {
    marginVertical: 16,
  },
  logoutButton: {
    marginBottom: 32,
    borderColor: COLORS.error,
  },
  cookbookHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cookbookDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 16,
  },
  cookbookActions: {
    gap: 12,
  },
  cookbookButton: {
    marginBottom: 8,
  },
});
