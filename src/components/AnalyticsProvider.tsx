'use client';

import React, { useEffect, createContext, useContext } from 'react';
import { initializeAnalytics, track, identifyUser, AnalyticsEvent } from '@/lib/analytics';

interface AnalyticsContextType {
  track: (event: AnalyticsEvent, properties?: Record<string, any>) => void;
  identifyUser: (userId: string, traits?: Record<string, any>) => void;
}

const AnalyticsContext = createContext<AnalyticsContextType>({
  track: () => {},
  identifyUser: () => {},
});

/**
 * Hook to use analytics in components
 */
export function useAnalytics(): AnalyticsContextType {
  return useContext(AnalyticsContext);
}

/**
 * Analytics provider component - wrap your app with this
 * Initialize PostHog or other provider here
 */
interface AnalyticsProviderProps {
  children: React.ReactNode;
  posthogKey?: string; // Optional: add PostHog integration here
}

export default function AnalyticsProvider({
  children,
  posthogKey,
}: AnalyticsProviderProps) {
  useEffect(() => {
    // Initialize analytics on mount
    // For now uses console.log, but can be replaced with PostHog:
    // if (posthogKey) {
    //   import('posthog-js').then((PostHog) => {
    //     PostHog.default.init(posthogKey, { api_host: 'https://app.posthog.com' });
    //     initializeAnalytics({
    //       track: (event, properties) => PostHog.default.capture(event, properties),
    //       identify: (userId, traits) => {
    //         PostHog.default.identify(userId, traits);
    //       },
    //     });
    //   });
    // } else {
    initializeAnalytics();
    // }

    // Identify user from localStorage if available
    const onboardingData = localStorage.getItem('meetwit_onboarding');
    if (onboardingData) {
      try {
        const data = JSON.parse(onboardingData);
        identifyUser('current-user', {
          price: data.price,
          userType: data.userType,
          completedAt: data.completedAt,
        });
      } catch (error) {
        console.error('Failed to parse onboarding data:', error);
      }
    }
  }, [posthogKey]);

  const value: AnalyticsContextType = {
    track,
    identifyUser,
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
}
