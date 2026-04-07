'use client';

import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  reviews?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function RatingStars({
  rating,
  reviews,
  size = 'md',
}: RatingStarsProps) {
  const sizeMap = {
    sm: 16,
    md: 20,
    lg: 24,
  };

  const starSize = sizeMap[size];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="relative">
            <Star
              size={starSize}
              className="text-gray-300"
              fill="currentColor"
            />
            {i < fullStars && (
              <div className="absolute inset-0 overflow-hidden">
                <Star
                  size={starSize}
                  className="text-gold"
                  fill="currentColor"
                />
              </div>
            )}
            {i === fullStars && hasHalfStar && (
              <div className="absolute inset-0 overflow-hidden w-1/2">
                <Star
                  size={starSize}
                  className="text-gold"
                  fill="currentColor"
                />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 text-sm">
        <span className="font-semibold text-dark-text">{rating.toFixed(1)}</span>
        {reviews !== undefined && (
          <span className="text-gray-500">({reviews})</span>
        )}
      </div>
    </div>
  );
}
