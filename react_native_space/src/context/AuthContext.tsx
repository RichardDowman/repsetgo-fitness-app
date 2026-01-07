import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { apiService } from '../services/api';
import { StorageService } from '../services/storage';
import { User, AuthResponse } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  needsOnboarding: boolean;
  isFirstTimeUser: boolean;
  hasSeenPaywall: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (name: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  markOnboardingComplete: () => void;
  markPaywallSeen: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  console.log('🔐 AuthProvider initializing...');
  
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);
  const [hasSeenPaywall, setHasSeenPaywall] = useState(false);

  useEffect(() => {
    console.log('🔐 AuthProvider useEffect: calling loadUser()');
    loadUser();
  }, []);

  // Check if user needs onboarding (profile is incomplete)
  const needsOnboarding = !!user && !user.skillLevel;

  const markOnboardingComplete = () => {
    setIsFirstTimeUser(false);
  };

  const markPaywallSeen = () => {
    setHasSeenPaywall(true);
    setIsFirstTimeUser(false);
  };

  const loadUser = async () => {
    console.log('🔐 loadUser: Starting...');
    try {
      const token = await StorageService.getToken();
      console.log('🔐 loadUser: Token retrieved:', token ? 'EXISTS' : 'NULL');
      
      if (token) {
        console.log('🔐 loadUser: Fetching user profile from API...');
        const userData = await apiService.getUserProfile();
        console.log('🔐 loadUser: User profile received:', userData?.email);
        setUser(userData);
      } else {
        console.log('🔐 loadUser: No token, user not logged in');
      }
    } catch (error) {
      console.error('❌ Error loading user:', error);
      await StorageService.clearAll();
    } finally {
      console.log('🔐 loadUser: Setting isLoading = false');
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response: AuthResponse = await apiService.login({ email, password });
      await StorageService.saveToken(response.token);
      await StorageService.saveUser(response.user);
      setUser(response.user);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const response: AuthResponse = await apiService.register({ email, password, name });
      await StorageService.saveToken(response.token);
      await StorageService.saveUser(response.user);
      setUser(response.user);
      setIsFirstTimeUser(true); // Mark as first-time user for welcome message
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      console.log('AuthContext: Starting logout...');
      console.log('AuthContext: Current user before logout:', user?.email);
      
      // Clear storage first
      await StorageService.clearAll();
      console.log('AuthContext: Storage cleared');
      
      // Set user to null to trigger navigation change
      setUser(null);
      console.log('AuthContext: User set to null');
      
      // Small delay to ensure state updates propagate
      await new Promise(resolve => setTimeout(resolve, 100));
      console.log('AuthContext: Logout complete, user should be null now');
    } catch (error) {
      console.error('AuthContext: Logout error:', error);
      throw error;
    }
  };

  const updateUser = async (name: string) => {
    try {
      const updatedUser = await apiService.updateProfile(name);
      await StorageService.saveUser(updatedUser);
      setUser(updatedUser);
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  };

  const refreshUser = async () => {
    try {
      const userData = await apiService.getUserProfile();
      await StorageService.saveUser(userData);
      setUser(userData);
    } catch (error) {
      console.error('Refresh user error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        needsOnboarding,
        isFirstTimeUser,
        hasSeenPaywall,
        login,
        register,
        logout,
        updateUser,
        refreshUser,
        markOnboardingComplete,
        markPaywallSeen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
