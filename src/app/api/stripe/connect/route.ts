/**
 * Stripe Connect Account Onboarding API Route
 * POST /api/stripe/connect - Create or get connected account and generate onboarding link
 */

import { NextRequest, NextResponse } from 'next/server';
import { createConnectedAccount, generateAccountLink } from '@/lib/stripe';

interface ConnectRequestBody {
  userId: string;
  email: string;
  name: string;
  stripeAccountId?: string; // Optional: if user already has an account
}

interface ConnectResponse {
  success: boolean;
  accountId?: string;
  onboardingUrl?: string;
  error?: string;
}

/**
 * POST /api/stripe/connect
 * Create a Stripe Connect account for a user and generate an onboarding link
 */
export async function POST(request: NextRequest): Promise<NextResponse<ConnectResponse>> {
  try {
    const body: ConnectRequestBody = await request.json();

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

    // Get origin for redirect URLs
    const origin = request.headers.get('origin') || 'http://localhost:3000';

    // Generate onboarding link
    const refreshUrl = `${origin}/onboarding?accountId=${accountId}&status=refresh`;
    const returnUrl = `${origin}/onboarding?accountId=${accountId}&status=success`;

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
    console.error('Stripe Connect API Error:', error);

    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';

    return NextResponse.json(
      {
        success: false,
        error: `Failed to create onboarding link: ${errorMessage}`,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/stripe/connect
 * Health check endpoint
 */
export async function GET(request: NextRequest): Promise<NextResponse<{ status: string }>> {
  return NextResponse.json(
    {
      status: 'Stripe Connect API is running',
    },
    { status: 200 }
  );
}
