import React from 'react';
import Link from 'next/link';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  variant = 'auto',
  showTagline = false,
  href = '/',
  className = '',
}: BrandLogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  };

  const isDark = variant === 'dark';

  const content = (
    <div className={`flex items-center gap-2.5 group select-none ${className}`}>
      {/* Visual Logo Mark / Emblem - Simple, iconic & easy to identify */}
      <div
        className={`${iconSizes[size]} rounded-xl bg-[#0047BA] flex items-center justify-center text-white shadow-md shadow-blue-900/20 group-hover:scale-105 transition-transform duration-200 shrink-0 relative overflow-hidden`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5"
        >
          {/* Clean shopping bag handle */}
          <path
            d="M12 11C12 8.79086 13.7909 7 16 7C18.2091 7 20 8.79086 20 11"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Bold geometric 'V' */}
          <path
            d="M8 12L16 26L24 12"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Golden Amber Hub Dot */}
          <circle cx="16" cy="17" r="2.2" fill="#F59E0B" />
        </svg>
      </div>

      {/* Brand Wordmark */}
      <div className="flex flex-col leading-none">
        <div className={`font-black tracking-tight font-sans ${textSizes[size]}`}>
          <span className={isDark ? 'text-white' : 'text-slate-900'}>VED-</span>
          <span className="text-[#0047BA]">HUB</span>
        </div>
        {showTagline && (
          <span className="text-[10px] font-bold tracking-wider text-slate-400 mt-0.5">
            ved-hub.in
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
