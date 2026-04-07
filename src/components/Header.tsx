'use client';

import Link from 'next/link';
import NotificationBell from './NotificationBell';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export default function Header({ title = 'MeetWit', showBack = false, onBack }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBack && onBack && (
            <button
              onClick={onBack}
              className="text-primary-teal hover:bg-light-bg p-2 rounded-lg transition-colors"
              aria-label="Go back"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
          )}
          <Link href="/" className="flex items-center gap-2">
            <div className="text-2xl">💼</div>
            <h1 className="text-2xl font-bold text-primary-teal hidden sm:inline">
              {title}
            </h1>
          </Link>
        </div>
        <NotificationBell />
      </div>
    </header>
  );
}
