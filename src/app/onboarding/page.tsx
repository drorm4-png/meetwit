'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import PriceTag from '@/components/PriceTag';
import { ArrowRight } from 'lucide-react';

const SUGGESTED_PRICES = [50, 100, 150, 200, 250, 300];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [price, setPrice] = useState(100);
  const [description, setDescription] = useState(
    'מקצוען עם ניסיון רחב בתחום שלי. אני רוצה להשתף ידע וכישרים עם אחרים.'
  );
  const [userType, setUserType] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
  }, [step]);

  const handleNextStep = () => {
    if (step === 1 && !price) return;
    if (step === 2 && !description) return;

    setIsAnimating(false);
    setTimeout(() => {
      setStep(step + 1);
    }, 150);
  };

  const handleComplete = () => {
    // Save to localStorage
    const onboardingData = {
      price,
      description,
      userType,
      completedAt: new Date().toISOString(),
    };
    localStorage.setItem('meetwit_onboarding', JSON.stringify(onboardingData));

    // Redirect to browse
    router.push('/browse');
  };

  const handleBack = () => {
    if (step > 1) {
      setIsAnimating(false);
      setTimeout(() => {
        setStep(step - 1);
      }, 150);
    }
  };

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-20">
      <Header title="MeetWit" showBack={step > 1} onBack={handleBack} />

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex gap-2 mb-4">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    s <= step ? 'bg-primary-teal' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-500">
              Step {step} of 3
            </p>
          </div>

          {/* Step 1: Set Price */}
          {step === 1 && (
            <div
              className={`animate-fade-in ${!isAnimating ? 'opacity-0' : 'opacity-100'} transition-opacity`}
            >
              <h1 className="text-3xl font-bold text-dark-text mb-2">
                Set Your Price
              </h1>
              <p className="text-gray-600 mb-8">
                How much would you like to charge per hour for a meeting?
              </p>

              {/* Price Display */}
              <div className="bg-white rounded-2xl p-8 mb-8 text-center">
                <p className="text-gray-600 mb-2">Your hourly rate</p>
                <div className="mb-6">
                  <PriceTag price={price} size="lg" />
                </div>
              </div>

              {/* Slider */}
              <div className="bg-white rounded-2xl p-8 mb-8">
                <div className="mb-6">
                  <input
                    type="range"
                    min="1"
                    max="10000"
                    value={price}
                    onChange={(e) => setPrice(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-teal"
                  />
                </div>

                {/* Min/Max Labels */}
                <div className="flex justify-between text-sm text-gray-500 mb-8">
                  <span>1₪</span>
                  <span>10,000₪</span>
                </div>

                {/* Suggested Prices */}
                <p className="text-sm font-semibold text-gray-600 mb-3">
                  Suggested prices:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SUGGESTED_PRICES.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPrice(p)}
                      className={`
                        py-2
                        px-3
                        rounded-lg
                        text-sm
                        font-semibold
                        transition-all
                        ${
                          price === p
                            ? 'bg-primary-teal text-white'
                            : 'bg-light-bg text-primary-teal hover:bg-gray-200'
                        }
                      `}
                    >
                      {p}₪
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Set Description */}
          {step === 2 && (
            <div
              className={`animate-fade-in ${!isAnimating ? 'opacity-0' : 'opacity-100'} transition-opacity`}
            >
              <h1 className="text-3xl font-bold text-dark-text mb-2">
                Tell us about yourself
              </h1>
              <p className="text-gray-600 mb-8">
                Share your expertise and what you offer to people who meet with you
              </p>

              <div className="bg-white rounded-2xl p-8">
                <label className="block text-sm font-semibold text-dark-text mb-2">
                  Your professional description (Hebrew)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your expertise, experience, and what you can offer..."
                  className="
                    w-full
                    min-h-32
                    p-4
                    border
                    border-gray-200
                    rounded-lg
                    focus:outline-none
                    focus:border-primary-teal
                    resize-none
                    text-dark-text
                  "
                />
                <p className="text-xs text-gray-500 mt-2">
                  {description.length} characters
                </p>
              </div>

              {/* Auto-generated hint */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <p className="text-xs font-semibold text-blue-900 mb-1">
                  💡 Tip
                </p>
                <p className="text-sm text-blue-800">
                  Be clear about your expertise and what someone will gain from meeting with you
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Success/Preview */}
          {step === 3 && (
            <div
              className={`animate-fade-in ${!isAnimating ? 'opacity-0' : 'opacity-100'} transition-opacity`}
            >
              <div className="text-center mb-8">
                <div className="text-5xl mb-4">✨</div>
                <h1 className="text-3xl font-bold text-dark-text mb-2">
                  You're all set!
                </h1>
                <p className="text-gray-600">
                  Your profile is ready to go
                </p>
              </div>

              {/* Profile Preview */}
              <div className="bg-white rounded-2xl p-8 mb-8">
                <h2 className="text-xl font-bold text-dark-text mb-6">
                  Your Profile Preview
                </h2>

                <div className="space-y-6">
                  {/* Avatar */}
                  <div className="text-center">
                    <div className="text-6xl inline-block mb-4">👤</div>
                  </div>

                  {/* Rate */}
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Hourly Rate</p>
                    <PriceTag price={price} size="lg" />
                  </div>

                  {/* Description */}
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">
                      About you
                    </p>
                    <p className="text-gray-700 p-4 bg-light-bg rounded-lg">
                      {description}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary-teal">0</p>
                      <p className="text-xs text-gray-600">Meetings</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary-teal">5.0</p>
                      <p className="text-xs text-gray-600">Rating</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-primary-teal">100%</p>
                      <p className="text-xs text-gray-600">Response</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-sm text-green-800">
                  <span className="font-semibold">Great!</span> You can now start receiving meeting requests. Update your profile anytime from the settings.
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 mt-12">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="
                  flex-1
                  py-4
                  px-6
                  rounded-lg
                  border-2
                  border-gray-200
                  font-semibold
                  text-dark-text
                  transition-all
                  hover:border-primary-teal
                  hover:text-primary-teal
                  active:scale-95
                "
              >
                Back
              </button>
            )}
            <button
              onClick={step === 3 ? handleComplete : handleNextStep}
              disabled={
                (step === 1 && !price) ||
                (step === 2 && !description.trim())
              }
              className={`
                flex-1
                py-4
                px-6
                rounded-lg
                font-semibold
                text-white
                transition-all
                flex
                items-center
                justify-center
                gap-2
                active:scale-95
                disabled:opacity-50
                disabled:cursor-not-allowed
                ${
                  step === 1 || step === 2
                    ? 'gradient-primary-coral hover:shadow-lg'
                    : 'bg-primary-teal hover:shadow-lg'
                }
              `}
            >
              <span>{step === 3 ? 'Start Browsing' : 'Next'}</span>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
