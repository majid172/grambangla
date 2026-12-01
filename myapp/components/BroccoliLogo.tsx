'use client';

import React from 'react';

interface BroccoliLogoProps {
  variant?: 'on-dark' | 'on-gold' | 'color';
  className?: string;
}

export default function BroccoliLogo({
  className = 'w-12 h-12',
}: BroccoliLogoProps) {
  return (
    <div
      className={`rounded-full overflow-hidden bg-[#FAF8F0] shrink-0 select-none ${className}`}
    >
      <img
        src="/broccoli.jpg"
        alt="Broccoli Logo"
        className="w-full h-full object-cover scale-[1.06]"
      />
    </div>
  );
}
