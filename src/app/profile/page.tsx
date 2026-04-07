'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import PriceTag from '@/components/PriceTag';
import { Edit2, LogOut } from 'lucide-react';

interface OnboardingData {
  price: number;
  description: string;
  userType?: string;
  completedAt?: string;
}

export default function MyProfilePage() {
  const router = useRouter();
  const [userData, setUserData] = useState<OnboardingData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editPrice, setEditPrice] = useState(0);
  const [editDescription, setEditDescription] = useState('');

  useEffect(() => {
    const data = localStorage.getItem('meetwit_onboarding');
    if (data) {
      const parsed = JSON.parse(data);
      setUserData(parsed);
      setEditPrice(parsed.price);
      setEditDescription(parsed.description);
    }
  }, []);

  const handleSaveChanges = () => {
    if (userData) {
      const updated = {
        ...userData,
        price: editPrice,
        description: editDescription,
      };
      localStorage.setItem('meetwit_onboarding', JSON.stringify(updated));
      setUserData(updated);
      setIsEditing(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('meetwit_onboarding');
    localStorage.removeItem('meetwit_bookings');
    router.push('/');
  };

  if (!userData) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="MeetWit" />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <p className="text-gray-600 text-lg mb-4">
              No profile found
            </p>
            <a
              href="/onboarding"
              className="
                inline-block
                py-3
                px-6
                rounded-lg
                bg-primary-teal
                text-white
                font-semibold
              "
            >
              Complete Setup
            </a>
          </div>
        </main>
        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="MeetWit" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="text-5xl mb-4">👤</div>
              <h1 className="text-2xl font-bold text-dark-text">My Profile</h1>
              <p className="text-gray-600 text-sm">Manage your professional profile</p>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="
                p-3
                rounded-lg
                bg-light-bg
                text-primary-teal
                transition-all
                hover:bg-gray-200
                active:scale-95
              "
              aria-label="Edit profile"
            >
              <Edit2 size={20} />
            </button>
          </div>
        </div>

        {!isEditing ? (
          <>
            {/* View Mode */}
            <div className="space-y-6">
              {/* Hourly Rate Card */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <p className="text-gray-600 mb-3 font-semibold">Hourly Rate</p>
                <PriceTag price={userData.price} size="lg" />
              </div>

              {/* Bio Card */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <h2 className="text-lg font-bold text-dark-text mb-3">
                  About You
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  {userData.description}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl p-4 text-center shadow-md">
                  <p className="text-2xl font-bold text-primary-teal">0</p>
                  <p className="text-xs text-gray-600 mt-1">Meetings</p>
                </div>
                <div className="bg-white rounded-2xl p-4 text-center shadow-md">
                  <p className="text-2xl font-bold text-gold">5.0</p>
                  <p className="text-xs text-gray-600 mt-1">Rating</p>
                </div>
                <div className="bg-white rounded-2xl p-4 text-center shadow-md">
                  <p className="text-2xl font-bold text-coral">100%</p>
                  <p className="text-xs text-gray-600 mt-1">Response</p>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="
                  w-full
                  py-4
                  px-6
                  rounded-lg
                  border-2
                  border-coral
                  text-coral
                  font-semibold
                  transition-all
                  flex
                  items-center
                  justify-center
                  gap-2
                  hover:bg-red-50
                  active:scale-95
                "
              >
                <LogOut size={20} />
                Log Out
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Edit Mode */}
            <div className="space-y-6">
              {/* Edit Price */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <label className="block text-sm font-semibold text-dark-text mb-3">
                  Hourly Rate (₪)
                </label>
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(parseInt(e.target.value) || 0)}
                  className="
                    w-full
                    px-4
                    py-3
                    border-2
                    border-gray-200
                    rounded-lg
                    focus:outline-none
                    focus:border-primary-teal
                    text-dark-text
                    text-lg
                  "
                />
              </div>

              {/* Edit Description */}
              <div className="bg-white rounded-2xl p-6 shadow-md">
                <label className="block text-sm font-semibold text-dark-text mb-3">
                  About You
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="
                    w-full
                    min-h-32
                    px-4
                    py-3
                    border-2
                    border-gray-200
                    rounded-lg
                    focus:outline-none
                    focus:border-primary-teal
                    resize-none
                    text-dark-text
                  "
                />
                <p className="text-xs text-gray-500 mt-2">
                  {editDescription.length} characters
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditPrice(userData.price);
                    setEditDescription(userData.description);
                  }}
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
                    active:scale-95
                  "
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChanges}
                  className="
                    flex-1
                    py-4
                    px-6
                    rounded-lg
                    gradient-primary-coral
                    font-semibold
                    text-white
                    transition-all
                    hover:shadow-lg
                    active:scale-95
                  "
                >
                  Save Changes
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      <Navbar />
    </div>
  );
}
