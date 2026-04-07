'use client';

import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getUnreadCount } from '@/lib/notifications';

export default function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUnreadCount(getUnreadCount());

    // Listen for storage changes
    const handleStorageChange = () => {
      setUnreadCount(getUnreadCount());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  if (!mounted) {
    return (
      <Link href="/notifications" className="relative p-2 hover:bg-light-bg rounded-lg transition-colors">
        <Bell size={24} className="text-dark-text" />
      </Link>
    );
  }

  return (
    <Link href="/notifications" className="relative p-2 hover:bg-light-bg rounded-lg transition-colors">
      <Bell size={24} className="text-dark-text" />
      {unreadCount > 0 && (
        <span className="absolute top-0 right-0 bg-coral text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
