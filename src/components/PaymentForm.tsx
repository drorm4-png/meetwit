'use client';

import { useState, useEffect } from 'react';
import { Lock, CreditCard } from 'lucide-react';

interface PaymentFormProps {
  amount: number;
  onPaymentSuccess: () => void;
  onCancel: () => void;
}

export default function PaymentForm({
  amount,
  onPaymentSuccess,
  onCancel,
}: PaymentFormProps) {
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('123');
  const [cardholder, setCardholder] = useState('Test User');
  const [isLoading, setIsLoading] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate payment processing
    setTimeout(() => {
      const txId = `TXN-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)
        .toUpperCase()}`;
      setTransactionId(txId);
      setIsLoading(false);
      onPaymentSuccess();
    }, 2000);
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '');
    const matches = digits.match(/\d{1,4}/g);
    return matches ? matches.join(' ') : '';
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    if (formatted.length <= 19) {
      setCardNumber(formatted || '4242 4242 4242 4242');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md">
      <h2 className="text-2xl font-bold text-dark-text mb-6 flex items-center gap-2">
        <CreditCard size={24} className="text-primary-teal" />
        Payment Details
      </h2>

      <form onSubmit={handlePayment} className="space-y-6">
        {/* Card Number */}
        <div>
          <label className="block text-sm font-semibold text-dark-text mb-2">
            Card Number
          </label>
          <input
            type="text"
            value={cardNumber}
            onChange={handleCardNumberChange}
            readOnly
            className="
              w-full
              px-4
              py-3
              border-2
              border-gray-200
              rounded-lg
              text-dark-text
              font-mono
              bg-light-bg
              cursor-not-allowed
            "
          />
          <p className="text-xs text-gray-500 mt-2">
            Test card (automatically prefilled)
          </p>
        </div>

        {/* Cardholder Name */}
        <div>
          <label className="block text-sm font-semibold text-dark-text mb-2">
            Cardholder Name
          </label>
          <input
            type="text"
            value={cardholder}
            onChange={(e) => setCardholder(e.target.value)}
            readOnly
            className="
              w-full
              px-4
              py-3
              border-2
              border-gray-200
              rounded-lg
              text-dark-text
              bg-light-bg
              cursor-not-allowed
            "
          />
        </div>

        {/* Expiry and CVC */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-dark-text mb-2">
              Expiry Date
            </label>
            <input
              type="text"
              value={expiry}
              readOnly
              className="
                w-full
                px-4
                py-3
                border-2
                border-gray-200
                rounded-lg
                text-dark-text
                bg-light-bg
                font-mono
                cursor-not-allowed
              "
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-dark-text mb-2">
              CVC
            </label>
            <input
              type="text"
              value={cvc}
              readOnly
              className="
                w-full
                px-4
                py-3
                border-2
                border-gray-200
                rounded-lg
                text-dark-text
                bg-light-bg
                font-mono
                cursor-not-allowed
              "
            />
          </div>
        </div>

        {/* Amount Summary */}
        <div className="bg-light-bg rounded-lg p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Amount to pay</span>
            <span className="font-bold text-primary-teal text-lg">
              ₪{new Intl.NumberFormat('he-IL').format(amount)}
            </span>
          </div>
        </div>

        {/* Security Info */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
          <Lock size={18} className="text-green-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-green-900">Secure payment</p>
            <p className="text-green-800 text-xs">
              Payment held in escrow until 48 hours after meeting
            </p>
          </div>
        </div>

        {/* Stripe Badge */}
        <div className="flex items-center justify-center gap-2 pt-2 border-t border-gray-200">
          <Lock size={16} className="text-gray-400" />
          <span className="text-xs text-gray-500">Secure payment via Stripe</span>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="
              flex-1
              py-3
              px-4
              rounded-lg
              border-2
              border-gray-300
              text-dark-text
              font-semibold
              transition-all
              hover:border-gray-400
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="
              flex-1
              py-3
              px-4
              rounded-lg
              bg-primary-teal
              text-white
              font-semibold
              transition-all
              hover:shadow-lg
              disabled:opacity-50
              disabled:cursor-not-allowed
              flex
              items-center
              justify-center
              gap-2
            "
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              `Pay ₪${new Intl.NumberFormat('he-IL').format(amount)}`
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
