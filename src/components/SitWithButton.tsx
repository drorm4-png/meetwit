'use client';

import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface SitWithButtonProps {
  profileId: string;
  label?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function SitWithButton({
  profileId,
  label = 'SitWith',
  fullWidth = false,
  size = 'md',
}: SitWithButtonProps) {
  const router = useRouter();

  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const handleClick = () => {
    router.push(`/book/${profileId}`);
  };

  return (
    <button
      onClick={handleClick}
      className={`
        gradient-primary-coral
        text-white
        font-bold
        rounded-lg
        transition-all
        duration-300
        hover:shadow-lg
        active:scale-95
        flex items-center justify-center gap-2
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
      `}
    >
      <span>{label}</span>
      <ArrowLeft size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />
    </button>
  );
}
