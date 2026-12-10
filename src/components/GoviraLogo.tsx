import React from 'react';

interface LogoProps {
  size?: number;
}

/**
 * Original vector geometric logo inspired by bottle-in-arc motif for Govira Liquor Counter.
 */
export const GoviraLogoMark: React.FC<LogoProps> = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <path
      d="M31 11.5 A12.5 12.5 0 1 0 31 28.5"
      fill="none"
      stroke="#0662af"
      strokeWidth="4.4"
      strokeLinecap="butt"
    />
    <path d="M12.5 9h3.2v4.2l1.6 2v12.8h-6.4V15.2l1.6-2z" fill="#0662af" />
    <path d="M14.5 23 L26.5 15.5 L24 14 L29.5 13.5 L27 18.5 L25.5 16.8 L15.5 24.5 Z" fill="#0b77d4" />
  </svg>
);
