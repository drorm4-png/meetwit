export type NotificationType =
  | 'booking_confirmed'
  | 'booking_request'
  | 'meeting_reminder'
  | 'rating_received'
  | 'rating_revealed'
  | 'payment_received'
  | 'meeting_cancelled';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  actionUrl?: string;
  avatar?: string;
}

const STORAGE_KEY = 'meetwit_notifications';

export function getNotifications(): Notification[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function addNotification(n: Omit<Notification, 'id' | 'createdAt' | 'read'>): void {
  if (typeof window === 'undefined') return;

  const notifications = getNotifications();
  const newNotification: Notification = {
    ...n,
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    read: false,
  };

  notifications.push(newNotification);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
}

export function markAsRead(id: string): void {
  if (typeof window === 'undefined') return;

  const notifications = getNotifications();
  const notification = notifications.find((n) => n.id === id);
  if (notification) {
    notification.read = true;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }
}

export function markAllAsRead(): void {
  if (typeof window === 'undefined') return;

  const notifications = getNotifications();
  notifications.forEach((n) => {
    n.read = true;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
}

export function getUnreadCount(): number {
  const notifications = getNotifications();
  return notifications.filter((n) => !n.read).length;
}

export function generateMockNotifications(): Notification[] {
  const now = new Date();

  const mockNotifications: Notification[] = [
    {
      id: 'notif_1',
      type: 'booking_confirmed',
      title: 'Meeting Confirmed',
      message: 'Your meeting with David Cohen on April 15 at 2:00 PM has been confirmed.',
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      read: true,
      actionUrl: '/meetings',
      avatar: '👨‍💼',
    },
    {
      id: 'notif_2',
      type: 'booking_request',
      title: 'New Booking Request',
      message: 'Someone wants to book a meeting with you for 45 minutes at $150.',
      createdAt: new Date(now.getTime() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
      read: true,
      actionUrl: '/meetings',
      avatar: '📅',
    },
    {
      id: 'notif_3',
      type: 'meeting_reminder',
      title: 'Upcoming Meeting',
      message: 'Your meeting with Michael Israeli starts in 1 hour. Join the video call.',
      createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
      read: false,
      actionUrl: '/meetings',
      avatar: '⏰',
    },
    {
      id: 'notif_4',
      type: 'rating_received',
      title: 'You Received a Rating',
      message: 'Sarah Levi gave you a 5-star rating: "Excellent legal advice on our contracts."',
      createdAt: new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      read: false,
      actionUrl: '/profile',
      avatar: '⭐',
    },
    {
      id: 'notif_5',
      type: 'payment_received',
      title: 'Payment Received',
      message: 'You received $250 from your meeting with David Cohen.',
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      read: true,
      actionUrl: '/meetings',
      avatar: '💰',
    },
    {
      id: 'notif_6',
      type: 'rating_revealed',
      title: 'Rating Revealed',
      message: 'Michael Israeli\'s rating of your meeting is now visible: 4.8 stars.',
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      read: true,
      actionUrl: '/profile',
      avatar: '🔓',
    },
    {
      id: 'notif_7',
      type: 'meeting_cancelled',
      title: 'Meeting Cancelled',
      message: 'Your meeting with Nina Goldstein on April 10 has been cancelled.',
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
      read: true,
      actionUrl: '/meetings',
      avatar: '❌',
    },
    {
      id: 'notif_8',
      type: 'booking_confirmed',
      title: 'Meeting Confirmed',
      message: 'Your meeting with Rachel Katz on April 22 at 10:00 AM has been confirmed.',
      createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
      read: true,
      actionUrl: '/meetings',
      avatar: '👩‍💻',
    },
    {
      id: 'notif_9',
      type: 'payment_received',
      title: 'Payment Received',
      message: 'You received $180 from your meeting with Michael Israeli.',
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      read: true,
      actionUrl: '/meetings',
      avatar: '💰',
    },
  ];

  return mockNotifications;
}
