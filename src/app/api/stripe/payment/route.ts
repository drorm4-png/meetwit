/**
 * Stripe Payment Intent API Route
 * POST /api/stripe/payment - Create payment intent for booking
 * PUT /api/stripe/payment - Capture payment after meeting completion
 * GET /api/stripe/payment - Retrieve payment intent details
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  createPaymentIntent,
  capturePayment,
  stripe,
  cancelPaymentIntent,
} from '@/lib/stripe';
import { validatePaymentAmount } from '@/lib/payment-utils';

interface CreatePaymentRequestBody {
  amount: number; // Amount in cents
  currency?: string;
  connectedAccountId: string; // Provider's Stripe account ID
  bookingId: string;
  providerId: string;
  buyerId: string;
  description?: string;
}

interface CapturePaymentRequestBody {
  paymentIntentId: string;
  connectedAccountId: string;
  action: 'capture' | 'cancel';
  cancellationReason?: 'requested_by_customer' | 'duplicate' | 'fraudulent' | 'abandoned';
}

interface PaymentResponse {
  success: boolean;
  paymentIntentId?: string;
  clientSecret?: string;
  amount?: number;
  status?: string;
  error?: string;
}

/**
 * POST /api/stripe/payment
 * Create a payment intent for a booking
 * The payment is authorized but not captured (escrow simulation)
 */
export async function POST(request: NextRequest): Promise<NextResponse<PaymentResponse>> {
  try {
    const body: CreatePaymentRequestBody = await request.json();

    // Validate required fields
    if (!body.amount || !body.connectedAccountId || !body.bookingId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: amount, connectedAccountId, bookingId',
        },
        { status: 400 }
      );
    }

    // Validate payment amount
    const validation = validatePaymentAmount(body.amount);
    if (!validation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: validation.error,
        },
        { status: 400 }
      );
    }

    const currency = body.currency || 'usd';
    const description =
      body.description ||
      `Payment for booking #${body.bookingId} - Provider: ${body.providerId}`;

    // Create payment intent with platform fee
    const paymentIntent = await createPaymentIntent(
      body.amount,
      currency,
      body.connectedAccountId,
      description,
      {
        bookingId: body.bookingId,
        providerId: body.providerId,
        buyerId: body.buyerId,
      }
    );

    return NextResponse.json(
      {
        success: true,
        paymentIntentId: paymentIntent.id,
        clientSecret: paymentIntent.client_secret!,
        amount: paymentIntent.amount,
        status: paymentIntent.status,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Stripe Payment API Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        error: `Failed to create payment intent: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/stripe/payment
 * Capture or cancel a payment intent
 */
export async function PUT(request: NextRequest): Promise<NextResponse<PaymentResponse>> {
  try {
    const body: CapturePaymentRequestBody = await request.json();

    // Validate required fields
    if (!body.paymentIntentId || !body.connectedAccountId || !body.action) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: paymentIntentId, connectedAccountId, action',
        },
        { status: 400 }
      );
    }

    if (!['capture', 'cancel'].includes(body.action)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid action. Must be "capture" or "cancel"',
        },
        { status: 400 }
      );
    }

    let result;

    if (body.action === 'capture') {
      // Capture the payment intent (funds transfer to provider)
      result = await capturePayment(body.paymentIntentId, body.connectedAccountId);
    } else {
      // Cancel the payment intent (refund)
      result = await cancelPaymentIntent(
        body.paymentIntentId,
        body.cancellationReason
      );
    }

    return NextResponse.json(
      {
        success: true,
        paymentIntentId: result.id,
        status: result.status,
        amount: result.amount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Stripe Payment Capture/Cancel Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        error: `Failed to process payment action: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/stripe/payment
 * Retrieve payment intent details
 * Query params: paymentIntentId
 */
export async function GET(request: NextRequest): Promise<NextResponse<PaymentResponse>> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const paymentIntentId = searchParams.get('paymentIntentId');

    if (!paymentIntentId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required query parameter: paymentIntentId',
        },
        { status: 400 }
      );
    }

    // Retrieve payment intent details
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    return NextResponse.json(
      {
        success: true,
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Stripe Payment Retrieval Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        error: `Failed to retrieve payment intent: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}
