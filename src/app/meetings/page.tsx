'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import { Calendar, Clock, MapPin, CheckCircle, Clock4, X } from 'lucide-react';

interface Booking {
  id: string;
  profileId: string;
  profileName: string;
  date: string;
  time: string;
  price: number;
  serviceFee: number;
  totalPrice: number;
  status: 'confirmed' | 'pending' | 'completed' | 'cancelled';
}

export default function MeetingsPage() {
  const [upcomingMeetings, setUpcomingMeetings] = useState<Booking[]>([]);
  const [pastMeetings, setPastMeetings] = useState<Booking[]>([]);
  const [cancelledMeetings, setCancelledMeetings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'cancelled'>('upcoming');
  const [showCancelModal, setShowCancelModal] = useState<string | null>(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  useEffect(() => {
    // Load bookings from localStorage
    const bookings = JSON.parse(
      localStorage.getItem('meetwit_bookings') || '[]'
    ) as Booking[];

    const today = new Date().toISOString().split('T')[0];

    const upcoming = bookings.filter((b) => b.date >= today && b.status !== 'cancelled');
    const past = bookings.filter((b) => b.date < today && b.status !== 'cancelled');
    const cancelled = bookings.filter((b) => b.status === 'cancelled');

    setUpcomingMeetings(upcoming);
    setPastMeetings(past);
    setCancelledMeetings(cancelled);
  }, []);

  const handleCancelMeeting = (meetingId: string) => {
    const bookings = JSON.parse(
      localStorage.getItem('meetwit_bookings') || '[]'
    ) as Booking[];

    const updatedBookings = bookings.map((b: Booking) =>
      b.id === meetingId ? { ...b, status: 'cancelled' as const } : b
    );

    localStorage.setItem('meetwit_bookings', JSON.stringify(updatedBookings));

    setUpcomingMeetings((prev) => prev.filter((m) => m.id !== meetingId));
    setCancelledMeetings((prev) => [
      ...prev,
      bookings.find((b: Booking) => b.id === meetingId),
    ].filter((m) => m !== undefined));

    setShowCancelModal(null);
  };

  const handleRescheduleMeeting = (meetingId: string) => {
    if (!newDate || !newTime) return;

    const bookings = JSON.parse(
      localStorage.getItem('meetwit_bookings') || '[]'
    ) as Booking[];

    const updatedBookings = bookings.map((b: Booking) =>
      b.id === meetingId ? { ...b, date: newDate, time: newTime } : b
    );

    localStorage.setItem('meetwit_bookings', JSON.stringify(updatedBookings));

    setUpcomingMeetings((prev) =>
      prev.map((m) =>
        m.id === meetingId ? { ...m, date: newDate, time: newTime } : m
      )
    );

    setShowRescheduleModal(null);
    setNewDate('');
    setNewTime('');
  };

  const timeSlots = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

  const meetings =
    activeTab === 'upcoming'
      ? upcomingMeetings
      : activeTab === 'past'
        ? pastMeetings
        : cancelledMeetings;

  const getStatusColor = (
    status: string
  ): 'text-primary-teal' | 'text-coral' | 'text-gray-500' => {
    switch (status) {
      case 'confirmed':
        return 'text-primary-teal';
      case 'pending':
        return 'text-coral';
      case 'completed':
        return 'text-gray-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle size={20} />;
      case 'pending':
        return <Clock4 size={20} />;
      case 'completed':
        return <CheckCircle size={20} />;
      default:
        return null;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmed';
      case 'pending':
        return 'Pending';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="MeetWit" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`
              px-4
              py-3
              font-semibold
              border-b-2
              transition-colors
              whitespace-nowrap
              ${
                activeTab === 'upcoming'
                  ? 'text-primary-teal border-primary-teal'
                  : 'text-gray-600 border-transparent hover:text-dark-text'
              }
            `}
          >
            Upcoming ({upcomingMeetings.length})
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`
              px-4
              py-3
              font-semibold
              border-b-2
              transition-colors
              whitespace-nowrap
              ${
                activeTab === 'past'
                  ? 'text-primary-teal border-primary-teal'
                  : 'text-gray-600 border-transparent hover:text-dark-text'
              }
            `}
          >
            Past ({pastMeetings.length})
          </button>
          <button
            onClick={() => setActiveTab('cancelled')}
            className={`
              px-4
              py-3
              font-semibold
              border-b-2
              transition-colors
              whitespace-nowrap
              ${
                activeTab === 'cancelled'
                  ? 'text-coral border-coral'
                  : 'text-gray-600 border-transparent hover:text-dark-text'
              }
            `}
          >
            Cancelled ({cancelledMeetings.length})
          </button>
        </div>

        {/* Cancellation Policy */}
        {activeTab === 'upcoming' && upcomingMeetings.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Cancellation Policy:</span> Free cancellation up to 24 hours before the meeting. Late cancellations may incur a 50% fee.
            </p>
          </div>
        )}

        {/* Meetings List */}
        {meetings.length > 0 ? (
          <div className="space-y-4">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className={`bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-all ${
                  meeting.status === 'cancelled' ? 'opacity-60' : ''
                }`}
              >
                {/* Header with Status */}
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <h3
                      className={`text-lg font-bold ${
                        meeting.status === 'cancelled'
                          ? 'text-gray-500 line-through'
                          : 'text-dark-text'
                      }`}
                    >
                      {meeting.profileName}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Meeting ID: {meeting.id.slice(0, 8)}...
                    </p>
                  </div>
                  <div
                    className={`flex items-center gap-1 font-semibold ${getStatusColor(
                      meeting.status
                    )}`}
                  >
                    {getStatusIcon(meeting.status)}
                    <span>{getStatusLabel(meeting.status)}</span>
                  </div>
                </div>

                {/* Meeting Details */}
                <div
                  className={`grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4 py-4 border-y border-gray-200 ${
                    meeting.status === 'cancelled' ? 'opacity-60' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-600">Date</p>
                      <p className="font-semibold text-dark-text text-sm">
                        {new Date(meeting.date).toLocaleDateString('he-IL', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={18} className="text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-600">Time</p>
                      <p className="font-semibold text-dark-text text-sm">
                        {meeting.time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg">💰</span>
                    <div>
                      <p className="text-xs text-gray-600">Total</p>
                      <p className="font-semibold text-primary-teal text-sm">
                        {new Intl.NumberFormat('he-IL').format(
                          meeting.totalPrice
                        )}₪
                      </p>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="text-xs text-gray-600 space-y-1 mb-4">
                  <div className="flex justify-between">
                    <span>Hourly rate</span>
                    <span>
                      {new Intl.NumberFormat('he-IL').format(meeting.price)}₪
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service fee</span>
                    <span>
                      {new Intl.NumberFormat('he-IL').format(
                        meeting.serviceFee
                      )}₪
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 flex-wrap">
                  <button
                    className="
                      flex-1
                      py-2
                      px-4
                      rounded-lg
                      border-2
                      border-primary-teal
                      text-primary-teal
                      font-semibold
                      text-sm
                      transition-all
                      hover:bg-light-bg
                      active:scale-95
                      min-w-24
                    "
                  >
                    Message
                  </button>
                  {activeTab === 'upcoming' && (
                    <>
                      <button
                        onClick={() => setShowRescheduleModal(meeting.id)}
                        className="
                          flex-1
                          py-2
                          px-4
                          rounded-lg
                          border-2
                          border-gray-300
                          text-gray-600
                          font-semibold
                          text-sm
                          transition-all
                          hover:border-primary-teal
                          hover:text-primary-teal
                          active:scale-95
                          min-w-24
                        "
                      >
                        Reschedule
                      </button>
                      <button
                        onClick={() => setShowCancelModal(meeting.id)}
                        className="
                          flex-1
                          py-2
                          px-4
                          rounded-lg
                          border-2
                          border-coral
                          text-coral
                          font-semibold
                          text-sm
                          transition-all
                          hover:bg-light-bg
                          active:scale-95
                          min-w-24
                        "
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {activeTab === 'past' && meeting.status === 'completed' && (
                    <a
                      href={`/rate/c${meeting.id}`}
                      className="
                        flex-1
                        py-2
                        px-4
                        rounded-lg
                        border-2
                        border-gold
                        text-gold
                        font-semibold
                        text-sm
                        transition-all
                        hover:bg-light-bg
                        active:scale-95
                        text-center
                        min-w-24
                      "
                    >
                      Rate Meeting
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">📅</div>
            <h3 className="text-xl font-bold text-dark-text mb-2">
              {activeTab === 'upcoming'
                ? 'No upcoming meetings'
                : activeTab === 'past'
                  ? 'No past meetings'
                  : 'No cancelled meetings'}
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'upcoming'
                ? "You haven't booked any meetings yet. Browse professionals to get started!"
                : activeTab === 'past'
                  ? 'Your past meetings will appear here.'
                  : 'You have no cancelled meetings.'}
            </p>
            {activeTab === 'upcoming' && (
              <a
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
              </a>
            )}
          </div>
        )}
      </main>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h2 className="text-xl font-bold text-dark-text mb-2">
              Cancel Meeting?
            </h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel this meeting? This action cannot be undone.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6">
              <p className="text-xs text-blue-800">
                <span className="font-semibold">Note:</span> Free cancellation up to 24 hours before. Late cancellations may incur a 50% fee.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCancelModal(null)}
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
                Keep Meeting
              </button>
              <button
                onClick={() => handleCancelMeeting(showCancelModal)}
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
                Cancel Meeting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-dark-text">
                Reschedule Meeting
              </h2>
              <button
                onClick={() => {
                  setShowRescheduleModal(null);
                  setNewDate('');
                  setNewTime('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* New Date */}
              <div>
                <label className="block text-sm font-semibold text-dark-text mb-2">
                  New Date
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="
                    w-full
                    px-4
                    py-3
                    border-2
                    border-gray-200
                    rounded-lg
                    focus:outline-none
                    focus:border-primary-teal
                    text-dark-text
                  "
                />
              </div>

              {/* New Time */}
              <div>
                <label className="block text-sm font-semibold text-dark-text mb-2">
                  New Time
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((time) => (
                    <button
                      key={time}
                      onClick={() => setNewTime(time)}
                      className={`
                        py-2
                        px-2
                        rounded-lg
                        font-semibold
                        text-sm
                        transition-all
                        ${
                          newTime === time
                            ? 'bg-primary-teal text-white'
                            : 'bg-light-bg text-dark-text border-2 border-gray-200 hover:border-primary-teal'
                        }
                      `}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowRescheduleModal(null);
                    setNewDate('');
                    setNewTime('');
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
                  onClick={() => handleRescheduleMeeting(showRescheduleModal)}
                  disabled={!newDate || !newTime}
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
                    disabled:opacity-50
                    disabled:cursor-not-allowed
                  "
                >
                  Reschedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Navbar />
    </div>
  );
}
