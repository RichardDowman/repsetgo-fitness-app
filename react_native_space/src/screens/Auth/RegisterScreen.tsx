import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { RedGradientButton } from '../../components/common/RedGradientButton';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/colors';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { register } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [secureConfirmEntry, setSecureConfirmEntry] = useState(true);

  const handleRegister = async () => {
    console.log('[RegisterScreen] handleRegister called');
    console.log('[RegisterScreen] Email:', email, 'Name:', name, 'Password length:', password.length);
    
    if (!email || !password || !name) {
      console.log('[RegisterScreen] Validation failed: missing fields');
      if (Platform.OS === 'web') {
        window.alert('Please fill in all fields');
      } else {
        Alert.alert('Error', 'Please fill in all fields');
      }
      return;
    }

    if (password.length < 6) {
      console.log('[RegisterScreen] Validation failed: password too short');
      if (Platform.OS === 'web') {
        window.alert('Password must be at least 6 characters');
      } else {
        Alert.alert('Error', 'Password must be at least 6 characters');
      }
      return;
    }

    if (password !== confirmPassword) {
      console.log('[RegisterScreen] Validation failed: passwords do not match');
      if (Platform.OS === 'web') {
        window.alert('Passwords do not match');
      } else {
        Alert.alert('Error', 'Passwords do not match');
      }
      return;
    }

    try {
      console.log('[RegisterScreen] Starting registration...');
      setLoading(true);
      await register(email, password, name);
      console.log('[RegisterScreen] Registration successful');
      // Navigation handled by AuthContext
    } catch (error: any) {
      console.error('[RegisterScreen] Registration error:', error);
      
      // Extract error message from response
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create account. Please try again.';
      
      // Check for specific error types
      let title = 'Registration Failed';
      let message = errorMessage;
      
      if (errorMessage.toLowerCase().includes('already') || errorMessage.toLowerCase().includes('exists')) {
        title = 'Email Already in Use';
        message = 'An account with this email already exists. Please login instead or use a different email address.';
      } else if (errorMessage.toLowerCase().includes('invalid email')) {
        title = 'Invalid Email';
        message = 'Please enter a valid email address.';
      } else if (errorMessage.toLowerCase().includes('password')) {
        title = 'Invalid Password';
        message = errorMessage;
      }
      
      // Web-compatible alert
      if (Platform.OS === 'web') {
        const goToLogin = title === 'Email Already in Use' && window.confirm(`${title}\n\n${message}\n\nWould you like to go to the login screen?`);
        if (goToLogin) {
          navigation.navigate('Login');
        }
      } else {
        Alert.alert(title, message, [
          { text: 'OK', style: 'default' },
          ...(title === 'Email Already in Use' 
            ? [{ text: 'Go to Login', onPress: () => navigation.navigate('Login'), style: 'cancel' }]
            : []
          )
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Image
            source={require('../../../assets/logo-full.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join RepSetGo today</Text>
          </View>

          <View style={styles.form}>
            <TextInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              mode="outlined"
              autoCapitalize="words"
              style={styles.input}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
            />

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry={secureTextEntry}
              right={
                <TextInput.Icon
                  icon={secureTextEntry ? 'eye-off' : 'eye'}
                  onPress={() => setSecureTextEntry(!secureTextEntry)}
                />
              }
              style={styles.input}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
            />

            <TextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              mode="outlined"
              secureTextEntry={secureConfirmEntry}
              right={
                <TextInput.Icon
                  icon={secureConfirmEntry ? 'eye-off' : 'eye'}
                  onPress={() => setSecureConfirmEntry(!secureConfirmEntry)}
                />
              }
              style={styles.input}
              outlineColor={COLORS.border}
              activeOutlineColor={COLORS.primary}
              textColor={COLORS.text}
            />

            <RedGradientButton
              onPress={handleRegister}
              title="Create Account"
              loading={loading}
              disabled={loading}
              style={styles.button}
            />

            <Button
              mode="text"
              onPress={() => navigation.navigate('Login')}
              style={styles.linkButton}
              textColor={COLORS.primary}
              labelStyle={styles.linkLabel}
            >
              Already have an account? Login
            </Button>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logo: {
    width: 300,
    height: 80,
    alignSelf: 'center',
    marginBottom: 24,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  form: {
    width: '100%',
  },
  input: {
    marginBottom: 16,
    backgroundColor: COLORS.white,
  },
  button: {
    marginTop: 8,
  },
  linkButton: {
    marginTop: 16,
  },
  linkLabel: {
    fontSize: 14,
  },
});
