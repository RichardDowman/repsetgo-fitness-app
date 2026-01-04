import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [limits, setLimits] = useState<SubscriptionLimits | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshStatus = async () => {
    if (!user) {
      setStatus(null);
      return;
    }

    try {
      const response = await apiService.get<SubscriptionStatus>('/subscriptions/status');
      setStatus(response);
    } catch (error) {
      console.error('Failed to fetch subscription status:', error);
    }
  };

  const refreshLimits = async () => {
    if (!user) {
      setLimits(null);
      return;
    }

    try {
      const response = await apiService.get<SubscriptionLimits>('/subscriptions/limits');
      setLimits(response);
    } catch (error) {
      console.error('Failed to fetch subscription limits:', error);
    }
  };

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
  }, [user]);

  const isPremium = status?.is_premium || false;
  const isTrial = status?.is_trial || false;
  const isFree = !isPremium && !isTrial;
  const canGenerateRecipes = limits?.can_generate_more ?? true;
  const canSaveRecipes = limits?.can_save_more ?? true;
  const trialDaysRemaining = status?.trial_days_remaining ?? null;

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
