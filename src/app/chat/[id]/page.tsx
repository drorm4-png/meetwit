'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import {
  getChatConversation,
  getChatMessages,
  ChatConversation,
  Message,
} from '@/lib/chat-data';
import { Calendar, Clock, Send } from 'lucide-react';

export default function ChatDetailPage() {
  const params = useParams();
  const chatId = params.id as string;

  const [conversation, setConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const conv = getChatConversation(chatId);
    if (conv) {
      setConversation(conv);
      const msgs = getChatMessages(chatId);
      setMessages(msgs);
    }
  }, [chatId]);

  const handleSendMessage = () => {
    if (!inputValue.trim() || !conversation) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderId: 'user-1',
      senderName: 'You',
      content: inputValue.trim(),
      timestamp: 'now',
      isOwn: true,
    };

    setMessages([...messages, newMessage]);
    setInputValue('');

    // Simulate typing indicator and response
    setIsTyping(true);
    setTimeout(() => {
      const response: Message = {
        id: `msg-${Date.now() + 1}`,
        senderId: conversation.profileId,
        senderName: conversation.profileName,
        content: "Thanks for your message! I'll respond soon.",
        timestamp: 'now',
        isOwn: false,
      };
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 2000);
  };

  if (!mounted || !conversation) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="MeetWit" />
        <main className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading...</p>
        </main>
        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      {/* Header with Meeting Info */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <Header title={conversation.profileName} showBack />

        {/* Meeting Info Bar */}
        <div className="border-t border-gray-200 bg-light-bg px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <Calendar size={16} className="text-primary-teal" />
              <span>Tomorrow, 3:00 PM</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Clock size={16} className="text-primary-teal" />
              <span>1 hour</span>
            </div>
            <div className="flex items-center gap-2 text-primary-teal font-semibold">
              <span>💰</span>
              <span>150 ILS</span>
            </div>
            <span
              className="
                ml-auto
                text-xs
                font-semibold
                px-3
                py-1
                rounded-full
                bg-green-100
                text-green-800
              "
            >
              ✓ Confirmed
            </span>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <main className="flex-1 overflow-y-auto px-4 py-6 max-w-4xl mx-auto w-full">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-xs
                  lg:max-w-md
                  px-4
                  py-3
                  rounded-2xl
                  ${
                    message.isOwn
                      ? 'bg-primary-teal text-white rounded-br-none'
                      : 'bg-white text-dark-text border-2 border-gray-200 rounded-bl-none'
                  }
                `}
              >
                <p className="text-sm">{message.content}</p>
                <p
                  className={`
                    text-xs
                    mt-2
                    ${message.isOwn ? 'text-teal-100' : 'text-gray-500'}
                  `}
                >
                  {message.timestamp}
                </p>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border-2 border-gray-200 px-4 py-3 rounded-2xl rounded-bl-none flex gap-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-4 py-4 max-w-4xl mx-auto w-full">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type your message..."
            className="
              flex-1
              px-4
              py-3
              border-2
              border-gray-200
              rounded-lg
              focus:outline-none
              focus:border-primary-teal
              text-dark-text
              placeholder-gray-400
            "
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim()}
            className="
              p-3
              rounded-lg
              bg-primary-teal
              text-white
              transition-all
              hover:shadow-lg
              active:scale-95
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        </div>
      </div>

      <Navbar />
    </div>
  );
}
