/**
 * Stripe Webhook Handler
 * POST /api/stripe/webhook - Handle Stripe events
 *
 * Important events:
 * - payment_intent.succeeded: Payment confirmed (after capture)
 * - payment_intent.canceled: Payment cancelled/refunded
 * - charge.failed: Charge failed
 * - account.updated: Connected account updated
 * - transfer.created: Transfer created (funds to provider)
 * - transfer.failed: Transfer failed
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/stripe';
import Stripe from 'stripe';

if (!process.env.STRIPE_WEBHOOK_SECRET) {
  console.error('Missing STRIPE_WEBHOOK_SECRET environment variable');
}

interface WebhookResponse {
  received: boolean;
  error?: string;
}

/**
 * POST /api/stripe/webhook
 * Handle incoming Stripe webhook events
 */
export async function POST(request: NextRequest): Promise<NextResponse<WebhookResponse>> {
  try {
    // Get raw body as string for signature verification
    const body = await request.text();
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        {
          received: false,
          error: 'Missing Stripe signature header',
        },
        { status: 400 }
      );
    }

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
      console.error('STRIPE_WEBHOOK_SECRET is not configured');
      return NextResponse.json(
        {
          received: false,
          error: 'Webhook secret not configured',
        },
        { status: 500 }
      );
    }

    // Verify webhook signature
    const event = verifyWebhookSignature(body, signature, process.env.STRIPE_WEBHOOK_SECRET);

    // Log webhook event
    console.log(`Received webhook event: ${event.type} (ID: ${event.id})`);

    // Handle different event types
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.canceled':
        await handlePaymentIntentCanceled(event.data.object as Stripe.PaymentIntent);
        break;

      case 'charge.failed':
        await handleChargeFailed(event.data.object as Stripe.Charge);
        break;

      case 'account.updated':
        await handleAccountUpdated(event.data.object as Stripe.Account);
        break;

      case 'transfer.created':
        await handleTransferCreated(event.data.object as Stripe.Transfer);
        break;

      default:
        // Silently ignore unhandled event types
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Webhook Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    // Return 400 for signature verification errors to tell Stripe not to retry
    if (errorMessage.includes('signature')) {
      return NextResponse.json(
        {
          received: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    // Return 500 for other errors (Stripe will retry)
    return NextResponse.json(
      {
        received: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}

/**
 * Handle payment_intent.succeeded event
 * Called after payment is captured and funds are being transferred
 */
async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  try {
    const { id, amount, metadata, status } = paymentIntent;

    console.log(`Payment Intent succeeded: ${id} | Amount: ${amount} | Status: ${status}`);

    // Update booking status in database
    if (metadata?.bookingId) {
      console.log(`Booking ${metadata.bookingId}: Payment succeeded`);
      // TODO: Update database with booking confirmation
      // await db.bookings.update(metadata.bookingId, { paymentStatus: 'succeeded' });
    }

    // Optionally, send confirmation emails
    // TODO: Send email to provider and buyer
  } catch (error) {
    console.error('Error handling payment_intent.succeeded:', error);
    throw error;
  }
}

/**
 * Handle payment_intent.canceled event
 * Called when payment is cancelled or refunded
 */
async function handlePaymentIntentCanceled(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  try {
    const { id, amount, metadata, cancellation_reason } = paymentIntent;

    console.log(
      `Payment Intent canceled: ${id} | Amount: ${amount} | Reason: ${cancellation_reason}`
    );

    // Update booking status
    if (metadata?.bookingId) {
      console.log(`Booking ${metadata.bookingId}: Payment cancelled (${cancellation_reason})`);
      // TODO: Update database with cancellation
      // await db.bookings.update(metadata.bookingId, { paymentStatus: 'cancelled' });
    }

    // Notify relevant parties
    // TODO: Send cancellation notification
  } catch (error) {
    console.error('Error handling payment_intent.canceled:', error);
    throw error;
  }
}

/**
 * Handle charge.failed event
 * Called when charge fails
 */
async function handleChargeFailed(charge: Stripe.Charge): Promise<void> {
  try {
    const { id, amount, failure_message, metadata } = charge;

    console.log(`Charge failed: ${id} | Amount: ${amount} | Reason: ${failure_message}`);

    // Update booking status
    if (metadata?.bookingId) {
      console.log(`Booking ${metadata.bookingId}: Payment failed - ${failure_message}`);
      // TODO: Update database with failure
      // await db.bookings.update(metadata.bookingId, { paymentStatus: 'failed' });
    }

    // Notify buyer of payment failure
    // TODO: Send failure notification
  } catch (error) {
    console.error('Error handling charge.failed:', error);
    throw error;
  }
}

/**
 * Handle account.updated event
 * Called when connected account is updated (e.g., onboarding completed)
 */
async function handleAccountUpdated(account: Stripe.Account): Promise<void> {
  try {
    const { id, charges_enabled, payouts_enabled, metadata } = account;
    const userId = metadata?.userId;

    console.log(
      `Account updated: ${id} | Charges enabled: ${charges_enabled} | Payouts enabled: ${payouts_enabled}`
    );

    if (userId) {
      console.log(`User ${userId}: Account status updated`);
      // TODO: Update user onboarding status
      // await db.users.update(userId, {
      //   stripeAccountId: id,
      //   stripeOnboardingComplete: charges_enabled && payouts_enabled
      // });
    }

    // If onboarding is complete, could trigger welcome email or enable provider features
    if (charges_enabled && payouts_enabled) {
      console.log(`Account ${id}: Ready to accept payments and process payouts`);
      // TODO: Enable provider features in app
    }
  } catch (error) {
    console.error('Error handling account.updated:', error);
    throw error;
  }
}

/**
 * Handle transfer.created event
 * Called when funds are transferred to provider account
 */
async function handleTransferCreated(transfer: Stripe.Transfer): Promise<void> {
  try {
    const { id, amount, destination, metadata } = transfer;

    console.log(
      `Transfer created: ${id} | Amount: ${amount} | Destination: ${destination}`
    );

    // Log transfer for accounting purposes
    // TODO: Record transfer in database for audit trail
    // await db.transfers.create({
    //   stripeTransferId: id,
    //   amount,
    //   destination,
    //   metadata,
    //   status
    // });

    // Notify provider of payout
    // TODO: Send payout notification
  } catch (error) {
    console.error('Error handling transfer.created:', error);
    throw error;
  }
}

/**
 * Handle transfer.failed event
 * Called when transfer fails
 */
async function handleTransferFailed(transfer: Stripe.Transfer): Promise<void> {
  try {
    const { id, amount, destination, metadata } = transfer;

    console.error(`Transfer failed: ${id} | Amount: ${amount} | Destination: ${destination}`);

    // Log failed transfer
    // TODO: Alert support team and provider
    // await db.alerts.create({
    //   type: 'transfer_failed',
    //   transferId: id,
    //   destination,
    //   amount
    // });

    // Notify provider of failure
    // TODO: Send failure notification
  } catch (error) {
    console.error('Error handling transfer.failed:', error);
    throw error;
  }
}

/**
 * GET handler for webhook endpoint verification
 */
export async function GET(request: NextRequest): Promise<NextResponse<{ status: string }>> {
  return NextResponse.json(
    {
      status: 'Stripe Webhook endpoint is ready',
    },
    { status: 200 }
  );
}
