import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  TextInput,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/types';

type ProfileScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProfileScreen: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    setLoading(true);
    try {
      await updateUser(name);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    console.log('ProfileScreen: Logout button clicked');
    
    // Web uses window.confirm, mobile uses Alert.alert
    if (Platform.OS === 'web') {
      console.log('ProfileScreen: Using web confirmation dialog');
      const confirmed = window.confirm('Are you sure you want to logout?');
      console.log('ProfileScreen: User confirmed?', confirmed);
      
      if (confirmed) {
        try {
          console.log('ProfileScreen: User confirmed logout, calling logout()...');
          await logout();
          console.log('ProfileScreen: Logout function completed successfully');
          console.log('ProfileScreen: Navigation should now redirect to login screen');
        } catch (error) {
          console.error('ProfileScreen: Logout error:', error);
          window.alert('Failed to logout. Please try again.');
        }
      } else {
        console.log('ProfileScreen: Logout cancelled by user');
      }
    } else {
      // Mobile uses Alert.alert
      console.log('ProfileScreen: Using mobile Alert dialog');
      Alert.alert('Logout', 'Are you sure you want to logout?', [
        { text: 'Cancel', style: 'cancel', onPress: () => console.log('ProfileScreen: Logout cancelled') },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('ProfileScreen: User confirmed logout, calling logout()...');
              await logout();
              console.log('ProfileScreen: Logout function completed successfully');
              console.log('ProfileScreen: Navigation should now redirect to login screen');
            } catch (error) {
              console.error('ProfileScreen: Logout error:', error);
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
        <Text style={styles.title}>Profile</Text>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.label}>Name</Text>
            {isEditing ? (
              <>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  mode="outlined"
                  style={styles.input}
                  outlineColor={COLORS.border}
                  activeOutlineColor={COLORS.primary}
                />
                <View style={styles.buttonRow}>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      setIsEditing(false);
                      setName(user?.name || '');
                    }}
                    style={styles.button}
                  >
                    Cancel
                  </Button>
                  <Button
                    mode="contained" textColor="white"
                    onPress={handleUpdateProfile}
                    loading={loading}
                    disabled={loading}
                    style={styles.button}
                    buttonColor={COLORS.success} textColor="white"
                  >
                    Save
                  </Button>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.value}>{user?.name}</Text>
                <Button
                  mode="text"
                  onPress={() => setIsEditing(true)}
                  textColor={COLORS.primary}
                >
                  Edit
                </Button>
              </>
            )}

            <Divider style={styles.divider} />

            <Text style={styles.label}>Email</Text>
            <Text style={styles.value}>{user?.email}</Text>

            <Divider style={styles.divider} />

            <Text style={styles.label}>Member Since</Text>
            <Text style={styles.value}>
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString()
                : 'N/A'}
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.infoTitle}>About REPSPT</Text>
            <Text style={styles.infoText}>
              Version 1.0.0
            </Text>
            <Text style={styles.infoText}>
              © 2025 REPSPT. All rights reserved.
            </Text>
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          onPress={() => navigation.navigate('Onboarding')}
          style={styles.onboardingButton}
          textColor={COLORS.primary}
        >
          Complete Your Profile
        </Button>

        <Button
          mode="contained" textColor="white"
          onPress={handleLogout}
          style={styles.logoutButton}
          buttonColor={COLORS.error} textColor="white"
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
    marginBottom: 8,
  },
  value: {
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
  },
  divider: {
    marginVertical: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  onboardingButton: {
    paddingVertical: 8,
    marginBottom: 12,
    borderColor: COLORS.primary,
  },
  logoutButton: {
    paddingVertical: 8,
    marginBottom: 32,
  },
});
