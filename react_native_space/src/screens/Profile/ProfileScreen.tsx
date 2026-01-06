import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NavigationProp } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { COLORS } from '../../constants/colors';
import { ProfilePictureUpload } from '../../components/common/ProfilePictureUpload';
import { apiService } from '../../services/api';

interface Props {
  navigation: NavigationProp<any>;
}

export default function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const { isPremium, isTrial } = useSubscription();
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadProfilePicture();
    }, [])
  );

  const loadProfilePicture = async () => {
    try {
      const profile = await apiService.getUserProfile();
      setProfilePictureUrl(profile.profile_picture_url || null);
    } catch (error) {
      console.error('Error loading profile picture:', error);
    }
  };

  const handleImageUpdated = (imageUrl: string) => {
    setProfilePictureUrl(imageUrl || null);
  };

  const menuItems = [
    {
      icon: 'account-circle',
      title: 'My Account',
      subtitle: 'Subscription, password & account settings',
      onPress: () => navigation.navigate('ManageAccount'),
      color: COLORS.primary,
    },
    {
      icon: 'dumbbell',
      title: 'Fitness Profile',
      subtitle: 'Goals, experience level & preferences',
      onPress: () => navigation.navigate('FitnessProfile'),
      color: '#FF9800',
    },
    {
      icon: 'comment-text',
      title: 'Feedback',
      subtitle: 'Share your thoughts & suggestions',
      onPress: () => navigation.navigate('Feedback'),
      color: '#4CAF50',
    },
    {
      icon: 'shield-lock',
      title: 'Privacy Policy',
      subtitle: 'How we protect your data',
      onPress: () => navigation.navigate('Privacy'),
      color: '#9C27B0',
    },
    {
      icon: 'file-document',
      title: 'Terms & Conditions',
      subtitle: 'Our terms of service',
      onPress: () => navigation.navigate('Terms'),
      color: '#607D8B',
    },
  ];

  const handleFeedback = () => {
    const email = 'support@repsetgo.com';
    const subject = 'RepSetGo App Feedback';
    const body = `\n\n---\nUser: ${user?.email}\nVersion: 1.0.0`;
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    Linking.openURL(url).catch((err) => {
      console.error('Error opening email:', err);
      if (Platform.OS === 'web') {
        window.alert('Please email us at support@repsetgo.com');
      }
    });
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Are you sure you want to logout?');
      if (confirmed) {
        logout();
      }
    } else {
      logout();
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView}>
        {/* User Info Card */}
        <View style={styles.userCard}>
          <ProfilePictureUpload
            currentImageUrl={profilePictureUrl}
            onImageUpdated={handleImageUpdated}
            size={100}
          />
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          {(isPremium || isTrial) && (
            <View style={styles.premiumBadge}>
              <Icon name="crown" size={16} color="#FFD700" />
              <Text style={styles.premiumText}>
                {isTrial ? 'Trial Member' : 'Premium Member'}
              </Text>
            </View>
          )}
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.menuItem,
                index === menuItems.length - 1 && styles.menuItemLast,
              ]}
              onPress={item.onPress}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
                <Icon name={item.icon} size={24} color={item.color} />
              </View>
              <View style={styles.menuTextContainer}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
              </View>
              <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Icon name="logout" size={20} color="#F44336" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        {/* Version Info */}
        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  userCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 24,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
    marginTop: 16,
  },
  userEmail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 8,
  },
  premiumText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F57C00',
    marginLeft: 4,
  },
  menuContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: '#F44336',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F44336',
    marginLeft: 8,
  },
  version: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
});
