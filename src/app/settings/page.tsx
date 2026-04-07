'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import {
  Settings,
  Bell,
  CreditCard,
  Lock,
  Eye,
  HelpCircle,
  LogOut,
  Trash2,
  ChevronRight,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';

interface SettingsData {
  name: string;
  bio: string;
  hourlyRate: number;
  availability: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  profileVisibility: boolean;
  searchVisibility: boolean;
  stripeConnected: boolean;
}

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SettingsData>({
    name: 'John Doe',
    bio: 'Senior consultant with 10+ years experience',
    hourlyRate: 150,
    availability: '9 AM - 5 PM, Mon-Fri',
    emailNotifications: true,
    pushNotifications: true,
    inAppNotifications: true,
    profileVisibility: true,
    searchVisibility: true,
    stripeConnected: true,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(settings);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSaveChanges = () => {
    setSettings(editData);
    setIsEditing(false);
    // In a real app, save to localStorage or API
  };

  const handleLogout = () => {
    localStorage.removeItem('meetwit_onboarding');
    localStorage.removeItem('meetwit_bookings');
    router.push('/');
  };

  const handleDeleteAccount = () => {
    localStorage.clear();
    router.push('/');
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="Settings" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings size={32} className="text-primary-teal" />
            <h1 className="text-3xl font-bold text-dark-text">Settings</h1>
          </div>
          <p className="text-gray-600">Manage your profile and preferences</p>
        </div>

        <div className="space-y-6">
          {/* Profile Settings */}
          <section className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                <span className="text-2xl">👤</span>
                Profile Settings
              </h2>
            </div>

            {isEditing ? (
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-dark-text mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    value={editData.name}
                    onChange={(e) =>
                      setEditData({ ...editData, name: e.target.value })
                    }
                    className="
                      w-full
                      px-4
                      py-2
                      border-2
                      border-gray-200
                      rounded-lg
                      focus:outline-none
                      focus:border-primary-teal
                    "
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-text mb-2">
                    Bio
                  </label>
                  <textarea
                    value={editData.bio}
                    onChange={(e) =>
                      setEditData({ ...editData, bio: e.target.value })
                    }
                    rows={3}
                    className="
                      w-full
                      px-4
                      py-2
                      border-2
                      border-gray-200
                      rounded-lg
                      focus:outline-none
                      focus:border-primary-teal
                    "
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-text mb-2">
                    Hourly Rate (ILS)
                  </label>
                  <input
                    type="number"
                    value={editData.hourlyRate}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        hourlyRate: parseInt(e.target.value),
                      })
                    }
                    className="
                      w-full
                      px-4
                      py-2
                      border-2
                      border-gray-200
                      rounded-lg
                      focus:outline-none
                      focus:border-primary-teal
                    "
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-dark-text mb-2">
                    Availability
                  </label>
                  <input
                    type="text"
                    value={editData.availability}
                    onChange={(e) =>
                      setEditData({ ...editData, availability: e.target.value })
                    }
                    className="
                      w-full
                      px-4
                      py-2
                      border-2
                      border-gray-200
                      rounded-lg
                      focus:outline-none
                      focus:border-primary-teal
                    "
                  />
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-gray-600 uppercase font-semibold">
                      Name
                    </p>
                    <p className="text-dark-text font-medium">{settings.name}</p>
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <p className="text-xs text-gray-600 uppercase font-semibold">
                    Bio
                  </p>
                  <p className="text-dark-text">{settings.bio}</p>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <p className="text-xs text-gray-600 uppercase font-semibold">
                    Hourly Rate
                  </p>
                  <p className="text-dark-text font-medium">
                    {settings.hourlyRate} ILS/hour
                  </p>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <p className="text-xs text-gray-600 uppercase font-semibold">
                    Availability
                  </p>
                  <p className="text-dark-text">{settings.availability}</p>
                </div>
              </div>
            )}

            {isEditing && (
              <div className="px-6 pb-6 flex gap-3">
                <button
                  onClick={() => {
                    setEditData(settings);
                    setIsEditing(false);
                  }}
                  className="
                    flex-1
                    py-2
                    px-4
                    rounded-lg
                    border-2
                    border-gray-300
                    text-dark-text
                    font-semibold
                    transition-all
                    hover:border-gray-400
                  "
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveChanges}
                  className="
                    flex-1
                    py-2
                    px-4
                    rounded-lg
                    bg-primary-teal
                    text-white
                    font-semibold
                    transition-all
                    hover:shadow-lg
                  "
                >
                  Save Changes
                </button>
              </div>
            )}

            {!isEditing && (
              <div className="px-6 pb-6">
                <button
                  onClick={() => setIsEditing(true)}
                  className="
                    w-full
                    py-2
                    px-4
                    rounded-lg
                    border-2
                    border-primary-teal
                    text-primary-teal
                    font-semibold
                    transition-all
                    hover:bg-light-bg
                  "
                >
                  Edit Profile
                </button>
              </div>
            )}
          </section>

          {/* Notification Preferences */}
          <section className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                <Bell size={24} />
                Notification Preferences
              </h2>
            </div>

            <div className="p-6 space-y-4">
              {[
                {
                  key: 'emailNotifications',
                  label: 'Email Notifications',
                  description: 'Receive updates via email',
                },
                {
                  key: 'pushNotifications',
                  label: 'Push Notifications',
                  description: 'Receive browser notifications',
                },
                {
                  key: 'inAppNotifications',
                  label: 'In-App Notifications',
                  description: 'See notifications in the app',
                },
              ].map((pref) => (
                <div
                  key={pref.key}
                  className="flex items-center justify-between py-3 border-b border-gray-200 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-dark-text">{pref.label}</p>
                    <p className="text-xs text-gray-600">{pref.description}</p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        [pref.key]: !settings[pref.key as keyof SettingsData],
                      })
                    }
                    className={`
                      relative
                      w-12
                      h-6
                      rounded-full
                      transition-colors
                      ${
                        settings[pref.key as keyof SettingsData]
                          ? 'bg-primary-teal'
                          : 'bg-gray-300'
                      }
                    `}
                  >
                    <div
                      className={`
                        absolute
                        w-5
                        h-5
                        bg-white
                        rounded-full
                        top-0.5
                        transition-transform
                        ${
                          settings[pref.key as keyof SettingsData]
                            ? 'translate-x-6'
                            : 'translate-x-0.5'
                        }
                      `}
                    />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Payment Settings */}
          <section className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                <CreditCard size={24} />
                Payment Settings
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p className="font-semibold text-dark-text">
                    Stripe Account
                  </p>
                  <p className="text-xs text-gray-600">
                    Connected account for payouts
                  </p>
                </div>
                <div className="flex items-center gap-2 text-green-600 font-semibold">
                  <Check size={20} />
                  Connected
                </div>
              </div>

              <button className="
                w-full
                flex
                items-center
                justify-between
                py-3
                px-4
                rounded-lg
                border-2
                border-gray-200
                text-dark-text
                hover:border-primary-teal
                hover:bg-light-bg
                transition-all
              ">
                <span className="font-semibold">View Payout History</span>
                <ExternalLink size={20} className="text-primary-teal" />
              </button>
            </div>
          </section>

          {/* Privacy Settings */}
          <section className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                <Eye size={24} />
                Privacy
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p className="font-semibold text-dark-text">
                    Profile Visibility
                  </p>
                  <p className="text-xs text-gray-600">
                    Allow others to see your profile
                  </p>
                </div>
                <button
                  onClick={() =>
                    setSettings({
                      ...settings,
                      profileVisibility: !settings.profileVisibility,
                    })
                  }
                  className={`
                    relative
                    w-12
                    h-6
                    rounded-full
                    transition-colors
                    ${
                      settings.profileVisibility
                        ? 'bg-primary-teal'
                        : 'bg-gray-300'
                    }
                  `}
                >
                  <div
                    className={`
                      absolute
                      w-5
                      h-5
                      bg-white
                      rounded-full
                      top-0.5
                      transition-transform
                      ${
                        settings.profileVisibility
                          ? 'translate-x-6'
                          : 'translate-x-0.5'
                      }
                    `}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-semibold text-dark-text">
                    Searchability
                  </p>
                  <p className="text-xs text-gray-600">
                    Appear in search results
                  </p>
                </div>
                <button
                  onClick={() =>
                    setSettings({
                      ...settings,
                      searchVisibility: !settings.searchVisibility,
                    })
                  }
                  className={`
                    relative
                    w-12
                    h-6
                    rounded-full
                    transition-colors
                    ${
                      settings.searchVisibility
                        ? 'bg-primary-teal'
                        : 'bg-gray-300'
                    }
                  `}
                >
                  <div
                    className={`
                      absolute
                      w-5
                      h-5
                      bg-white
                      rounded-full
                      top-0.5
                      transition-transform
                      ${
                        settings.searchVisibility
                          ? 'translate-x-6'
                          : 'translate-x-0.5'
                      }
                    `}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Security */}
          <section className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                <Lock size={24} />
                Security
              </h2>
            </div>

            <div className="p-6 space-y-3">
              <button className="
                w-full
                flex
                items-center
                justify-between
                py-3
                px-4
                rounded-lg
                border-2
                border-gray-200
                text-dark-text
                hover:border-primary-teal
                hover:bg-light-bg
                transition-all
              ">
                <span className="font-semibold">Change Password</span>
                <ChevronRight size={20} className="text-gray-400" />
              </button>

              <button className="
                w-full
                flex
                items-center
                justify-between
                py-3
                px-4
                rounded-lg
                border-2
                border-gray-200
                text-dark-text
                hover:border-primary-teal
                hover:bg-light-bg
                transition-all
              ">
                <span className="font-semibold">Two-Factor Authentication</span>
                <ChevronRight size={20} className="text-gray-400" />
              </button>

              <button className="
                w-full
                flex
                items-center
                justify-between
                py-3
                px-4
                rounded-lg
                border-2
                border-gray-200
                text-dark-text
                hover:border-primary-teal
                hover:bg-light-bg
                transition-all
              ">
                <span className="font-semibold">Active Sessions</span>
                <ChevronRight size={20} className="text-gray-400" />
              </button>
            </div>
          </section>

          {/* Support */}
          <section className="bg-white rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-dark-text flex items-center gap-2">
                <HelpCircle size={24} />
                Support
              </h2>
            </div>

            <div className="p-6 space-y-3">
              <a
                href="#"
                className="
                  w-full
                  flex
                  items-center
                  justify-between
                  py-3
                  px-4
                  rounded-lg
                  border-2
                  border-gray-200
                  text-dark-text
                  hover:border-primary-teal
                  hover:bg-light-bg
                  transition-all
                "
              >
                <span className="font-semibold">Help Center</span>
                <ChevronRight size={20} className="text-gray-400" />
              </a>

              <a
                href="#"
                className="
                  w-full
                  flex
                  items-center
                  justify-between
                  py-3
                  px-4
                  rounded-lg
                  border-2
                  border-gray-200
                  text-dark-text
                  hover:border-primary-teal
                  hover:bg-light-bg
                  transition-all
                "
              >
                <span className="font-semibold">Report an Issue</span>
                <ChevronRight size={20} className="text-gray-400" />
              </a>

              <a
                href="#"
                className="
                  w-full
                  flex
                  items-center
                  justify-between
                  py-3
                  px-4
                  rounded-lg
                  border-2
                  border-gray-200
                  text-dark-text
                  hover:border-primary-teal
                  hover:bg-light-bg
                  transition-all
                "
              >
                <span className="font-semibold">Terms of Service</span>
                <ChevronRight size={20} className="text-gray-400" />
              </a>

              <a
                href="#"
                className="
                  w-full
                  flex
                  items-center
                  justify-between
                  py-3
                  px-4
                  rounded-lg
                  border-2
                  border-gray-200
                  text-dark-text
                  hover:border-primary-teal
                  hover:bg-light-bg
                  transition-all
                "
              >
                <span className="font-semibold">Privacy Policy</span>
                <ChevronRight size={20} className="text-gray-400" />
              </a>
            </div>
          </section>

          {/* Account Actions */}
          <div className="space-y-3">
            <button
              onClick={handleLogout}
              className="
                w-full
                py-3
                px-4
                rounded-lg
                border-2
                border-primary-teal
                text-primary-teal
                font-semibold
                flex
                items-center
                justify-center
                gap-2
                transition-all
                hover:bg-light-bg
              "
            >
              <LogOut size={20} />
              Logout
            </button>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="
                w-full
                py-3
                px-4
                rounded-lg
                border-2
                border-coral
                text-coral
                font-semibold
                flex
                items-center
                justify-center
                gap-2
                transition-all
                hover:bg-red-50
              "
            >
              <Trash2 size={20} />
              Delete Account
            </button>
          </div>
        </div>
      </main>

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-3xl">⚠️</div>
              <h2 className="text-xl font-bold text-dark-text">
                Delete Account?
              </h2>
            </div>
            <p className="text-gray-600 mb-4">
              This action cannot be undone. All your data will be permanently
              deleted.
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
              <p className="text-xs text-red-800">
                <span className="font-semibold">Warning:</span> This will delete
                your profile, messages, booking history, and all associated
                data.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="
                  flex-1
                  py-2
                  px-4
                  rounded-lg
                  border-2
                  border-gray-300
                  text-dark-text
                  font-semibold
                  transition-all
                  hover:border-gray-400
                "
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="
                  flex-1
                  py-2
                  px-4
                  rounded-lg
                  bg-coral
                  text-white
                  font-semibold
                  transition-all
                  hover:shadow-lg
                "
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Navbar />
    </div>
  );
}
