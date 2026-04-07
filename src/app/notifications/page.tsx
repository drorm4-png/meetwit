'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import {
  Notification,
  getNotifications,
  generateMockNotifications,
  markAsRead,
  markAllAsRead,
} from '@/lib/notifications';
import { Bell, CheckCheck } from 'lucide-react';

const NOTIFICATION_TYPE_ICONS: Record<string, string> = {
  booking_confirmed: '✓',
  booking_request: '📅',
  meeting_reminder: '⏰',
  rating_received: '⭐',
  rating_revealed: '🔓',
  payment_received: '💰',
  meeting_cancelled: '❌',
};

function getTimeAgo(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const secondsAgo = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (secondsAgo < 60) return 'Just now';
  if (secondsAgo < 3600) return `${Math.floor(secondsAgo / 60)} min ago`;
  if (secondsAgo < 86400) return `${Math.floor(secondsAgo / 3600)} hour${Math.floor(secondsAgo / 3600) > 1 ? 's' : ''} ago`;

  const daysAgo = Math.floor(secondsAgo / 86400);
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < 7) return `${daysAgo} days ago`;

  return date.toLocaleDateString();
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);

    let allNotifications = getNotifications();

    // If no notifications exist, generate mock ones
    if (allNotifications.length === 0) {
      const mockNotifications = generateMockNotifications();
      mockNotifications.forEach((n) => {
        localStorage.setItem(
          'meetwit_notifications',
          JSON.stringify(mockNotifications)
        );
      });
      allNotifications = mockNotifications;
    }

    // Sort by newest first
    allNotifications.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    setNotifications(allNotifications);
  }, []);

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notification.id ? { ...n, read: true } : n
        )
      );
    }

    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!mounted) {
    return (
      <div className="bg-light-bg min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light-bg min-h-screen pb-24">
      <Header title="Notifications" />

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header with Mark All as Read */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-dark-text">
            Notifications {unreadCount > 0 && <span className="text-sm text-gray-500">({unreadCount} new)</span>}
          </h1>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-teal text-white hover:bg-opacity-90 transition-all text-sm font-medium"
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          )}
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No notifications yet</p>
            <p className="text-gray-400 text-sm mt-2">
              We'll notify you about bookings, ratings, and other updates
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <button
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`
                  w-full
                  text-left
                  p-4
                  rounded-lg
                  border-l-4
                  transition-all
                  active:scale-98
                  ${
                    notification.read
                      ? 'bg-white border-l-gray-200 hover:bg-gray-50'
                      : 'bg-white border-l-primary-teal hover:bg-teal-50'
                  }
                `}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="text-3xl flex-shrink-0 mt-1">
                    {NOTIFICATION_TYPE_ICONS[notification.type] || '📢'}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-dark-text text-base leading-snug">
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary-teal rounded-full flex-shrink-0 mt-2" />
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <time className="text-gray-400 text-xs mt-2 block">
                      {getTimeAgo(notification.createdAt)}
                    </time>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <Navbar />
    </div>
  );
}
