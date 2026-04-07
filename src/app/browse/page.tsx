'use client';

import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import ProfileCard from '@/components/ProfileCard';
import { PROFILES, CATEGORIES, getProfilesByCategory, Profile } from '@/lib/mock-data';
import { Search, X, ChevronDown } from 'lucide-react';

export default function BrowsePage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<'price-low' | 'price-high' | 'rating' | 'reviews' | 'meetings'>('rating');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const filteredProfiles = useMemo(() => {
    let results = getProfilesByCategory(selectedCategory);

    // Search filter
    results = results.filter(
      (profile) =>
        profile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.hebrewName.includes(searchQuery) ||
        profile.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Price filter
    results = results.filter((profile) => profile.price >= minPrice && profile.price <= maxPrice);

    // Rating filter
    results = results.filter((profile) => profile.rating >= minRating);

    // Sorting
    const sorted = [...results];
    switch (sortBy) {
      case 'price-low':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'reviews':
        sorted.sort((a, b) => b.reviews - a.reviews);
        break;
      case 'meetings':
        sorted.sort((a, b) => b.meetingsCompleted - a.meetingsCompleted);
        break;
      default:
        break;
    }

    return sorted;
  }, [selectedCategory, searchQuery, minPrice, maxPrice, minRating, sortBy]);

  const featuredProfiles = PROFILES.sort((a, b) => b.rating - a.rating).slice(0, 3);

  const hasActiveFilters = minPrice > 0 || maxPrice < 500 || minRating > 0;
  const getSortLabel = () => {
    switch (sortBy) {
      case 'price-low':
        return 'Price: Low to High';
      case 'price-high':
        return 'Price: High to Low';
      case 'rating':
        return 'Highest Rated';
      case 'reviews':
        return 'Most Reviews';
      case 'meetings':
        return 'Most Meetings';
      default:
        return 'Sort';
    }
  };

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="MeetWit" />

      <main className="flex-1 px-4 py-6 max-w-6xl mx-auto w-full">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search
              size={20}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search by name, bio, or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="
                w-full
                pr-12
                pl-4
                py-3
                rounded-lg
                border-2
                border-gray-200
                focus:outline-none
                focus:border-primary-teal
                text-dark-text
                placeholder-gray-400
              "
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`
                  px-4
                  py-2
                  rounded-full
                  font-semibold
                  whitespace-nowrap
                  transition-all
                  ${
                    selectedCategory === category.id
                      ? 'bg-primary-teal text-white'
                      : 'bg-white text-primary-teal border-2 border-gray-200 hover:border-primary-teal'
                  }
                `}
              >
                {category.hebrewName}
              </button>
            ))}
          </div>
        </div>

        {/* Filter and Sort Bar */}
        <div className="mb-6 flex gap-3 flex-wrap">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`
              px-4
              py-2
              rounded-lg
              font-semibold
              text-sm
              transition-all
              border-2
              ${
                showFilters || hasActiveFilters
                  ? 'bg-primary-teal text-white border-primary-teal'
                  : 'bg-white text-dark-text border-gray-200 hover:border-primary-teal'
              }
            `}
          >
            Filters {hasActiveFilters && '✓'}
          </button>

          <div className="relative">
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="
                px-4
                py-2
                rounded-lg
                bg-white
                text-dark-text
                font-semibold
                text-sm
                border-2
                border-gray-200
                transition-all
                hover:border-primary-teal
                flex
                items-center
                gap-2
              "
            >
              {getSortLabel()}
              <ChevronDown size={16} />
            </button>
            {showSortMenu && (
              <div className="absolute top-full right-0 mt-2 bg-white border-2 border-gray-200 rounded-lg shadow-lg z-10 w-48">
                {[
                  { value: 'rating' as const, label: 'Highest Rated' },
                  { value: 'reviews' as const, label: 'Most Reviews' },
                  { value: 'meetings' as const, label: 'Most Meetings' },
                  { value: 'price-low' as const, label: 'Price: Low to High' },
                  { value: 'price-high' as const, label: 'Price: High to Low' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value);
                      setShowSortMenu(false);
                    }}
                    className={`
                      w-full
                      text-left
                      px-4
                      py-3
                      border-b border-gray-100
                      last:border-b-0
                      transition-all
                      hover:bg-light-bg
                      ${sortBy === option.value ? 'bg-light-bg font-semibold text-primary-teal' : 'text-dark-text'}
                    `}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
            <h3 className="text-lg font-bold text-dark-text mb-6">Filters</h3>
            <div className="space-y-6">
              {/* Price Range */}
              <div>
                <label className="block text-sm font-semibold text-dark-text mb-4">
                  Price Range: ₪{minPrice} - ₪{maxPrice}
                </label>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={minPrice}
                    onChange={(e) => setMinPrice(Number(e.target.value))}
                    className="w-full"
                  />
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Minimum Rating */}
              <div>
                <label className="block text-sm font-semibold text-dark-text mb-3">
                  Minimum Rating
                </label>
                <div className="flex gap-2">
                  {[0, 4.0, 4.5, 4.8].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setMinRating(rating)}
                      className={`
                        px-4
                        py-2
                        rounded-lg
                        text-sm
                        font-semibold
                        transition-all
                        ${
                          minRating === rating
                            ? 'bg-primary-teal text-white'
                            : 'bg-light-bg text-dark-text border-2 border-gray-200 hover:border-primary-teal'
                        }
                      `}
                    >
                      {rating === 0 ? 'Any' : `${rating}+`}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={() => {
                  setMinPrice(0);
                  setMaxPrice(500);
                  setMinRating(0);
                }}
                className="mt-6 text-coral font-semibold text-sm hover:underline"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mb-6 flex flex-wrap gap-2">
            {minPrice > 0 && (
              <div className="bg-white border-2 border-gray-200 rounded-full px-4 py-2 flex items-center gap-2">
                <span className="text-sm font-semibold text-dark-text">
                  Min: ₪{minPrice}
                </span>
                <button
                  onClick={() => setMinPrice(0)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
            )}
            {maxPrice < 500 && (
              <div className="bg-white border-2 border-gray-200 rounded-full px-4 py-2 flex items-center gap-2">
                <span className="text-sm font-semibold text-dark-text">
                  Max: ₪{maxPrice}
                </span>
                <button
                  onClick={() => setMaxPrice(500)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
            )}
            {minRating > 0 && (
              <div className="bg-white border-2 border-gray-200 rounded-full px-4 py-2 flex items-center gap-2">
                <span className="text-sm font-semibold text-dark-text">
                  Rating {minRating}+
                </span>
                <button
                  onClick={() => setMinRating(0)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Featured Section */}
        {selectedCategory === 'all' && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-dark-text mb-4">
              Most Wanted 🔥
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          </div>
        )}

        {/* All Profiles */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-dark-text">
              {selectedCategory === 'all'
                ? 'All Professionals'
                : `${CATEGORIES.find((c) => c.id === selectedCategory)?.hebrewName} Professionals`}
            </h2>
            {filteredProfiles.length > 0 && (
              <span className="text-sm font-semibold text-gray-600">
                Showing {filteredProfiles.length} professional{filteredProfiles.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {filteredProfiles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">
                No professionals found matching your criteria
              </p>
              <p className="text-gray-500 mt-2">
                Try adjusting your filters or search terms
              </p>
            </div>
          )}
        </div>
      </main>

      <Navbar />
    </div>
  );
}
