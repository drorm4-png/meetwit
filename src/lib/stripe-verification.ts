/**
 * Stripe seller verification utilities
 * Functions to check seller onboarding status, payout schedules, and account balance
 */

import { stripe } from './stripe';

export type VerificationStatus = 'verified' | 'pending' | 'rejected' | 'restricted';

export interface VerificationResult {
  status: VerificationStatus;
  isVerified: boolean;
  requirementsNeeded: string[];
  currentlyDue: string[];
  pastDue: string[];
  verificationDeadline?: string;
}

export interface PayoutSchedule {
  interval: 'daily' | 'weekly' | 'monthly' | 'manual';
  delayDays: number;
  nextPayoutDate?: string;
  currency: string;
}

export interface AccountBalance {
  available: number;
  pending: number;
  currency: string;
  lastUpdated: Date;
}

/**
 * Check seller verification status
 * Returns detailed verification requirements and current status
 *
 * @param stripeAccountId Stripe Connect account ID
 * @returns Verification status details
 */
export async function checkSellerVerification(
  stripeAccountId: string
): Promise<VerificationResult> {
  try {
    const account = await stripe.accounts.retrieve(stripeAccountId);

    // Determine overall status
    let status: VerificationStatus = 'pending';
    let isVerified = false;

    if (account.charges_enabled && account.payouts_enabled) {
      status = 'verified';
      isVerified = true;
    } else if (account.requirements?.disabled_reason === 'requirements.past_due') {
      status = 'restricted';
    } else if ((account.requirements?.disabled_reason as string) === 'rejected_regulation') {
      status = 'rejected';
    }

    // Extract requirements
    const requirements = account.requirements || {};
    const currentlyDue = requirements.currently_due || [];
    const pastDue = requirements.past_due || [];
    const eventuallyDue = requirements.eventually_due || [];

    // Combine all needed requirements
    const allNeeded = new Set([...currentlyDue, ...eventuallyDue]);
    const requirementsNeeded = Array.from(allNeeded);

    // Calculate verification deadline if available
    let verificationDeadline: string | undefined;
    if (account.requirements?.current_deadline) {
      verificationDeadline = new Date(
        account.requirements.current_deadline * 1000
      ).toISOString();
    }

    return {
      status,
      isVerified,
      requirementsNeeded,
      currentlyDue: Array.from(currentlyDue),
      pastDue: Array.from(pastDue),
      verificationDeadline,
    };
  } catch (error) {
    console.error(`Error checking verification for account ${stripeAccountId}:`, error);
    throw error;
  }
}

/**
 * Get payout schedule for seller
 *
 * @param stripeAccountId Stripe Connect account ID
 * @returns Payout schedule details
 */
export async function getPayoutSchedule(
  stripeAccountId: string
): Promise<PayoutSchedule> {
  try {
    const account = await stripe.accounts.retrieve(stripeAccountId);

    const payoutSettings = account.settings?.payouts || {};

    // Default schedule is monthly
    const interval = (payoutSettings.schedule?.interval || 'monthly') as
      | 'daily'
      | 'weekly'
      | 'monthly'
      | 'manual';

    // Delay days depends on interval
    let delayDays = 2;
    if (interval === 'daily') {
      delayDays = 1;
    } else if (interval === 'weekly') {
      delayDays = 3;
    } else if (interval === 'monthly') {
      delayDays = 2;
    }

    // Get currency from account
    const currency = account.default_currency || 'usd';

    // Calculate next payout date (rough estimate)
    let nextPayoutDate: string | undefined;
    if (payoutSettings.schedule?.weekly_anchor) {
      // For weekly payouts, calculate based on anchor day
      const today = new Date();
      const anchorDay = payoutSettings.schedule.weekly_anchor;
      const dayOfWeek = today.getDay();

      if (dayOfWeek <= anchorDay) {
        nextPayoutDate = new Date(today.setDate(today.getDate() + anchorDay - dayOfWeek)).toISOString();
      } else {
        nextPayoutDate = new Date(today.setDate(today.getDate() + 7 - dayOfWeek + anchorDay)).toISOString();
      }
    }

    return {
      interval,
      delayDays,
      nextPayoutDate,
      currency,
    };
  } catch (error) {
    console.error(`Error getting payout schedule for account ${stripeAccountId}:`, error);
    throw error;
  }
}

/**
 * Get account balance (available and pending amounts)
 *
 * @param stripeAccountId Stripe Connect account ID
 * @returns Account balance details
 */
export async function getAccountBalance(
  stripeAccountId: string
): Promise<AccountBalance> {
  try {
    const balance = await stripe.balance.retrieve({
      stripeAccount: stripeAccountId,
    });

    // Get available and pending amounts
    let available = 0;
    let pending = 0;
    let currency = 'usd';

    if (balance.available && balance.available.length > 0) {
      // Get USD balance (primary currency)
      const usdBalance = balance.available.find((b) => b.currency === 'usd');
      if (usdBalance) {
        available = usdBalance.amount;
        currency = usdBalance.currency;
      } else if (balance.available.length > 0) {
        // Fallback to first available balance
        available = balance.available[0].amount;
        currency = balance.available[0].currency;
      }
    }

    if (balance.pending && balance.pending.length > 0) {
      // Get pending for same currency
      const pendingBalance = balance.pending.find(
        (b) => b.currency === currency
      );
      if (pendingBalance) {
        pending = pendingBalance.amount;
      } else if (balance.pending.length > 0) {
        pending = balance.pending[0].amount;
      }
    }

    return {
      available,
      pending,
      currency,
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error(`Error getting balance for account ${stripeAccountId}:`, error);
    throw error;
  }
}

/**
 * Format verification requirements for display
 * Converts technical requirement names to user-friendly descriptions
 *
 * @param requirement Technical requirement name
 * @returns User-friendly description
 */
export function formatRequirement(requirement: string): string {
  const requirementMap: Record<string, string> = {
    'individual.verification.document': 'Government ID or Passport',
    'individual.dob.day': 'Date of Birth',
    'individual.dob.month': 'Date of Birth',
    'individual.dob.year': 'Date of Birth',
    'individual.address.city': 'Address',
    'individual.address.state': 'Address',
    'individual.address.postal_code': 'Address',
    'individual.address.line1': 'Address',
    'individual.address.country': 'Address',
    'individual.email': 'Email Address',
    'individual.first_name': 'First Name',
    'individual.last_name': 'Last Name',
    'individual.ssn_last_4': 'Last 4 digits of SSN',
    'individual.phone': 'Phone Number',
    'business_profile.url': 'Business Website',
    'business_profile.mcc': 'Business Category',
    'business_type': 'Business Type',
    'company.name': 'Business Name',
    'company.phone': 'Business Phone',
    'company.address.city': 'Business Address',
    'company.address.state': 'Business Address',
    'company.address.postal_code': 'Business Address',
    'company.address.line1': 'Business Address',
    'company.address.country': 'Business Address',
    'company.tax_id': 'Tax ID',
    'company.directors_provided': 'Directors Information',
    'company.owners_provided': 'Ownership Information',
    'tos_acceptance.date': 'Terms of Service',
  };

  return requirementMap[requirement] || requirement;
}

/**
 * Get human-readable status message
 *
 * @param status Verification status
 * @returns Status message
 */
export function getStatusMessage(status: VerificationStatus): string {
  const messages: Record<VerificationStatus, string> = {
    verified: 'Your account is verified and ready to accept payments.',
    pending: 'Your account is being verified. This usually takes 1-2 business days.',
    restricted: 'Your account has restrictions. Please complete missing requirements.',
    rejected: 'Your account verification was rejected. Please contact support.',
  };

  return messages[status];
}

/**
 * Check if account is ready to accept payments
 *
 * @param stripeAccountId Stripe Connect account ID
 * @returns Boolean indicating if account can accept payments
 */
export async function isReadyForPayments(
  stripeAccountId: string
): Promise<boolean> {
  try {
    const verification = await checkSellerVerification(stripeAccountId);
    return verification.isVerified;
  } catch (error) {
    console.error(`Error checking payment readiness: ${error}`);
    return false;
  }
}
