/**
 * Stripe Seller Onboarding API Route
 * POST /api/stripe/onboard - Create Stripe Connect account and generate onboarding link
 * GET /api/stripe/onboard - Health check
 */

import { NextRequest, NextResponse } from 'next/server';
import { createConnectedAccount, generateAccountLink } from '@/lib/stripe';

interface OnboardingRequestBody {
  userId: string;
  email: string;
  name: string;
  stripeAccountId?: string;
}

interface OnboardingResponse {
  success: boolean;
  accountId?: string;
  onboardingUrl?: string;
  error?: string;
}

/**
 * POST /api/stripe/onboard
 * Create a Stripe Connect Express account and generate onboarding link
 * The user is redirected to Stripe's hosted onboarding for KYC and bank details
 */
export async function POST(request: NextRequest): Promise<NextResponse<OnboardingResponse>> {
  try {
    const body: OnboardingRequestBody = await request.json();

    // Validate required fields
    if (!body.userId || !body.email || !body.name) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: userId, email, name',
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid email format',
        },
        { status: 400 }
      );
    }

    let accountId = body.stripeAccountId;

    // Create new account if not provided
    if (!accountId) {
      const account = await createConnectedAccount(body.userId, body.email, body.name);
      accountId = account.id;
    }

    // Get origin for redirect URLs (supports both dev and production)
    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // URLs for Stripe onboarding flow
    const refreshUrl = `${origin}/stripe-onboard?accountId=${accountId}&status=refresh`;
    const returnUrl = `${origin}/stripe-onboard?accountId=${accountId}&status=success`;

    // Generate account link for Stripe's hosted onboarding
    const accountLink = await generateAccountLink(accountId, refreshUrl, returnUrl);

    return NextResponse.json(
      {
        success: true,
        accountId,
        onboardingUrl: accountLink.url,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Stripe Onboarding API Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        error: `Failed to generate onboarding link: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/stripe/onboard
 * Health check endpoint
 */
export async function GET(request: NextRequest): Promise<NextResponse<{ status: string }>> {
  return NextResponse.json(
    {
      status: 'Stripe Onboarding API is running',
    },
    { status: 200 }
  );
}
