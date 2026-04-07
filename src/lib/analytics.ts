/**
 * Analytics wrapper for PostHog or any provider
 * Lightweight event tracking with console.log fallback
 */

export type AnalyticsEvent =
  | 'signup_complete'
  | 'profile_complete'
  | 'browse_view'
  | 'booking_started'
  | 'payment_complete';

export interface AnalyticsTraits {
  [key: string]: string | number | boolean | undefined;
}

interface AnalyticsProvider {
  track: (event: AnalyticsEvent, properties?: Record<string, any>) => void;
  identify: (userId: string, traits?: AnalyticsTraits) => void;
}

let analyticsProvider: AnalyticsProvider | null = null;

/**
 * Initialize analytics with a custom provider (e.g., PostHog)
 * If no provider is passed, uses console.log for development
 */
export function initializeAnalytics(provider?: AnalyticsProvider): void {
  if (provider) {
    analyticsProvider = provider;
  } else {
    // Default to console.log provider
    analyticsProvider = {
      track: (event: AnalyticsEvent, properties?: Record<string, any>) => {
        if (typeof window !== 'undefined') {
          console.log(`[Analytics] ${event}`, properties || {});
        }
      },
      identify: (userId: string, traits?: AnalyticsTraits) => {
        if (typeof window !== 'undefined') {
          console.log(`[Analytics] Identify user: ${userId}`, traits || {});
        }
      },
    };
  }
}

/**
 * Track an analytics event
 * @param event - Event type
 * @param properties - Additional event properties
 */
export function track(
  event: AnalyticsEvent,
  properties?: Record<string, any>
): void {
  if (!analyticsProvider) {
    initializeAnalytics();
  }
  analyticsProvider?.track(event, properties);
}

/**
 * Identify a user with traits
 * @param userId - User ID
 * @param traits - User properties (name, email, role, etc.)
 */
export function identifyUser(userId: string, traits?: AnalyticsTraits): void {
  if (!analyticsProvider) {
    initializeAnalytics();
  }
  analyticsProvider?.identify(userId, traits);
}

/**
 * Track signup completion
 */
export function trackSignupComplete(userId: string, userType?: string): void {
  track('signup_complete', {
    userId,
    userType,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Track profile completion (onboarding)
 */
export function trackProfileComplete(
  userId: string,
  price: number,
  category?: string
): void {
  track('profile_complete', {
    userId,
    price,
    category,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Track browse view
 */
export function trackBrowseView(
  userId: string,
  category?: string,
  profileCount?: number
): void {
  track('browse_view', {
    userId,
    category,
    profileCount,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Track booking started
 */
export function trackBookingStarted(
  userId: string,
  profileId: string,
  price: number
): void {
  track('booking_started', {
    userId,
    profileId,
    price,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Track payment completion
 */
export function trackPaymentComplete(
  userId: string,
  meetingId: string,
  amount: number,
  currency: string = 'ILS'
): void {
  track('payment_complete', {
    userId,
    meetingId,
    amount,
    currency,
    timestamp: new Date().toISOString(),
  });
}
