'use client';

import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import SitWithButton from '@/components/SitWithButton';
import PriceTag from '@/components/PriceTag';
import RatingStars from '@/components/RatingStars';
import { getProfileById, getReviewsByProfileId } from '@/lib/mock-data';
import { CheckCircle2, MessageCircle } from 'lucide-react';

export default function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [id, setId] = React.useState<string | null>(null);

  React.useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  if (!id) return null;

  const profile = getProfileById(id);
  const reviews = getReviewsByProfileId(id);

  if (!profile) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col items-center justify-center">
        <Header title="MeetWit" />
        <p className="text-gray-600">Professional not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="MeetWit" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Avatar Section */}
        <div className="bg-gradient-to-br from-primary-teal to-coral rounded-3xl p-12 flex items-center justify-center text-8xl mb-8 shadow-lg">
          {profile.avatar}
        </div>

        {/* Profile Header */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          {/* Name and Verified */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold text-dark-text">
                  {profile.name}
                </h1>
                {profile.verified && (
                  <CheckCircle2 size={28} className="text-primary-teal" />
                )}
              </div>
              <p className="text-lg text-gray-600 mb-2">{profile.hebrewName}</p>
              <span className="inline-block bg-light-bg text-primary-teal px-4 py-1 rounded-full text-sm font-semibold">
                {profile.category}
              </span>
            </div>
          </div>

          {/* Rating */}
          <div className="pt-4 border-t border-gray-200">
            <RatingStars
              rating={profile.rating}
              reviews={profile.reviews}
              size="md"
            />
          </div>
        </div>

        {/* Price and CTA */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          <p className="text-gray-600 mb-3">Hourly Rate</p>
          <div className="flex items-center justify-between gap-4 mb-6">
            <PriceTag price={profile.price} size="lg" />
            <div className="flex-1 text-right">
              <p className="text-xs text-gray-500 mb-1">Service fee included</p>
              <p className="text-sm text-gray-600">
                Total: <span className="font-bold text-primary-teal">
                  {new Intl.NumberFormat('he-IL').format(
                    Math.round(profile.price * 1.15)
                  )}
                </span>₪
              </p>
            </div>
          </div>
          <SitWithButton profileId={profile.id} fullWidth size="lg" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 text-center shadow-md">
            <p className="text-3xl font-bold text-primary-teal">
              {profile.meetingsCompleted}
            </p>
            <p className="text-sm text-gray-600 mt-1">Meetings</p>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-md">
            <p className="text-3xl font-bold text-gold">{profile.rating}</p>
            <p className="text-sm text-gray-600 mt-1">Rating</p>
          </div>
          <div className="bg-white rounded-2xl p-6 text-center shadow-md">
            <p className="text-3xl font-bold text-coral">{profile.responseRate}%</p>
            <p className="text-sm text-gray-600 mt-1">Response Rate</p>
          </div>
        </div>

        {/* Bio Section */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          <h2 className="text-xl font-bold text-dark-text mb-3">About</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            {profile.bio}
          </p>
          <p className="text-gray-600 text-sm italic border-l-4 border-primary-teal pl-4">
            {profile.description}
          </p>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-2xl p-6 shadow-md mb-6">
          <h2 className="text-xl font-bold text-dark-text mb-6">
            Recent Reviews ({reviews.length})
          </h2>

          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="pb-4 border-b border-gray-200 last:border-b-0">
                  {/* Review Header */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="text-3xl">{review.avatar}</div>
                      <div className="flex-1">
                        <p className="font-semibold text-dark-text">
                          {review.author}
                        </p>
                        <p className="text-xs text-gray-500">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`text-lg ${
                            i < review.rating ? 'text-gold' : 'text-gray-300'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Review Text */}
                  <p className="text-gray-700">{review.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No reviews yet. Be the first to review!
            </p>
          )}
        </div>

        {/* Contact Section */}
        <div className="bg-light-bg rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <MessageCircle size={24} className="text-primary-teal" />
            <h3 className="font-bold text-dark-text">Questions?</h3>
          </div>
          <p className="text-gray-700 mb-4">
            Message {profile.name} before booking to discuss details about your meeting.
          </p>
          <button
            className="
              w-full
              py-3
              px-4
              bg-white
              border-2
              border-gray-200
              rounded-lg
              font-semibold
              text-primary-teal
              transition-all
              hover:border-primary-teal
              active:scale-95
            "
          >
            Send Message
          </button>
        </div>
      </main>

      <Navbar />
    </div>
  );
}

import React from 'react';
