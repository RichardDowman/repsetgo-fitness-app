import React, { createContext, useContext, useState, useCallback } from 'react';

interface BadgeContextType {
  shouldCheckBadges: boolean;
  triggerBadgeCheck: () => void;
  resetBadgeCheck: () => void;
}

const BadgeContext = createContext<BadgeContextType | undefined>(undefined);

export const BadgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shouldCheckBadges, setShouldCheckBadges] = useState(false);

  const triggerBadgeCheck = useCallback(() => {
    console.log('[BadgeContext] Triggering badge check');
    setShouldCheckBadges(true);
  }, []);

  const resetBadgeCheck = useCallback(() => {
    console.log('[BadgeContext] Resetting badge check');
    setShouldCheckBadges(false);
  }, []);

  return (
    <BadgeContext.Provider value={{ shouldCheckBadges, triggerBadgeCheck, resetBadgeCheck }}>
      {children}
    </BadgeContext.Provider>
  );
};

export const useBadgeContext = () => {
  const context = useContext(BadgeContext);
  if (context === undefined) {
    throw new Error('useBadgeContext must be used within a BadgeProvider');
  }
  return context;
};
