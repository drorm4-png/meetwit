'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import PriceTag from '@/components/PriceTag';
import PaymentForm from '@/components/PaymentForm';
import { getProfileById } from '@/lib/mock-data';
import { Calendar, Clock, CheckCircle2, ChevronLeft } from 'lucide-react';
import React from 'react';

export default function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [stage, setStage] = useState<'booking' | 'payment' | 'confirmation'>('booking');
  const [transactionId, setTransactionId] = useState('');

  React.useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  const profile = id ? getProfileById(id) : null;

  if (!profile) {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col items-center justify-center">
        <Header title="MeetWit" />
        <p className="text-gray-600">Professional not found</p>
      </div>
    );
  }

  const serviceFeePercent = 0.15;
  const serviceFee = Math.round(profile.price * serviceFeePercent);
  const totalPrice = profile.price + serviceFee;

  const timeSlots = [
    '09:00',
    '10:00',
    '11:00',
    '14:00',
    '15:00',
    '16:00',
    '17:00',
  ];

  const handleContinueToPayment = () => {
    if (!selectedDate || !selectedTime) return;
    setStage('payment');
  };

  const handlePaymentSuccess = (txId: string) => {
    // Save booking to localStorage after payment
    const booking = {
      id: Math.random().toString(36).substr(2, 9),
      profileId: profile.id,
      profileName: profile.name,
      date: selectedDate,
      time: selectedTime,
      price: profile.price,
      serviceFee,
      totalPrice,
      bookedAt: new Date().toISOString(),
      status: 'confirmed',
      transactionId: txId,
    };
    const bookings = JSON.parse(
      localStorage.getItem('meetwit_bookings') || '[]'
    );
    bookings.push(booking);
    localStorage.setItem('meetwit_bookings', JSON.stringify(bookings));

    setTransactionId(txId);
    setStage('confirmation');
  };

  const handleDone = () => {
    router.push('/meetings');
  };

  if (stage === 'payment') {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="MeetWit" />

        <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
          {/* Back Button */}
          <button
            onClick={() => setStage('booking')}
            className="flex items-center gap-2 text-primary-teal font-semibold mb-6 hover:gap-3 transition-all"
          >
            <ChevronLeft size={20} />
            Back to Booking
          </button>

          {/* Professional Info */}
          <div className="bg-white rounded-2xl p-6 mb-6 shadow-md flex items-center gap-4">
            <div className="text-5xl">{profile.avatar}</div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-dark-text">
                {profile.name}
              </h1>
              <p className="text-gray-600">{profile.hebrewName}</p>
              <div className="text-sm text-gray-600 mt-2">
                <p>
                  {new Date(selectedDate).toLocaleDateString('he-IL', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}{' '}
                  at {selectedTime}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <PaymentForm
            amount={totalPrice}
            onPaymentSuccess={() => handlePaymentSuccess(
              `TXN-${Date.now()}-${Math.random()
                .toString(36)
                .substr(2, 9)
                .toUpperCase()}`
            )}
            onCancel={() => setStage('booking')}
          />
        </main>

        <Navbar />
      </div>
    );
  }

  if (stage === 'confirmation') {
    return (
      <div className="min-h-screen bg-light-bg flex flex-col pb-24">
        <Header title="MeetWit" />

        <main className="flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-2xl text-center">
            {/* Success Icon */}
            <div className="text-6xl mb-6">✓</div>

            <h1 className="text-3xl font-bold text-dark-text mb-2">
              Booking Confirmed!
            </h1>
            <p className="text-gray-600 mb-8">
              Your meeting with {profile.name} is confirmed
            </p>

            {/* Booking Details */}
            <div className="bg-white rounded-2xl p-8 mb-8 shadow-md text-left">
              {/* Professional Info */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                <div className="text-5xl">{profile.avatar}</div>
                <div>
                  <h2 className="font-bold text-lg text-dark-text">
                    {profile.name}
                  </h2>
                  <p className="text-gray-600">{profile.hebrewName}</p>
                </div>
              </div>

              {/* Meeting Details */}
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <Calendar size={20} className="text-primary-teal" />
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-semibold text-dark-text">
                      {new Date(selectedDate).toLocaleDateString('he-IL', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={20} className="text-primary-teal" />
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="font-semibold text-dark-text">
                      {selectedTime}
                    </p>
                  </div>
                </div>
              </div>

              {/* Price Summary */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Hourly rate</span>
                  <span className="font-semibold">
                    {new Intl.NumberFormat('he-IL').format(profile.price)}₪
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Service fee (15%)</span>
                  <span className="font-semibold">
                    {new Intl.NumberFormat('he-IL').format(serviceFee)}₪
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-gray-200 text-lg font-bold text-primary-teal">
                  <span>Total</span>
                  <span>
                    {new Intl.NumberFormat('he-IL').format(totalPrice)}₪
                  </span>
                </div>
              </div>
            </div>

            {/* Transaction Details */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-8 text-left">
              <p className="text-xs text-gray-600 mb-2">Transaction ID</p>
              <p className="font-mono text-sm font-semibold text-dark-text">
                {transactionId}
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">💡 Tip:</span> You'll receive
                a confirmation email with all the meeting details. {profile.name} will
                be able to see the booking and contact you if needed.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => router.push('/browse')}
                className="
                  flex-1
                  py-4
                  px-6
                  rounded-lg
                  border-2
                  border-gray-200
                  font-semibold
                  text-dark-text
                  transition-all
                  hover:border-primary-teal
                  active:scale-95
                "
              >
                Browse More
              </button>
              <button
                onClick={handleDone}
                className="
                  flex-1
                  py-4
                  px-6
                  rounded-lg
                  bg-primary-teal
                  font-semibold
                  text-white
                  transition-all
                  hover:shadow-lg
                  active:scale-95
                "
              >
                Go to Meetings
              </button>
            </div>
          </div>
        </main>

        <Navbar />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-bg flex flex-col pb-24">
      <Header title="MeetWit" />

      <main className="flex-1 px-4 py-6 max-w-4xl mx-auto w-full">
        {/* Professional Info */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md flex items-center gap-4">
          <div className="text-5xl">{profile.avatar}</div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-dark-text">
              {profile.name}
            </h1>
            <p className="text-gray-600">{profile.hebrewName}</p>
            <PriceTag price={profile.price} size="sm" />
          </div>
        </div>

        {/* Booking Form */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          <h2 className="text-xl font-bold text-dark-text mb-6">
            Schedule Your Meeting
          </h2>

          <div className="space-y-6">
            {/* Date Selection */}
            <div>
              <label className="block text-sm font-semibold text-dark-text mb-3">
                <Calendar className="inline mr-2" size={16} />
                Select Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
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

            {/* Time Selection */}
            <div>
              <label className="block text-sm font-semibold text-dark-text mb-3">
                <Clock className="inline mr-2" size={16} />
                Select Time
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`
                      py-3
                      px-2
                      rounded-lg
                      font-semibold
                      text-sm
                      transition-all
                      ${
                        selectedTime === time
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
          </div>
        </div>

        {/* Price Summary */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-md">
          <h2 className="text-xl font-bold text-dark-text mb-6">
            Price Summary
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">Hourly rate</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('he-IL').format(profile.price)}₪
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Service fee (15%)</span>
              <span className="font-semibold">
                {new Intl.NumberFormat('he-IL').format(serviceFee)}₪
              </span>
            </div>
            <div className="border-t border-gray-200 pt-4 flex justify-between text-lg font-bold text-primary-teal">
              <span>Total</span>
              <span>{new Intl.NumberFormat('he-IL').format(totalPrice)}₪</span>
            </div>
          </div>
        </div>

        {/* Continue to Payment Button */}
        <button
          onClick={handleContinueToPayment}
          disabled={!selectedDate || !selectedTime}
          className={`
            w-full
            py-4
            px-6
            rounded-lg
            font-bold
            text-white
            text-lg
            transition-all
            flex
            items-center
            justify-center
            gap-2
            disabled:opacity-50
            disabled:cursor-not-allowed
            active:scale-95
            ${
              selectedDate && selectedTime
                ? 'bg-primary-teal hover:shadow-lg'
                : 'bg-gray-300'
            }
          `}
        >
          <CheckCircle2 size={20} />
          Continue to Payment
        </button>
      </main>

      <Navbar />
    </div>
  );
}
