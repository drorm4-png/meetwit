'use client';

import Link from 'next/link';
import { Profile } from '@/lib/mock-data';
import RatingStars from './RatingStars';
import PriceTag from './PriceTag';
import { CheckCircle2 } from 'lucide-react';

interface ProfileCardProps {
  profile: Profile;
}

export default function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Link href={`/profile/${profile.id}`}>
      <div
        className="
          bg-white
          rounded-2xl
          overflow-hidden
          shadow-md
          hover:shadow-lg
          transition-all
          duration-300
          cursor-pointer
          transform
          hover:-translate-y-2
          h-full
          flex
          flex-col
        "
      >
        {/* Avatar Section */}
        <div className="bg-gradient-to-br from-primary-teal to-coral p-8 flex items-center justify-center h-40 text-6xl">
          {profile.avatar}
        </div>

        {/* Content Section */}
        <div className="p-4 flex-1 flex flex-col gap-3">
          {/* Name and Verified */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <h3 className="font-bold text-lg text-dark-text truncate">
                {profile.name}
              </h3>
              <p className="text-sm text-gray-500 truncate">
                {profile.hebrewName}
              </p>
            </div>
            {profile.verified && (
              <CheckCircle2 size={20} className="text-primary-teal flex-shrink-0" />
            )}
          </div>

          {/* Category */}
          <div className="inline-block">
            <span className="bg-light-bg text-primary-teal text-xs font-semibold px-3 py-1 rounded-full">
              {profile.category}
            </span>
          </div>

          {/* Rating */}
          <RatingStars rating={profile.rating} reviews={profile.reviews} size="sm" />

          {/* Price */}
          <div className="mt-auto pt-2 border-t border-gray-100">
            <PriceTag price={profile.price} size="sm" />
          </div>
        </div>
      </div>
    </Link>
  );
}
