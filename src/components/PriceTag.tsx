'use client';

interface PriceTagProps {
  price: number;
  size?: 'sm' | 'md' | 'lg';
  showCurrency?: boolean;
}

export default function PriceTag({
  price,
  size = 'md',
  showCurrency = true,
}: PriceTagProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const formattedPrice = new Intl.NumberFormat('he-IL').format(price);

  return (
    <div
      className={`font-bold text-gold ${sizeClasses[size]} flex items-center gap-1`}
    >
      <span>{formattedPrice}</span>
      {showCurrency && <span className="text-sm">₪</span>}
      {size !== 'sm' && <span className="text-base font-normal text-gray-600">/שעה</span>}
    </div>
  );
}
