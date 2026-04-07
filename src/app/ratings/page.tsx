'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import RatingStars from '@/components/RatingStars';
import { Lock, Star } from 'lucide-react';
import {
  MOCK_COMPLETED_MEETINGS,
  CompletedMeeting,
  isRatingRevealed,
} from '@/lib/mock-data';

export default function RatingsPage() {
  const [activeTab, setActiveTab] = useState<'to-rate' | 'my-ratings'>(
    'to-rate'
  );
  const [toRateMeetings, setToRateMeetings] = useState<CompletedMeeting[]>([]);
  const [ratedMeetings, setRatedMeetings] = useState<CompletedMeeting[]>([]);

  useEffect(() => {
    // Separate meetings that need rating vs already rated
    const needRating = MOCK_COMPLETED_MEETINGS.filter(
      (m) => !m.myRating && new Date(m.blindWindowEnds) > new Date()
    );
    const rated = MOCK_COMPLETED_MEETINGS.filter((m) => m.myRating);

    setToRateMeetings(needRating);
    setRatedMeetings(rated);
  }, []);

  const displayMeetings =
    activeTab === 'to-rate' ? toRateMeetings : ratedMeetings;

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="Ratings" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('to-rate')}
            className={`
              px-4
              py-3
              font-semibold
              border-b-2
              transition-colors
              ${
                activeTab === 'to-rate'
                  ? 'text-primary-teal border-primary-teal'
                  : 'text-gray-600 border-transparent hover:text-dark-text'
              }
            `}
          >
            To Rate ({toRateMeetings.length})
          </button>
          <button
            onClick={() => setActiveTab('my-ratings')}
            className={`
              px-4
              py-3
              font-semibold
              border-b-2
              transition-colors
              ${
                activeTab === 'my-ratings'
                  ? 'text-primary-teal border-primary-teal'
                  : 'text-gray-600 border-transparent hover:text-dark-text'
              }
            `}
          >
            My Ratings ({ratedMeetings.length})
          </button>
        </div>

        {/* Content */}
        {displayMeetings.length > 0 ? (
          <div className="space-y-4">
            {displayMeetings.map((meeting) => (
              <div
                key={meeting.id}
                className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-all"
              >
                {/* Header with Profile */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-4xl">{meeting.profileAvatar}</div>
                    <div>
                      <h3 className="text-lg font-bold text-dark-text">
                        {meeting.profileName}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {new Date(meeting.date).toLocaleDateString('he-IL', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {activeTab === 'to-rate' ? (
                  // TO RATE TAB
                  <Link
                    href={`/rate/${meeting.id}`}
                    className="
                      inline-block
                      py-2
                      px-4
                      rounded-lg
                      bg-primary-teal
                      text-white
                      font-semibold
                      text-sm
                      transition-all
                      hover:shadow-lg
                      active:scale-95
                    "
                  >
                    Rate This Meeting
                  </Link>
                ) : (
                  // MY RATINGS TAB
                  <div className="space-y-6">
                    {/* Your Rating */}
                    {meeting.myRating && (
                      <div>
                        <h4 className="text-sm font-semibold text-dark-text mb-3">
                          Your Rating
                        </h4>
                        <div className="bg-light-bg rounded-lg p-4">
                          <RatingStars rating={meeting.myRating.rating} size="lg" />
                          {meeting.myRating.comment && (
                            <p className="text-sm text-dark-text mt-3">
                              {meeting.myRating.comment}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Their Rating */}
                    {meeting.theirRating && (
                      <div>
                        <h4 className="text-sm font-semibold text-dark-text mb-3">
                          Their Rating
                        </h4>
                        {isRatingRevealed(meeting) ? (
                          <div className="bg-light-bg rounded-lg p-4">
                            <RatingStars rating={meeting.theirRating.rating} size="lg" />
                            {meeting.theirRating.comment && (
                              <p className="text-sm text-dark-text mt-3">
                                {meeting.theirRating.comment}
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="bg-light-bg rounded-lg p-4 flex items-center gap-3">
                            <Lock
                              size={20}
                              className="text-gray-400 flex-shrink-0"
                            />
                            <div className="text-sm text-gray-600">
                              <p className="font-semibold">Rating hidden</p>
                              <p className="text-xs">
                                Revealed when both parties rate or 7 days pass
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Neither Rated Yet */}
                    {!meeting.myRating && !meeting.theirRating && (
                      <div className="bg-light-bg rounded-lg p-4">
                        <p className="text-sm text-gray-600">
                          No ratings yet. Both ratings are hidden until 7 days pass.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">
              {activeTab === 'to-rate' ? '✅' : '⭐'}
            </div>
            <h3 className="text-xl font-bold text-dark-text mb-2">
              {activeTab === 'to-rate'
                ? 'All caught up!'
                : 'No ratings yet'}
            </h3>
            <p className="text-gray-600">
              {activeTab === 'to-rate'
                ? "You've rated all your completed meetings."
                : 'Ratings from your meetings will appear here.'}
            </p>
          </div>
        )}
      </main>

      <Navbar />
    </div>
  );
}
