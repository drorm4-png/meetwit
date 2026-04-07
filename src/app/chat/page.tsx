'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import { getAllConversations, ChatConversation } from '@/lib/chat-data';
import { Lock, MessageSquare } from 'lucide-react';

export default function ChatListPage() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const chats = getAllConversations();
    setConversations(chats);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="MeetWit" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare size={32} className="text-primary-teal" />
            <h1 className="text-3xl font-bold text-dark-text">Messages</h1>
          </div>
          <p className="text-gray-600">
            {conversations.length} conversation{conversations.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Empty State */}
        {conversations.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-bold text-dark-text mb-2">
              No messages yet
            </h3>
            <p className="text-gray-600 mb-6">
              Book a meeting with a professional to start messaging.
            </p>
            <Link
              href="/browse"
              className="
                inline-block
                py-3
                px-6
                rounded-lg
                bg-primary-teal
                text-white
                font-semibold
                transition-all
                hover:shadow-lg
                active:scale-95
              "
            >
              Browse Professionals
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conversation) => (
              <Link
                key={conversation.id}
                href={conversation.isPaid ? `/chat/${conversation.id}` : '#'}
                className={`
                  block
                  bg-white
                  rounded-2xl
                  p-4
                  shadow-md
                  transition-all
                  ${
                    conversation.isPaid
                      ? 'hover:shadow-lg cursor-pointer'
                      : 'cursor-not-allowed opacity-75'
                  }
                `}
                onClick={(e) => {
                  if (!conversation.isPaid) {
                    e.preventDefault();
                  }
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="text-4xl flex-shrink-0">{conversation.avatar}</div>

                  {/* Message Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-lg font-bold text-dark-text">
                        {conversation.profileName}
                      </h3>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        {conversation.lastMessageTime}
                      </span>
                    </div>

                    {/* Last Message Preview */}
                    <p
                      className={`
                        text-sm
                        truncate
                        ${
                          conversation.isPaid
                            ? 'text-gray-600'
                            : 'text-gray-500 italic'
                        }
                      `}
                    >
                      {conversation.lastMessage}
                    </p>

                    {/* Status and Unread Count */}
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={`
                          text-xs
                          font-semibold
                          px-2
                          py-1
                          rounded-full
                          ${
                            conversation.bookingStatus === 'confirmed'
                              ? 'bg-green-100 text-green-800'
                              : conversation.bookingStatus === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : conversation.bookingStatus === 'completed'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-800'
                          }
                        `}
                      >
                        {conversation.bookingStatus === 'confirmed'
                          ? '✓ Confirmed'
                          : conversation.bookingStatus === 'pending'
                            ? '⏳ Pending'
                            : conversation.bookingStatus === 'completed'
                              ? '✓ Completed'
                              : 'Cancelled'}
                      </span>

                      {!conversation.isPaid && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-coral">
                          <Lock size={14} />
                          Payment required
                        </span>
                      )}

                      {conversation.isPaid && conversation.unreadCount > 0 && (
                        <span className="ml-auto bg-primary-teal text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
                          {conversation.unreadCount > 9
                            ? '9+'
                            : conversation.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Payment Notice */}
        {conversations.some((c) => !c.isPaid) && (
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-4">
            <h4 className="font-semibold text-blue-900 mb-2">
              Chat requires advance payment
            </h4>
            <p className="text-sm text-blue-800">
              Complete payment to unlock messaging with professionals. Payment is required before your scheduled meeting to ensure both parties are committed.
            </p>
          </div>
        )}
      </main>

      <Navbar />
    </div>
  );
}
