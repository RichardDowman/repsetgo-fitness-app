import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface SubscriptionLimits {
  ai_generations_used: number;
  ai_generations_limit: number;
  recipes_saved: number;
  recipes_limit: number;
  can_generate_more: boolean;
  can_save_more: boolean;
  reset_date: string;
  workoutTemplatesLimit: number;
  bodyTrackingDaysLimit: number;
  canAccessRepSetGoWorkouts: boolean;
  canAccessPrograms: boolean;
  canAccessGoalSuggestions: boolean;
  canAccessExerciseTracking: boolean;
}

interface SubscriptionStatus {
  is_premium: boolean;
  is_trial: boolean;
  trial_ends_at: string | null;
  subscription_status: 'active' | 'trial' | 'free' | 'cancelled';
  trial_days_remaining: number | null;
}

interface SubscriptionContextType {
  status: SubscriptionStatus | null;
  limits: SubscriptionLimits | null;
  loading: boolean;
  refreshStatus: () => Promise<void>;
  refreshLimits: () => Promise<void>;
  isPremium: boolean;
  isTrial: boolean;
  isFree: boolean;
  canGenerateRecipes: boolean;
  canSaveRecipes: boolean;
  trialDaysRemaining: number | null;
  // Feature access flags
  hasPremiumAccess: boolean; // isPremium OR isTrial
  canAccessRepSetGo: boolean;
  canAccessPrograms: boolean;
  canAccessGoalSuggestions: boolean;
  canAccessExerciseProgression: boolean;
  canAccessMealPlanner: boolean;
  canAccessUnlimitedHistory: boolean;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [limits, setLimits] = useState<SubscriptionLimits | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshStatus = useCallback(async () => {
    if (!user) {
      setStatus(null);
      return;
    }

    try {
      console.log('[SubscriptionContext] Refreshing status...');
      const response = await apiService.getSubscriptionStatus();
      console.log('[SubscriptionContext] Status refreshed:', {
        is_premium: response.is_premium,
        is_trial: response.is_trial,
        trial_days_remaining: response.trial_days_remaining,
      });
      setStatus(response);
    } catch (error) {
      console.error('[SubscriptionContext] Failed to fetch subscription status:', error);
    }
  }, [user]);

  const refreshLimits = useCallback(async () => {
    if (!user) {
      setLimits(null);
      return;
    }

    try {
      console.log('[SubscriptionContext] Refreshing limits...');
      const response = await apiService.getSubscriptionLimits();
      console.log('[SubscriptionContext] Limits refreshed');
      setLimits(response);
    } catch (error) {
      console.error('[SubscriptionContext] Failed to fetch subscription limits:', error);
    }
  }, [user]);

  useEffect(() => {
    const loadSubscriptionData = async () => {
      setLoading(true);
      await Promise.all([refreshStatus(), refreshLimits()]);
      setLoading(false);
    };

    if (user) {
      loadSubscriptionData();
    } else {
      setStatus(null);
      setLimits(null);
      setLoading(false);
    }
  }, [user, refreshStatus, refreshLimits]);

  const isPremium = status?.is_premium || false;
  const isTrial = status?.is_trial || false;
  const isFree = !isPremium && !isTrial;
  const canGenerateRecipes = limits?.can_generate_more ?? true;
  const canSaveRecipes = limits?.can_save_more ?? true;
  const trialDaysRemaining = status?.trial_days_remaining ?? null;

  // Premium features access (available to both premium and trial users)
  const hasPremiumAccess = isPremium || isTrial;
  const canAccessRepSetGo = limits?.canAccessRepSetGoWorkouts ?? hasPremiumAccess;
  const canAccessPrograms = limits?.canAccessPrograms ?? hasPremiumAccess;
  const canAccessGoalSuggestions = limits?.canAccessGoalSuggestions ?? hasPremiumAccess;
  const canAccessExerciseProgression = limits?.canAccessExerciseTracking ?? hasPremiumAccess;
  const canAccessMealPlanner = hasPremiumAccess;
  const canAccessUnlimitedHistory = hasPremiumAccess;

  // Log computed values when they change
  useEffect(() => {
    console.log('[SubscriptionContext] Computed values:', {
      isPremium,
      isTrial,
      hasPremiumAccess,
      canAccessRepSetGo,
      canAccessPrograms,
      canAccessMealPlanner,
      trialDaysRemaining,
    });
  }, [isPremium, isTrial, hasPremiumAccess, canAccessRepSetGo, canAccessPrograms, canAccessMealPlanner, trialDaysRemaining]);

  return (
    <SubscriptionContext.Provider
      value={{
        status,
        limits,
        loading,
        refreshStatus,
        refreshLimits,
        isPremium,
        isTrial,
        isFree,
        canGenerateRecipes,
        canSaveRecipes,
        trialDaysRemaining,
        hasPremiumAccess,
        canAccessRepSetGo,
        canAccessPrograms,
        canAccessGoalSuggestions,
        canAccessExerciseProgression,
        canAccessMealPlanner,
        canAccessUnlimitedHistory,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within SubscriptionProvider');
  }
  return context;
};
