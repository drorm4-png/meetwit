'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import PriceTag from '@/components/PriceTag';
import { ArrowRight, Copy, Check } from 'lucide-react';

interface ProfileEditData {
  name: string;
  title: string;
  bio: string;
  price: number;
  availability: {
    [day: string]: { enabled: boolean; startTime: string; endTime: string };
  };
  categories: string[];
  socialLinks: {
    linkedin?: string;
    instagram?: string;
    website?: string;
  };
  avatar: string;
}

const DAYS_OF_WEEK = [
  { id: 'sun', name: 'Sunday', hebrew: 'ראשון' },
  { id: 'mon', name: 'Monday', hebrew: 'שני' },
  { id: 'tue', name: 'Tuesday', hebrew: 'שלישי' },
  { id: 'wed', name: 'Wednesday', hebrew: 'רביעי' },
  { id: 'thu', name: 'Thursday', hebrew: 'חמישי' },
  { id: 'fri', name: 'Friday', hebrew: 'שישי' },
  { id: 'sat', name: 'Saturday', hebrew: 'שבת' },
];

const CATEGORIES = [
  { id: 'consultant', name: 'Consultant', hebrew: 'יועץ' },
  { id: 'lawyer', name: 'Lawyer', hebrew: 'עורך דין' },
  { id: 'doctor', name: 'Doctor', hebrew: 'רופא' },
  { id: 'coach', name: 'Coach', hebrew: 'מאמן' },
  { id: 'designer', name: 'Designer', hebrew: 'מעצב' },
  { id: 'developer', name: 'Developer', hebrew: 'מפתח' },
  { id: 'therapist', name: 'Therapist', hebrew: 'מטפל' },
  { id: 'teacher', name: 'Teacher', hebrew: 'מורה' },
];

const DEFAULT_PROFILE: ProfileEditData = {
  name: 'Your Name',
  title: 'Your expertise',
  bio: 'Tell buyers about your experience and what you offer.',
  price: 150,
  availability: {
    sun: { enabled: true, startTime: '09:00', endTime: '17:00' },
    mon: { enabled: true, startTime: '09:00', endTime: '17:00' },
    tue: { enabled: true, startTime: '09:00', endTime: '17:00' },
    wed: { enabled: true, startTime: '09:00', endTime: '17:00' },
    thu: { enabled: true, startTime: '09:00', endTime: '17:00' },
    fri: { enabled: false, startTime: '09:00', endTime: '17:00' },
    sat: { enabled: false, startTime: '09:00', endTime: '17:00' },
  },
  categories: ['consultant'],
  socialLinks: {
    linkedin: '',
    instagram: '',
    website: '',
  },
  avatar: '👤',
};

export default function ProfileEditPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileEditData>(DEFAULT_PROFILE);
  const [showPreview, setShowPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('meetwit_profile_edit');
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch {
        setProfile(DEFAULT_PROFILE);
      }
    }
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem('meetwit_profile_edit', JSON.stringify(profile));
      setIsSaving(false);
      router.push('/profile');
    }, 500);
  };

  const handleCopyLink = () => {
    const username = profile.name.toLowerCase().replace(/\s+/g, '');
    const link = `https://meetwit.com/${username}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleCategory = (categoryId: string) => {
    setProfile((prev) => ({
      ...prev,
      categories: prev.categories.includes(categoryId)
        ? prev.categories.filter((c) => c !== categoryId)
        : [...prev.categories, categoryId],
    }));
  };

  const toggleDay = (day: string) => {
    setProfile((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [day]: {
          ...prev.availability[day],
          enabled: !prev.availability[day].enabled,
        },
      },
    }));
  };

  const updateTime = (day: string, timeType: 'startTime' | 'endTime', value: string) => {
    setProfile((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [day]: {
          ...prev.availability[day],
          [timeType]: value,
        },
      },
    }));
  };

  if (showPreview) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="Profile Preview" showBack={true} onBack={() => setShowPreview(false)} />

        <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full">
          {/* Preview Card */}
          <div className="bg-white rounded-2xl p-8 shadow-md">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">{profile.avatar}</div>
              <h1 className="text-3xl font-bold text-dark-text mb-1">
                {profile.name}
              </h1>
              <p className="text-primary-teal font-semibold mb-4">
                {profile.title}
              </p>
            </div>

            {/* Price */}
            <div className="text-center mb-8">
              <p className="text-gray-600 mb-2">Hourly Rate</p>
              <PriceTag price={profile.price} size="lg" />
            </div>

            {/* Bio */}
            <div className="mb-8 pb-8 border-b border-gray-200">
              <p className="text-gray-700 leading-relaxed">
                {profile.bio}
              </p>
            </div>

            {/* Categories */}
            {profile.categories.length > 0 && (
              <div className="mb-8">
                <h3 className="font-semibold text-dark-text mb-3">Expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.categories.map((catId) => {
                    const cat = CATEGORIES.find((c) => c.id === catId);
                    return cat ? (
                      <span
                        key={catId}
                        className="px-3 py-1 rounded-full bg-primary-teal text-white text-sm font-medium"
                      >
                        {cat.name}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            {/* Availability */}
            <div className="mb-8">
              <h3 className="font-semibold text-dark-text mb-3">Availability</h3>
              <div className="space-y-2">
                {DAYS_OF_WEEK.map((day) => {
                  const avail = profile.availability[day.id];
                  return (
                    <div
                      key={day.id}
                      className="flex items-center justify-between p-3 bg-light-bg rounded-lg"
                    >
                      <span className="font-medium text-dark-text">
                        {day.name}
                      </span>
                      {avail.enabled && (
                        <span className="text-sm text-gray-600">
                          {avail.startTime} - {avail.endTime}
                        </span>
                      )}
                      {!avail.enabled && (
                        <span className="text-sm text-gray-500 italic">
                          Not available
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Social Links */}
            {(profile.socialLinks.linkedin ||
              profile.socialLinks.instagram ||
              profile.socialLinks.website) && (
              <div>
                <h3 className="font-semibold text-dark-text mb-3">
                  Connect
                </h3>
                <div className="space-y-2">
                  {profile.socialLinks.linkedin && (
                    <p className="text-sm text-primary-teal hover:underline cursor-pointer">
                      LinkedIn: {profile.socialLinks.linkedin}
                    </p>
                  )}
                  {profile.socialLinks.instagram && (
                    <p className="text-sm text-primary-teal hover:underline cursor-pointer">
                      Instagram: {profile.socialLinks.instagram}
                    </p>
                  )}
                  {profile.socialLinks.website && (
                    <p className="text-sm text-primary-teal hover:underline cursor-pointer">
                      Website: {profile.socialLinks.website}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Back Button */}
          <button
            onClick={() => setShowPreview(false)}
            className="
              w-full
              mt-6
              py-4
              px-6
              rounded-lg
              bg-gray-200
              font-semibold
              text-dark-text
              transition-all
              hover:bg-gray-300
              active:scale-95
            "
          >
            Back to Editing
          </button>
        </main>

        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="Edit Profile" />

      <main className="flex-1 px-4 py-6 max-w-2xl mx-auto w-full">
        <div className="space-y-6">
          {/* Avatar Picker */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-4">
              Photo
            </label>
            <div className="flex items-center gap-4">
              <div className="text-5xl">{profile.avatar}</div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-2">
                  Choose your profile photo
                </p>
                <button
                  disabled
                  className="px-4 py-2 rounded-lg border-2 border-gray-200 text-sm font-semibold text-gray-500 cursor-not-allowed"
                >
                  Upload (Demo mode)
                </button>
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-3">
              Your Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) =>
                setProfile({ ...profile, name: e.target.value })
              }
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
              "
              placeholder="Your name"
            />
          </div>

          {/* Title/Expertise */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-3">
              Title / Expertise
            </label>
            <input
              type="text"
              value={profile.title}
              onChange={(e) =>
                setProfile({ ...profile, title: e.target.value })
              }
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
              "
              placeholder="e.g., Senior Software Engineer, Business Coach"
            />
          </div>

          {/* Bio */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-3">
              About You
            </label>
            <textarea
              value={profile.bio}
              onChange={(e) =>
                setProfile({ ...profile, bio: e.target.value })
              }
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
              placeholder="Tell buyers about your experience..."
            />
            <p className="text-xs text-gray-500 mt-2">
              {profile.bio.length} characters
            </p>
          </div>

          {/* Hourly Rate */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-4">
              Hourly Rate (₪)
            </label>
            <div className="flex gap-4 items-start">
              <div className="flex-1">
                <input
                  type="range"
                  min="10"
                  max="2000"
                  value={profile.price}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      price: parseInt(e.target.value),
                    })
                  }
                  className="w-full accent-primary-teal"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>10₪</span>
                  <span>2000₪</span>
                </div>
              </div>
              <div className="text-right">
                <PriceTag price={profile.price} size="md" />
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-4">
              Areas of Expertise
            </label>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => toggleCategory(cat.id)}
                  className={`
                    px-4
                    py-2
                    rounded-lg
                    font-medium
                    text-sm
                    transition-all
                    ${
                      profile.categories.includes(cat.id)
                        ? 'bg-primary-teal text-white'
                        : 'bg-light-bg text-dark-text border-2 border-gray-200 hover:border-primary-teal'
                    }
                  `}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-4">
              Weekly Availability
            </label>
            <div className="space-y-3">
              {DAYS_OF_WEEK.map((day) => {
                const avail = profile.availability[day.id];
                return (
                  <div key={day.id} className="space-y-2">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={avail.enabled}
                        onChange={() => toggleDay(day.id)}
                        className="w-5 h-5 accent-primary-teal cursor-pointer"
                      />
                      <label className="flex-1 font-medium text-dark-text cursor-pointer">
                        {day.name}
                      </label>
                    </div>
                    {avail.enabled && (
                      <div className="pl-8 flex gap-2 items-center">
                        <input
                          type="time"
                          value={avail.startTime}
                          onChange={(e) =>
                            updateTime(day.id, 'startTime', e.target.value)
                          }
                          className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-teal"
                        />
                        <span className="text-gray-500">to</span>
                        <input
                          type="time"
                          value={avail.endTime}
                          onChange={(e) =>
                            updateTime(day.id, 'endTime', e.target.value)
                          }
                          className="px-3 py-2 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-teal"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-4">
              Social Links (Optional)
            </label>
            <div className="space-y-3">
              <input
                type="url"
                value={profile.socialLinks.linkedin || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: {
                      ...profile.socialLinks,
                      linkedin: e.target.value,
                    },
                  })
                }
                placeholder="LinkedIn URL"
                className="
                  w-full
                  px-4
                  py-3
                  border-2
                  border-gray-200
                  rounded-lg
                  focus:outline-none
                  focus:border-primary-teal
                  text-sm
                  text-dark-text
                "
              />
              <input
                type="url"
                value={profile.socialLinks.instagram || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: {
                      ...profile.socialLinks,
                      instagram: e.target.value,
                    },
                  })
                }
                placeholder="Instagram URL"
                className="
                  w-full
                  px-4
                  py-3
                  border-2
                  border-gray-200
                  rounded-lg
                  focus:outline-none
                  focus:border-primary-teal
                  text-sm
                  text-dark-text
                "
              />
              <input
                type="url"
                value={profile.socialLinks.website || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    socialLinks: {
                      ...profile.socialLinks,
                      website: e.target.value,
                    },
                  })
                }
                placeholder="Website URL"
                className="
                  w-full
                  px-4
                  py-3
                  border-2
                  border-gray-200
                  rounded-lg
                  focus:outline-none
                  focus:border-primary-teal
                  text-sm
                  text-dark-text
                "
              />
            </div>
          </div>

          {/* Your MeetWit Link */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <label className="block text-sm font-semibold text-dark-text mb-3">
              Your MeetWit Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={`meetwit.com/${profile.name.toLowerCase().replace(/\s+/g, '')}`}
                disabled
                className="
                  flex-1
                  px-4
                  py-3
                  border-2
                  border-gray-200
                  rounded-lg
                  bg-light-bg
                  text-gray-600
                  text-sm
                "
              />
              <button
                onClick={handleCopyLink}
                className={`
                  p-3
                  rounded-lg
                  transition-all
                  ${
                    copied
                      ? 'bg-green-100 text-green-600'
                      : 'bg-light-bg text-primary-teal hover:bg-gray-200'
                  }
                `}
              >
                {copied ? <Check size={20} /> : <Copy size={20} />}
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => router.back()}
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
              onClick={() => setShowPreview(true)}
              className="
                flex-1
                py-4
                px-6
                rounded-lg
                border-2
                border-primary-teal
                font-semibold
                text-primary-teal
                transition-all
                hover:bg-primary-teal
                hover:text-white
                active:scale-95
              "
            >
              Preview
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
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
                disabled:opacity-50
                flex
                items-center
                justify-center
                gap-2
              "
            >
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
              {!isSaving && <ArrowRight size={20} />}
            </button>
          </div>
        </div>
      </main>

      <Navbar />
    </div>
  );
}
