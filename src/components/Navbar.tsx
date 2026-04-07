'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Calendar, User, Bell, Star, MessageSquare } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getUnreadCount } from '@/lib/notifications';
import { getUnreadChatCount } from '@/lib/chat-data';

export default function Navbar() {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setUnreadCount(getUnreadCount());
    setUnreadChatCount(getUnreadChatCount());

    const handleStorageChange = () => {
      setUnreadCount(getUnreadCount());
      setUnreadChatCount(getUnreadChatCount());
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const isActive = (path: string) => {
    return pathname?.startsWith(path);
  };

  const navItems = [
    {
      label: 'Browse',
      hebrewLabel: 'עיון',
      href: '/browse',
      icon: Compass,
    },
    {
      label: 'Chat',
      hebrewLabel: 'הודעות',
      href: '/chat',
      icon: MessageSquare,
      badge: mounted && unreadChatCount > 0 ? unreadChatCount : undefined,
    },
    {
      label: 'Meetings',
      hebrewLabel: 'פגישות',
      href: '/meetings',
      icon: Calendar,
    },
    {
      label: 'Ratings',
      hebrewLabel: 'דירוגים',
      href: '/ratings',
      icon: Star,
    },
    {
      label: 'Notifications',
      hebrewLabel: 'התראות',
      href: '/notifications',
      icon: Bell,
      badge: mounted && unreadCount > 0 ? unreadCount : undefined,
    },
    {
      label: 'Profile',
      hebrewLabel: 'פרופיל',
      href: '/profile',
      icon: User,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="max-w-6xl mx-auto px-0">
        <div className="flex items-center justify-around">
          {navItems.map((item: any) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex-1
                  flex
                  flex-col
                  items-center
                  justify-center
                  py-3
                  px-4
                  transition-colors
                  border-t-2
                  relative
                  ${
                    active
                      ? 'border-primary-teal text-primary-teal'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }
                `}
              >
                <Icon size={24} />
                {item.badge && (
                  <span className="absolute top-1 right-1 bg-coral text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
                <span className="text-xs mt-1 font-medium">{item.hebrewLabel}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
