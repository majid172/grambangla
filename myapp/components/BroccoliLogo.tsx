'use client';

import React from 'react';

interface BroccoliLogoProps {
  variant?: 'on-dark' | 'on-gold' | 'color';
  className?: string;
}

export default function BroccoliLogo({
  variant = 'on-dark',
  className = 'w-6 h-6',
}: BroccoliLogoProps) {
  const colors =
    variant === 'on-gold'
      ? {
          floretBase: '#1E432B',
          floretMid: '#244C32',
          floretLight: '#2E6240',
          stalk: '#1A3824',
          stalkHighlight: '#2D6140',
          accent: '#FAF8F0',
        }
      : variant === 'color'
      ? {
          floretBase: '#244C32',
          floretMid: '#3B7A4A',
          floretLight: '#68B96B',
          stalk: '#8BC34A',
          stalkHighlight: '#AED581',
          accent: '#E5B83F',
        }
      : {
          // on-dark (#244C32 badge background)
          floretBase: '#57B85E',
          floretMid: '#74CE78',
          floretLight: '#A3E68E',
          stalk: '#DCEFD0',
          stalkHighlight: '#FAF8F0',
          accent: '#E5B83F',
        };

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main Stalk & Branches */}
      <path
        d="M27.5 53.5C27.5 54.6 28.4 55.5 29.5 55.5H34.5C35.6 55.5 36.5 54.6 36.5 53.5L35.8 39.5C35.7 37.8 36.4 36.1 37.6 34.8L41.5 30.6C42.2 29.8 42.1 28.6 41.3 28C40.5 27.4 39.4 27.5 38.7 28.2L35.2 31.8C34.7 32.3 33.9 32 33.9 31.3V26.5C33.9 25.5 33.1 24.7 32.1 24.7C31.1 24.7 30.3 25.5 30.3 26.5V31.5C30.3 32.2 29.4 32.5 28.9 31.9L25.6 28.2C24.9 27.4 23.7 27.3 22.9 28C22.1 28.7 22 29.9 22.7 30.7L26.7 35.1C27.8 36.3 28.4 37.9 28.3 39.6L27.5 53.5Z"
        fill={colors.stalk}
      />

      {/* Stalk Highlight */}
      <path
        d="M30.5 40.5L30.2 52.2"
        stroke={colors.stalkHighlight}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Small Fresh Side Sprout Leaf */}
      <path
        d="M28 45.5C24.5 45.2 21.8 43 21 39.8C24.2 39.8 26.8 41.4 28.1 43.9"
        fill={colors.floretMid}
      />

      {/* Back / Base Florets */}
      <circle cx="20.5" cy="26.5" r="9.5" fill={colors.floretBase} />
      <circle cx="43.5" cy="26.5" r="9.5" fill={colors.floretBase} />
      <circle cx="32" cy="18.5" r="11" fill={colors.floretBase} />

      {/* Mid Layer Florets */}
      <circle cx="24" cy="20" r="8.5" fill={colors.floretMid} />
      <circle cx="40" cy="20" r="8.5" fill={colors.floretMid} />
      <circle cx="32" cy="24.5" r="9.2" fill={colors.floretMid} />
      <circle cx="19.5" cy="27.5" r="7" fill={colors.floretMid} />
      <circle cx="44.5" cy="27.5" r="7" fill={colors.floretMid} />

      {/* Top Crisp Floret Highlights */}
      <circle cx="32" cy="16.5" r="6.5" fill={colors.floretLight} />
      <circle cx="23.5" cy="20.5" r="4.5" fill={colors.floretLight} />
      <circle cx="40.5" cy="20.5" r="4.5" fill={colors.floretLight} />

      {/* Botanical Crown Texture Accents */}
      <path
        d="M28.5 14.2C29.8 13.1 31.8 12.8 33.5 13.4"
        stroke={colors.accent}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="21" cy="25" r="1.4" fill={colors.accent} />
      <circle cx="43" cy="25" r="1.4" fill={colors.accent} />
    </svg>
  );
}
