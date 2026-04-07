/**
 * Payment utilities for MeetWite marketplace
 * Handles fee calculations, currency formatting, and payment status management
 */

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled',
}

export interface PaymentCalculation {
  amount: number;
  platformFee: number;
  payoutAmount: number;
}

/**
 * Calculate platform fee (15% commission)
 * @param amount Amount in cents
 * @returns Fee amount in cents
 */
export function calculatePlatformFee(amount: number): number {
  return Math.round(amount * 0.15);
}

/**
 * Calculate payout amount (amount minus platform fee)
 * @param amount Amount in cents
 * @returns Payout amount in cents
 */
export function calculatePayoutAmount(amount: number): number {
  const fee = calculatePlatformFee(amount);
  return amount - fee;
}

/**
 * Get full payment breakdown
 * @param amount Amount in cents
 * @returns Payment calculation breakdown
 */
export function getPaymentBreakdown(amount: number): PaymentCalculation {
  const platformFee = calculatePlatformFee(amount);
  const payoutAmount = calculatePayoutAmount(amount);

  return {
    amount,
    platformFee,
    payoutAmount,
  };
}

/**
 * Format amount as currency string
 * @param amount Amount in cents
 * @param currency Currency code (default: USD)
 * @param locale Locale for formatting (default: en-US)
 * @returns Formatted currency string
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  const dollars = amount / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(dollars);
}

/**
 * Convert dollars to cents
 * @param dollars Amount in dollars
 * @returns Amount in cents
 */
export function dollarsToCents(dollars: number): number {
  return Math.round(dollars * 100);
}

/**
 * Convert cents to dollars
 * @param cents Amount in cents
 * @returns Amount in dollars
 */
export function centsToDollars(cents: number): number {
  return cents / 100;
}

/**
 * Validate payment amount
 * @param amount Amount in cents
 * @returns Validation result
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePaymentAmount(amount: number): ValidationResult {
  // Minimum payment: $1.00 (100 cents)
  const MIN_AMOUNT = 100;
  // Maximum payment: $99,999.99
  const MAX_AMOUNT = 9999999;

  if (!Number.isInteger(amount)) {
    return {
      valid: false,
      error: 'Amount must be an integer (in cents)',
    };
  }

  if (amount < MIN_AMOUNT) {
    return {
      valid: false,
      error: `Minimum payment is ${formatCurrency(MIN_AMOUNT)}`,
    };
  }

  if (amount > MAX_AMOUNT) {
    return {
      valid: false,
      error: `Maximum payment is ${formatCurrency(MAX_AMOUNT)}`,
    };
  }

  return { valid: true };
}
