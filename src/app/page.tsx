'use client';

import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

export default function Home() {
  const router = useRouter();

  const handleContinueGoogle = () => {
    router.push('/onboarding');
  };

  const handleContinueApple = () => {
    router.push('/onboarding');
  };

  return (
    <div className="min-h-screen bg-light-bg flex flex-col">
      <Header title="MeetWit" />

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-md animate-fade-in">
          {/* Hero Section */}
          <div className="text-center mb-12">
            {/* Logo/Icon */}
            <div className="text-6xl mb-6 inline-block">💼</div>

            {/* Main Headline */}
            <h1 className="text-4xl md:text-5xl font-bold text-dark-text mb-4">
              Set Your Price.
              <br />
              <span className="text-primary-teal">Meet Anyone.</span>
            </h1>

            {/* Subtitle in Hebrew */}
            <p className="text-lg text-gray-600 mb-2">
              קבע את המחיר שלך והכן לפגישות משמעותיות
            </p>
            <p className="text-sm text-gray-500">
              פלטפורמה חברתית לפגישות בתשלום
            </p>
          </div>

          {/* Auth Buttons */}
          <div className="space-y-3">
            {/* Google Button */}
            <button
              onClick={handleContinueGoogle}
              className="
                w-full
                bg-white
                border-2
                border-gray-200
                rounded-lg
                py-4
                px-6
                font-semibold
                text-dark-text
                flex
                items-center
                justify-center
                gap-3
                transition-all
                duration-300
                hover:border-primary-teal
                hover:bg-light-bg
                active:scale-95
              "
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Apple Button */}
            <button
              onClick={handleContinueApple}
              className="
                w-full
                bg-white
                border-2
                border-gray-200
                rounded-lg
                py-4
                px-6
                font-semibold
                text-dark-text
                flex
                items-center
                justify-center
                gap-3
                transition-all
                duration-300
                hover:border-primary-teal
                hover:bg-light-bg
                active:scale-95
              "
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.3-3.14-2.53C4.25 17.12 3.5 15.17 3.5 13.08c0-4.09 2.95-6.29 5.84-6.29 1.54 0 2.82.73 3.79.73.97 0 2.45-.94 4.12-.94 2.15 0 4.17 1.39 5.23 3.69-1.5 1-2.9 3-2.9 5.44 0 2.52 1.25 4.73 2.88 6.08zM12 3.5c-.84.003-1.67-.28-2.27-.8.09-1.38 1.47-2.7 2.27-2.7.81 0 2.18 1.3 2.27 2.7-.6.52-1.43.803-2.27.8z" />
              </svg>
              <span>Continue with Apple</span>
            </button>
          </div>

          {/* Footer Info */}
          <p className="text-center text-xs text-gray-500 mt-8">
            By continuing, you agree to our Terms & Privacy Policy
          </p>
        </div>
      </main>
    </div>
  );
}
