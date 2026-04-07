/**
 * Stripe integration utilities
 * Handles Stripe client initialization and helper functions for Connect, payments, and transfers
 */

import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing STRIPE_SECRET_KEY environment variable');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

export { stripe };

/**
 * Create a Stripe Connect account for a user (Standard account)
 * @param userId User ID from your database
 * @param email User's email address
 * @param name User's full name
 * @returns Created connected account object
 */
export async function createConnectedAccount(
  userId: string,
  email: string,
  name: string
): Promise<Stripe.Account> {
  try {
    const account = await stripe.accounts.create({
      type: 'standard',
      email,
      metadata: {
        userId,
      },
    });

    return account;
  } catch (error) {
    console.error('Error creating connected account:', error);
    throw error;
  }
}

/**
 * Generate an account link for Stripe onboarding
 * @param accountId Stripe Connect account ID
 * @param refreshUrl URL to return to if the user exits onboarding early
 * @param returnUrl URL to return to after successful onboarding
 * @returns Account link with onboarding URL
 */
export async function generateAccountLink(
  accountId: string,
  refreshUrl: string,
  returnUrl: string
): Promise<Stripe.AccountLink> {
  try {
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      type: 'account_onboarding',
      refresh_url: refreshUrl,
      return_url: returnUrl,
    });

    return accountLink;
  } catch (error) {
    console.error('Error generating account link:', error);
    throw error;
  }
}

/**
 * Get account details
 * @param accountId Stripe Connect account ID
 * @returns Account object
 */
export async function getAccount(accountId: string): Promise<Stripe.Account> {
  try {
    const account = await stripe.accounts.retrieve(accountId);
    return account;
  } catch (error) {
    console.error('Error retrieving account:', error);
    throw error;
  }
}

/**
 * Create a payment intent with platform fee
 * @param amount Amount to charge in cents
 * @param currency Currency code (default: USD)
 * @param connectedAccountId Stripe Connect account ID receiving payment
 * @param description Payment description
 * @param metadata Additional metadata
 * @returns Created payment intent
 */
export async function createPaymentIntent(
  amount: number,
  currency: string,
  connectedAccountId: string,
  description?: string,
  metadata?: Record<string, string>
): Promise<Stripe.PaymentIntent> {
  try {
    // Calculate 15% platform fee
    const platformFee = Math.round(amount * 0.15);

    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount,
        currency,
        description,
        metadata: {
          connectedAccountId,
          ...metadata,
        },
        // Using application_fee_amount for platform commission
        application_fee_amount: platformFee,
        // Require capture to implement escrow-like behavior
        capture_method: 'manual',
      },
      {
        // Use stripeAccount to process on behalf of the connected account
        stripeAccount: connectedAccountId,
      }
    );

    return paymentIntent;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
}

/**
 * Confirm (capture) a payment intent after meeting completion
 * @param paymentIntentId Payment intent ID
 * @param connectedAccountId Stripe Connect account ID
 * @returns Confirmed payment intent
 */
export async function confirmPayment(
  paymentIntentId: string,
  connectedAccountId: string
): Promise<Stripe.PaymentIntent> {
  try {
    const paymentIntent = await stripe.paymentIntents.confirm(
      paymentIntentId,
      {
        // No additional parameters needed since payment method is already attached
      },
      {
        stripeAccount: connectedAccountId,
      }
    );

    return paymentIntent;
  } catch (error) {
    console.error('Error confirming payment:', error);
    throw error;
  }
}

/**
 * Capture a payment intent (funds already authorized, now capturing)
 * @param paymentIntentId Payment intent ID
 * @param connectedAccountId Stripe Connect account ID
 * @returns Captured payment intent
 */
export async function capturePayment(
  paymentIntentId: string,
  connectedAccountId: string
): Promise<Stripe.PaymentIntent> {
  try {
    const paymentIntent = await stripe.paymentIntents.capture(
      paymentIntentId,
      {},
      {
        stripeAccount: connectedAccountId,
      }
    );

    return paymentIntent;
  } catch (error) {
    console.error('Error capturing payment:', error);
    throw error;
  }
}

/**
 * Create a transfer from platform to connected account
 * @param amount Amount in cents
 * @param currency Currency code
 * @param connectedAccountId Destination Stripe Connect account ID
 * @param description Transfer description
 * @param metadata Additional metadata
 * @returns Created transfer
 */
export async function createTransfer(
  amount: number,
  currency: string,
  connectedAccountId: string,
  description?: string,
  metadata?: Record<string, string>
): Promise<Stripe.Transfer> {
  try {
    const transfer = await stripe.transfers.create({
      amount,
      currency,
      destination: connectedAccountId,
      description,
      metadata: {
        connectedAccountId,
        ...metadata,
      },
    });

    return transfer;
  } catch (error) {
    console.error('Error creating transfer:', error);
    throw error;
  }
}

/**
 * Retrieve a transfer
 * @param transferId Transfer ID
 * @returns Transfer object
 */
export async function getTransfer(transferId: string): Promise<Stripe.Transfer> {
  try {
    const transfer = await stripe.transfers.retrieve(transferId);
    return transfer;
  } catch (error) {
    console.error('Error retrieving transfer:', error);
    throw error;
  }
}

/**
 * Refund a charge
 * @param chargeId Charge ID to refund
 * @param amount Optional amount to refund in cents (if not provided, full refund)
 * @returns Refund object
 */
export async function refundCharge(
  chargeId: string,
  amount?: number
): Promise<Stripe.Refund> {
  try {
    const refund = await stripe.refunds.create({
      charge: chargeId,
      amount,
    });

    return refund;
  } catch (error) {
    console.error('Error refunding charge:', error);
    throw error;
  }
}

/**
 * Cancel a payment intent
 * @param paymentIntentId Payment intent ID
 * @param cancellationReason Reason for cancellation
 * @returns Cancelled payment intent
 */
export async function cancelPaymentIntent(
  paymentIntentId: string,
  cancellationReason?: 'requested_by_customer' | 'duplicate' | 'fraudulent' | 'abandoned'
): Promise<Stripe.PaymentIntent> {
  try {
    const paymentIntent = await stripe.paymentIntents.cancel(
      paymentIntentId,
      {
        cancellation_reason: cancellationReason,
      }
    );

    return paymentIntent;
  } catch (error) {
    console.error('Error cancelling payment intent:', error);
    throw error;
  }
}

/**
 * Verify webhook signature
 * @param body Request body as string or buffer
 * @param signature Stripe-Signature header value
 * @param secret Webhook signing secret
 * @returns Parsed webhook event
 */
export function verifyWebhookSignature(
  body: string | Buffer,
  signature: string,
  secret: string
): Stripe.Event {
  try {
    const event = stripe.webhooks.constructEvent(body, signature, secret);
    return event;
  } catch (error) {
    console.error('Error verifying webhook signature:', error);
    throw error;
  }
}

/**
 * Get Stripe publishable key (for client-side use)
 * @returns Publishable key or error
 */
export function getPublishableKey(): string {
  const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error('Missing NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY environment variable');
  }
  return key;
}
