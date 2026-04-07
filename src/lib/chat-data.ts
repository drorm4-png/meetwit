export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
}

export interface ChatConversation {
  id: string;
  profileId: string;
  profileName: string;
  avatar: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPaid: boolean;
  bookingId: string;
  bookingStatus: 'confirmed' | 'pending' | 'completed' | 'cancelled';
}

export interface ChatDetailData {
  conversation: ChatConversation;
  messages: Message[];
  bookingInfo: {
    date: string;
    time: string;
    duration: number;
    price: number;
  };
}

// Mock chat conversations
export const mockChatConversations: ChatConversation[] = [
  {
    id: 'chat-1',
    profileId: 'prof-1',
    profileName: 'Sarah Johnson',
    avatar: '👩‍💼',
    lastMessage: 'That sounds great! Looking forward to our meeting.',
    lastMessageTime: '2 hours ago',
    unreadCount: 2,
    isPaid: true,
    bookingId: 'booking-1',
    bookingStatus: 'confirmed',
  },
  {
    id: 'chat-2',
    profileId: 'prof-2',
    profileName: 'David Chen',
    avatar: '👨‍💻',
    lastMessage: 'Can we reschedule to next week?',
    lastMessageTime: '5 hours ago',
    unreadCount: 0,
    isPaid: true,
    bookingId: 'booking-2',
    bookingStatus: 'confirmed',
  },
  {
    id: 'chat-3',
    profileId: 'prof-3',
    profileName: 'Emma Wilson',
    avatar: '👩‍🏫',
    lastMessage: 'Payment required to unlock chat',
    lastMessageTime: '1 day ago',
    unreadCount: 0,
    isPaid: false,
    bookingId: 'booking-3',
    bookingStatus: 'pending',
  },
  {
    id: 'chat-4',
    profileId: 'prof-4',
    profileName: 'Michael Brown',
    avatar: '👨‍⚖️',
    lastMessage: 'Thanks for the consultation, very helpful!',
    lastMessageTime: '3 days ago',
    unreadCount: 0,
    isPaid: true,
    bookingId: 'booking-4',
    bookingStatus: 'completed',
  },
  {
    id: 'chat-5',
    profileId: 'prof-5',
    profileName: 'Lisa Martinez',
    avatar: '👩‍🔬',
    lastMessage: 'See you tomorrow at 3 PM!',
    lastMessageTime: '1 week ago',
    unreadCount: 0,
    isPaid: true,
    bookingId: 'booking-5',
    bookingStatus: 'confirmed',
  },
];

// Mock messages for a specific conversation
export const mockChatMessages: Message[] = [
  {
    id: 'msg-1',
    senderId: 'prof-1',
    senderName: 'Sarah Johnson',
    content: "Hi! I'm looking forward to our meeting tomorrow at 3 PM.",
    timestamp: '2 hours ago',
    isOwn: false,
  },
  {
    id: 'msg-2',
    senderId: 'user-1',
    senderName: 'You',
    content: "Thanks Sarah! Me too. I've prepared some questions to discuss.",
    timestamp: '1 hour ago',
    isOwn: true,
  },
  {
    id: 'msg-3',
    senderId: 'prof-1',
    senderName: 'Sarah Johnson',
    content: "That sounds great! I'll make sure to have all the necessary materials ready.",
    timestamp: '1 hour ago',
    isOwn: false,
  },
  {
    id: 'msg-4',
    senderId: 'prof-1',
    senderName: 'Sarah Johnson',
    content: "Looking forward to our conversation!",
    timestamp: '58 minutes ago',
    isOwn: false,
  },
  {
    id: 'msg-5',
    senderId: 'user-1',
    senderName: 'You',
    content: "Perfect! See you then. 😊",
    timestamp: '45 minutes ago',
    isOwn: true,
  },
];

export function getChatConversation(id: string): ChatConversation | undefined {
  return mockChatConversations.find((conv) => conv.id === id);
}

export function getChatMessages(conversationId: string): Message[] {
  // In a real app, this would fetch messages from backend
  // For now, return mock messages for the first conversation
  if (conversationId === 'chat-1') {
    return mockChatMessages;
  }
  return [];
}

export function getAllConversations(): ChatConversation[] {
  return mockChatConversations;
}

// Get unread chat count for navbar badge
export function getUnreadChatCount(): number {
  return mockChatConversations.reduce((total, conv) => total + conv.unreadCount, 0);
}
