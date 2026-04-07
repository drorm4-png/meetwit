'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import { Star, CheckCircle } from 'lucide-react';
import { MOCK_COMPLETED_MEETINGS, saveMeetingRating } from '@/lib/mock-data';

export default function RatingPage() {
  const router = useRouter();
  const params = useParams();
  const meetingId = params.meetingId as string;

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const meeting = MOCK_COMPLETED_MEETINGS.find((m) => m.id === meetingId);

  if (!meeting) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="Rate Meeting" showBack={true} onBack={() => router.back()} />
        <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full">
          <div className="text-center py-12">
            <p className="text-gray-600">Meeting not found</p>
          </div>
        </main>
        <Navbar />
      </div>
    );
  }

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    saveMeetingRating(meetingId, rating, comment);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="Rating Submitted" showBack={false} />
        <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 shadow-md text-center">
            <div className="mb-4 flex justify-center">
              <div className="bg-primary-teal rounded-full p-4">
                <CheckCircle size={48} className="text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-dark-text mb-2">
              Thank You!
            </h2>
            <p className="text-gray-600 mb-6">
              Your rating for {meeting.profileName} has been submitted.
            </p>

            <div className="bg-light-bg rounded-lg p-4 mb-6 text-left space-y-3">
              <div>
                <p className="text-xs text-gray-600 font-semibold mb-1">
                  BLIND RATING WINDOW
                </p>
                <p className="text-sm text-dark-text">
                  Your rating will remain hidden until either:
                </p>
              </div>
              <ul className="text-sm text-dark-text space-y-2 ml-4 list-disc">
                <li>{meeting.profileName} rates you back, OR</li>
                <li>7 days have passed since your meeting</li>
              </ul>
              <p className="text-xs text-gray-500 mt-4">
                This prevents revenge ratings and encourages honest feedback.
              </p>
            </div>

            <button
              onClick={() => router.push('/ratings')}
              className="
                w-full
                py-3
                px-4
                rounded-lg
                bg-primary-teal
                text-white
                font-semibold
                transition-all
                hover:shadow-lg
                active:scale-95
              "
            >
              View All Ratings
            </button>
          </div>
        </main>
        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="Rate Meeting" showBack={true} onBack={() => router.back()} />

      <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full">
        <div className="bg-white rounded-2xl p-6 shadow-md mb-6">
          {/* Profile Preview */}
          <div className="flex items-center gap-4 mb-8">
            <div className="text-5xl">{meeting.profileAvatar}</div>
            <div>
              <h2 className="text-xl font-bold text-dark-text">
                {meeting.profileName}
              </h2>
              <p className="text-sm text-gray-600">
                {new Date(meeting.date).toLocaleDateString('he-IL', {
                  month: 'long',
                  day: 'numeric',
                })}{' '}
                at {meeting.time}
              </p>
            </div>
          </div>

          {/* Star Rating Selector */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-dark-text mb-4">
              How would you rate this meeting?
            </h3>
            <div className="flex gap-3 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 active:scale-95"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    size={48}
                    className={
                      star <= (hoverRating || rating)
                        ? 'text-gold fill-gold'
                        : 'text-gray-300'
                    }
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-center text-primary-teal font-semibold mt-3">
                {rating} Star{rating !== 1 ? 's' : ''}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="mb-6">
            <label className="text-sm font-semibold text-dark-text block mb-2">
              Add a comment (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what made this meeting great (or not)..."
              className="
                w-full
                px-4
                py-3
                border-2
                border-gray-200
                rounded-lg
                font-sans
                focus:outline-none
                focus:border-primary-teal
                transition-colors
                resize-none
              "
              rows={4}
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading || rating === 0}
            className={`
              w-full
              py-3
              px-4
              rounded-lg
              font-semibold
              transition-all
              active:scale-95
              ${
                rating === 0 || loading
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-primary-teal text-white hover:shadow-lg'
              }
            `}
          >
            {loading ? 'Submitting...' : 'Submit Rating'}
          </button>
        </div>

        {/* Info Box */}
        <div className="bg-light-bg rounded-lg p-4">
          <p className="text-sm text-dark-text">
            <span className="font-semibold">📋 Privacy Notice:</span> Your rating
            will be kept private until both parties have rated or 7 days have
            passed. This ensures fair and honest feedback.
          </p>
        </div>
      </main>

      <Navbar />
    </div>
  );
}
