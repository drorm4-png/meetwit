'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import PriceTag from '@/components/PriceTag';
import { Calendar, DollarSign, Star, Share2, Copy, Check, TrendingUp, Users, Clock } from 'lucide-react';

interface UpcomingMeeting {
  id: string;
  buyerName: string;
  buyerAvatar: string;
  date: string;
  time: string;
  price: number;
}

interface RecentRating {
  id: string;
  buyerName: string;
  rating: number;
  comment: string;
  date: string;
  avatar: string;
}

interface DashboardData {
  thisMonth: number;
  totalEarned: number;
  pendingPayout: number;
  profileCompleteness: number;
  totalMeetings: number;
  averageRating: number;
  responseRate: number;
  upcomingMeetings: UpcomingMeeting[];
  recentRatings: RecentRating[];
}

const DEFAULT_DASHBOARD: DashboardData = {
  thisMonth: 2850,
  totalEarned: 18450,
  pendingPayout: 750,
  profileCompleteness: 75,
  totalMeetings: 42,
  averageRating: 4.8,
  responseRate: 96,
  upcomingMeetings: [
    {
      id: '1',
      buyerName: 'Yosef Epstein',
      buyerAvatar: '👨',
      date: '2024-04-15',
      time: '14:00',
      price: 250,
    },
    {
      id: '2',
      buyerName: 'Miriam Shalom',
      buyerAvatar: '👩',
      date: '2024-04-16',
      time: '10:30',
      price: 200,
    },
    {
      id: '3',
      buyerName: 'Itay Moran',
      buyerAvatar: '👨',
      date: '2024-04-17',
      time: '16:00',
      price: 300,
    },
    {
      id: '4',
      buyerName: 'Limor Edri',
      buyerAvatar: '👩',
      date: '2024-04-18',
      time: '11:00',
      price: 250,
    },
    {
      id: '5',
      buyerName: 'Gal Nir',
      buyerAvatar: '👨',
      date: '2024-04-19',
      time: '15:30',
      price: 180,
    },
  ],
  recentRatings: [
    {
      id: '1',
      buyerName: 'Yosef Epstein',
      avatar: '👨',
      rating: 5,
      comment: 'Excellent mentor! Very helpful.',
      date: '2024-04-10',
    },
    {
      id: '2',
      buyerName: 'Miriam Shalom',
      avatar: '👩',
      rating: 5,
      comment: 'Amazing! Answered all my questions.',
      date: '2024-04-08',
    },
    {
      id: '3',
      buyerName: 'Itay Moran',
      avatar: '👨',
      rating: 4,
      comment: 'Great insights on strategy.',
      date: '2024-04-05',
    },
  ],
};

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData>(DEFAULT_DASHBOARD);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('meetwit_dashboard');
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch {
        setData(DEFAULT_DASHBOARD);
      }
    }
  }, []);

  const handleCopyLink = () => {
    const username = 'your-username'; // In real app, would come from user profile
    const link = `https://meetwit.com/${username}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    const username = 'your-username';
    const link = `https://meetwit.com/${username}`;
    if (navigator.share) {
      navigator.share({
        title: 'MeetWit Profile',
        text: 'Check out my MeetWit profile!',
        url: link,
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="Dashboard" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        <div className="space-y-6">
          {/* Welcome Section */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h1 className="text-2xl font-bold text-dark-text mb-2">
              Welcome back! 👋
            </h1>
            <p className="text-gray-600">
              Here's your performance overview this month
            </p>
          </div>

          {/* Earnings Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* This Month */}
            <div className="bg-gradient-to-br from-primary-teal to-teal-600 rounded-2xl p-6 text-white shadow-md">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-teal-100 text-sm font-semibold">
                    This Month
                  </p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-bold">
                      {data.thisMonth}
                    </span>
                    <span className="text-lg">₪</span>
                  </div>
                </div>
                <DollarSign size={28} className="opacity-80" />
              </div>
              <p className="text-teal-100 text-xs">
                From {data.upcomingMeetings.length} upcoming meetings
              </p>
            </div>

            {/* Total Earned */}
            <div className="bg-gradient-to-br from-gold to-yellow-500 rounded-2xl p-6 text-white shadow-md">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-yellow-100 text-sm font-semibold">
                    Total Earned
                  </p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-bold">
                      {data.totalEarned}
                    </span>
                    <span className="text-lg">₪</span>
                  </div>
                </div>
                <TrendingUp size={28} className="opacity-80" />
              </div>
              <p className="text-yellow-100 text-xs">
                Since you joined MeetWit
              </p>
            </div>

            {/* Pending Payout */}
            <div className="bg-gradient-to-br from-rose to-pink-500 rounded-2xl p-6 text-white shadow-md">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-pink-100 text-sm font-semibold">
                    Pending Payout
                  </p>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-bold">
                      {data.pendingPayout}
                    </span>
                    <span className="text-lg">₪</span>
                  </div>
                </div>
                <Clock size={28} className="opacity-80" />
              </div>
              <p className="text-pink-100 text-xs">
                Transfers every Friday
              </p>
            </div>
          </div>

          {/* Profile Completeness */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h2 className="text-lg font-bold text-dark-text mb-4">
              Profile Completeness
            </h2>
            <div className="space-y-3">
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-primary-teal to-teal-500 h-full transition-all"
                  style={{ width: `${data.profileCompleteness}%` }}
                />
              </div>
              <p className="text-sm text-gray-600">
                {data.profileCompleteness}% complete
              </p>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Complete your profile to attract more buyers and increase bookings.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h2 className="text-lg font-bold text-dark-text mb-4">
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Link
                href="/profile/edit"
                className="
                  p-4
                  rounded-lg
                  bg-light-bg
                  text-center
                  font-semibold
                  text-primary-teal
                  hover:bg-gray-200
                  transition-all
                  active:scale-95
                "
              >
                ✏️ Edit Profile
              </Link>
              <button
                className="
                  p-4
                  rounded-lg
                  bg-light-bg
                  text-center
                  font-semibold
                  text-primary-teal
                  hover:bg-gray-200
                  transition-all
                  active:scale-95
                "
              >
                📅 Set Availability
              </button>
              <button
                onClick={handleShare}
                className="
                  p-4
                  rounded-lg
                  bg-light-bg
                  text-center
                  font-semibold
                  text-primary-teal
                  hover:bg-gray-200
                  transition-all
                  active:scale-95
                "
              >
                🔗 Share Profile
              </button>
            </div>
          </div>

          {/* Your MeetWit Link */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <h2 className="text-lg font-bold text-dark-text mb-4">
              Your MeetWit Link
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value="meetwit.com/your-username"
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
              <button
                onClick={handleShare}
                className="
                  p-3
                  rounded-lg
                  bg-light-bg
                  text-primary-teal
                  hover:bg-gray-200
                  transition-all
                "
              >
                <Share2 size={20} />
              </button>
            </div>
          </div>

          {/* Upcoming Meetings */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-dark-text flex items-center gap-2">
                <Calendar size={20} className="text-primary-teal" />
                Upcoming Meetings
              </h2>
              <span className="text-sm font-semibold text-primary-teal bg-light-bg px-3 py-1 rounded-full">
                Next 5
              </span>
            </div>
            <div className="space-y-3">
              {data.upcomingMeetings.map((meeting) => (
                <div
                  key={meeting.id}
                  className="p-4 bg-light-bg rounded-lg flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="text-2xl">{meeting.buyerAvatar}</div>
                    <div className="flex-1">
                      <p className="font-semibold text-dark-text">
                        {meeting.buyerName}
                      </p>
                      <p className="text-xs text-gray-600">
                        {formatDate(meeting.date)} at{' '}
                        {formatTime(meeting.time)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <PriceTag price={meeting.price} size="sm" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-4 text-center shadow-md">
              <p className="text-3xl font-bold text-primary-teal">
                {data.totalMeetings}
              </p>
              <p className="text-xs text-gray-600 mt-2">Total Meetings</p>
            </div>
            <div className="bg-white rounded-2xl p-4 text-center shadow-md">
              <div className="flex items-center justify-center gap-1">
                <span className="text-3xl font-bold text-gold">
                  {data.averageRating}
                </span>
                <Star size={20} className="text-gold" />
              </div>
              <p className="text-xs text-gray-600 mt-2">Avg Rating</p>
            </div>
            <div className="bg-white rounded-2xl p-4 text-center shadow-md">
              <p className="text-3xl font-bold text-rose">
                {data.responseRate}%
              </p>
              <p className="text-xs text-gray-600 mt-2">Response Rate</p>
            </div>
          </div>

          {/* Recent Ratings */}
          <div className="bg-white rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-dark-text flex items-center gap-2">
                <Star size={20} className="text-gold" />
                Recent Ratings
              </h2>
              <Link
                href="/ratings"
                className="text-sm text-primary-teal font-semibold hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="space-y-4">
              {data.recentRatings.map((rating) => (
                <div key={rating.id} className="pb-4 border-b border-gray-200 last:border-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{rating.avatar}</span>
                      <div>
                        <p className="font-semibold text-dark-text">
                          {rating.buyerName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(rating.date)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rating.rating }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className="fill-gold text-gold"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 italic">
                    "{rating.comment}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Navbar />
    </div>
  );
}
