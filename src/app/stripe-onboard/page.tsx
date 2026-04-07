'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import { ArrowRight, CheckCircle2, AlertCircle, Loader } from 'lucide-react';

interface OnboardingResponse {
  success: boolean;
  accountId?: string;
  onboardingUrl?: string;
  error?: string;
}

export default function StripeOnboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-light-bg flex items-center justify-center"><Loader className="animate-spin" /></div>}>
      <StripeOnboardContent />
    </Suspense>
  );
}

function StripeOnboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);

  // Get status from query params (success/refresh)
  const status = searchParams.get('status');
  const returnedAccountId = searchParams.get('accountId');

  // Handle return from Stripe onboarding
  useEffect(() => {
    if (status === 'success' && returnedAccountId) {
      setAccountId(returnedAccountId);
    }
  }, [status, returnedAccountId]);

  // Initiate onboarding
  const handleStartOnboarding = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Get user info from localStorage or session
      const userInfo = localStorage.getItem('meetwit_user');
      if (!userInfo) {
        setError('User information not found. Please sign in first.');
        setIsLoading(false);
        return;
      }

      const { id, email, name } = JSON.parse(userInfo);

      // Call onboarding API
      const response = await fetch('/api/stripe/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: id,
          email: email,
          name: name,
        }),
      });

      const data: OnboardingResponse = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || 'Failed to initiate onboarding');
        setIsLoading(false);
        return;
      }

      // Store account ID
      if (data.accountId) {
        setAccountId(data.accountId);
        localStorage.setItem('stripe_account_id', data.accountId);
      }

      // Redirect to Stripe onboarding
      if (data.onboardingUrl) {
        window.location.href = data.onboardingUrl;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      setIsLoading(false);
    }
  };

  // Success state (returned from Stripe)
  if (status === 'success' && accountId) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col">
        <Header title="Payment Setup" showBack={false} />

        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-2xl text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-6" />

            <h1 className="text-3xl font-bold text-dark-text mb-4">
              Payment Setup Complete
            </h1>

            <p className="text-gray-600 mb-8 text-lg">
              Your Stripe account has been verified successfully. You can now accept payments from your meetings.
            </p>

            <p className="text-gray-500 text-sm mb-8">
              Account ID: <code className="bg-gray-100 px-2 py-1 rounded text-xs">{accountId}</code>
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full bg-primary-teal text-white font-semibold py-3 rounded-xl hover:bg-primary-teal/90 transition-colors flex items-center justify-center gap-2"
              >
                Go to Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => router.push('/settings')}
                className="w-full border-2 border-primary-teal text-primary-teal font-semibold py-3 rounded-xl hover:bg-primary-teal/5 transition-colors"
              >
                Payment Settings
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Refresh state (user exited onboarding early)
  if (status === 'refresh') {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col">
        <Header title="Payment Setup" showBack={true} onBack={() => router.push('/dashboard')} />

        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-2xl text-center">
            <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-6" />

            <h1 className="text-3xl font-bold text-dark-text mb-4">
              Setup Incomplete
            </h1>

            <p className="text-gray-600 mb-8 text-lg">
              You exited the payment setup. You can continue or try again whenever you're ready.
            </p>

            <button
              onClick={handleStartOnboarding}
              disabled={isLoading}
              className="w-full bg-primary-teal text-white font-semibold py-3 rounded-xl hover:bg-primary-teal/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  Continue Setup
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Initial state - show setup instructions
  return (
    <div className="min-h-screen bg-light-bg flex flex-col">
      <Header title="Payment Setup" showBack={true} onBack={() => router.push('/dashboard')} />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {/* Error state */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Content */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-dark-text mb-4">
              Set Up Your Payments
            </h1>
            <p className="text-gray-600 text-lg">
              Connect your bank account to receive payments from your meetings.
            </p>
          </div>

          {/* Features list */}
          <div className="bg-white rounded-2xl p-8 mb-8">
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-teal/10 text-primary-teal font-bold flex items-center justify-center flex-shrink-0">
                  1
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-dark-text mb-1">Secure Verification</h3>
                  <p className="text-gray-600 text-sm">
                    We'll verify your identity and business information through Stripe.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-teal/10 text-primary-teal font-bold flex items-center justify-center flex-shrink-0">
                  2
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-dark-text mb-1">Bank Account Connection</h3>
                  <p className="text-gray-600 text-sm">
                    Add your bank details to receive payments directly to your account.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary-teal/10 text-primary-teal font-bold flex items-center justify-center flex-shrink-0">
                  3
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-dark-text mb-1">Start Earning</h3>
                  <p className="text-gray-600 text-sm">
                    Once verified, you can accept payments from your meetings immediately.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <button
            onClick={handleStartOnboarding}
            disabled={isLoading}
            className="w-full bg-primary-teal text-white font-semibold py-4 rounded-xl hover:bg-primary-teal/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 text-lg"
          >
            {isLoading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Starting Setup...
              </>
            ) : (
              <>
                Start Payment Setup
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {/* Security note */}
          <p className="text-center text-gray-500 text-xs mt-6">
            Your data is encrypted and securely processed by Stripe.
          </p>
        </div>
      </main>
    </div>
  );
}
